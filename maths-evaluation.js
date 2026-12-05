'use strict';

const $ = id => document.getElementById(id);
const test = mathsTests.find(subject=>subject.id===new URLSearchParams(location.search).get('sujet'));
const paper=$('paper'), dialog=$('confirmation'), clock=$('clock');
const number = new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2});
const fmt = value => number.format(value);
const points = (earned,max) => fmt(earned)+' / '+fmt(max)+' pt'+(max>1?'s':'');
const questionMax = question => question.fields.reduce((sum,field)=>sum+field.points,0);
const formatDate = date => new Date(date).toLocaleString('fr-FR');

function add(parent,tag,text,className){
  const node=document.createElement(tag);
  if(text!==undefined)node.textContent=text;
  if(className)node.className=className;
  parent.append(node);
  return node;
}
function link(parent,label,href){
  add(parent,'a',label).href=href;
}
function preferences(){
  try{return JSON.parse(localStorage.getItem('classeur-v3-atelier'))??{};}
  catch{return {};}
}
let {dark=matchMedia('(prefers-color-scheme: dark)').matches,scale=100}=preferences();
function displayPreferences(){
  document.documentElement.dataset.theme=dark?'dark':'light';
  document.documentElement.style.fontSize=scale+'%';
  $('theme').textContent=dark?'Mode clair':'Mode sombre';
  $('theme').setAttribute('aria-pressed',String(dark));
}
function changePreferences(){
  displayPreferences();
  try{localStorage.setItem('classeur-v3-atelier',JSON.stringify({...preferences(),scale,dark}));}catch{}
}
$('theme').onclick=()=>{dark=!dark;changePreferences();};
$('minus').onclick=()=>{scale=Math.max(100,scale-25);changePreferences();};
$('plus').onclick=()=>{scale=Math.min(200,scale+25);changePreferences();};
displayPreferences();

if(test)run(test);
else $('title').textContent='Évaluation introuvable';

function run(subject){
  const store=mathsGrading.attemptStore(subject);
  let current=null;
  let confirmingAttempt=null;
  $('title').textContent='Évaluation n°'+subject.id+' · '+subject.title;
  $('duration').textContent=mathsChapter.title+' · '+subject.minutes+' min · Note sur 10';
  $('intro').hidden=false;

  function safe(action){
    try{action();}catch{
      $('status').textContent='Le navigateur ne permet pas de lire ou d’enregistrer la copie. Vérifie le stockage local avant de poursuivre.';
    }
  }
  function time(ms){
    const seconds=Math.max(0,Math.ceil(ms/1000));
    return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
  }
  function renderQuestions(attempt){
    const host=$('questions');
    host.replaceChildren();
    subject.groups.forEach((group,g)=>{
      const section=add(host,'section',undefined,'exercise');
      const max=group.questions.reduce((sum,question)=>sum+questionMax(question),0);
      add(section,'h2','Exercice '+(g+1)+' · '+group.title+' ('+fmt(max)+' pts)');
      group.questions.forEach((question,q)=>{
        const block=add(section,'fieldset');
        add(block,'legend',(q+1)+'. '+question.prompt+' ('+fmt(questionMax(question))+' pt'+(questionMax(question)>1?'s':'')+')');
        question.fields.forEach((field,f)=>{
          const id=g+'-'+q+'-'+f;
          const line=add(block,'div',undefined,'answer-field');
          const input=add(line,'input');
          input.id='answer-'+id;
          input.dataset.answer=id;
          input.value=attempt.answers[id]??'';
          input.maxLength=120;
          input.spellcheck=false;
          const label=add(line,'label',field.label+' ('+fmt(field.points)+' pt'+(field.points>1?'s':'')+')');
          label.htmlFor=input.id;
          line.prepend(label);
        });
      });
    });
  }
  function renderHistory(attempts){
    $('history').hidden=!attempts.length;
    const list=$('attempts');
    list.replaceChildren();
    attempts.toReversed().forEach(attempt=>{
      const score=mathsGrading.score(subject,attempt.answers);
      add(list,'li',fmt(score.total)+' / 10 · '+formatDate(attempt.submittedAt));
    });
  }
  function renderResults(attempt){
    const score=mathsGrading.score(subject,attempt.answers);
    $('grade').textContent='Note : '+fmt(score.total)+' / 10';
    const host=$('correction');
    host.replaceChildren();
    add(host,'p',attempt.submissionReason==='expired'?'Copie remise à l’expiration du chronomètre.':'Copie remise.');
    if(score.missed.length){
      add(host,'h3','À réviser');
      const revisions=add(host,'ul');
      score.missed.forEach(topic=>link(add(revisions,'li'),mathsChapter.byTopic[topic].title,'./#revision-maths-'+topic));
    }
    score.groups.forEach((group,g)=>{
      const section=add(host,'section',undefined,'exercise');
      add(section,'h3','Exercice '+(g+1)+' · '+group.title+' — '+points(group.points,group.max));
      group.questions.forEach((question,q)=>{
        const item=add(section,'div',undefined,'question-review');
        add(item,'strong',(q+1)+'. '+question.prompt);
        question.fields.forEach(field=>add(item,'p',field.label+' : '+(field.answer.trim()||'sans réponse')+' · '+points(field.points,field.max)));
        add(item,'p','Correction : '+question.correction);
      });
    });
  }
  function display(state,{focus=false,refresh=false}={}){
    const previous=current;
    current=state;
    const {active,attempts}=state;
    const latest=attempts.at(-1);
    $('status').textContent='';
    $('start').hidden=Boolean(active||latest);
    paper.hidden=!active;
    clock.hidden=!active;
    $('results').hidden=Boolean(active||!latest);
    if(active){
      if(refresh||previous?.active?.startedAt!==active.startedAt){
        $('correction').replaceChildren();
        renderQuestions(active);
      }
      clock.textContent=time(active.deadline-Date.now());
      if(focus)paper.querySelector('input').focus();
    }else{
      if(dialog.open)dialog.close();
      if(latest)renderResults(latest);
      if(focus&&latest)$('grade').focus();
    }
    renderHistory(attempts);
  }
  function start(){
    safe(()=>display(store.start(),{focus:true}));
  }
  $('start').onclick=start;
  $('retry').onclick=start;
  paper.onsubmit=event=>event.preventDefault();
  paper.addEventListener('beforeinput',event=>{
    if(!current?.active||Date.now()>=current.active.deadline){
      event.preventDefault();
      tick();
    }
  });
  paper.addEventListener('input',event=>{
    if(!event.target.matches('input[data-answer]')||!current?.active)return;
    safe(()=>{
      const previous=current.active.startedAt;
      const next=store.saveAnswer(event.target.dataset.answer,event.target.value,previous);
      if(next.active?.startedAt!==previous)display(next,{focus:true});
      else current=next;
    });
  });
  $('finish').onclick=()=>safe(()=>{
    const state=store.restore();
    if(state.active){
      confirmingAttempt=state.active.startedAt;
      dialog.showModal();
    }else display(state,{focus:true});
  });
  $('cancel').onclick=()=>dialog.close();
  $('confirm').onclick=()=>safe(()=>{
    const state=store.read();
    const sameAttempt=state.active&&state.active.startedAt===confirmingAttempt;
    if(dialog.open)dialog.close();
    display(sameAttempt?store.finish(state):store.restore(),{focus:true});
  });
  function tick(){
    if(!current?.active)return;
    if(Date.now()>=current.active.deadline)safe(()=>display(store.restore(),{focus:true}));
    else clock.textContent=time(current.active.deadline-Date.now());
  }
  window.addEventListener('storage',event=>{
    if(event.key===store.key||event.key===null)safe(()=>display(store.restore(),{refresh:true}));
  });
  document.addEventListener('visibilitychange',tick);
  setInterval(tick,250);
  safe(()=>display(store.restore()));
}
