'use strict';

const mathsGrading = (() => {
  function numeric(answer){
    const text=String(answer??'').normalize('NFKC').trim().replace(/^[≈=]\s*/, '')
      .replace(/−/g,'-').replace(/[×xX·]/g,'*').replace(/÷/g,'/').replace(/,/g,'.');
    if(!text||text.length>120)return NaN;
    const tokens=text.match(/(?:\d{1,3}(?:[ \u00a0\u202f]\d{3})+|\d+)(?:\.\d+)?|\.\d+|[-+*/()]|[^\s]/g)??[];
    let cursor=0;
    function value(){
      const token=tokens[cursor++];
      if(token==='-'||token==='+')return (token==='-'?-1:1)*value();
      if(token==='('){
        const result=expression();
        return tokens[cursor++]===')'?result:NaN;
      }
      return /^(?:\d|\.\d)/.test(token??'')?Number(token.replace(/\s/g,'')):NaN;
    }
    function product(){
      let result=value();
      while(tokens[cursor]==='*'||tokens[cursor]==='/'){
        const operator=tokens[cursor++];
        const factor=value();
        result=operator==='*'?result*factor:result/factor;
      }
      return result;
    }
    function expression(){
      let result=product();
      while(tokens[cursor]==='+'||tokens[cursor]==='-'){
        const operator=tokens[cursor++];
        const term=product();
        result=operator==='+'?result+term:result-term;
      }
      return result;
    }
    const result=expression();
    return cursor===tokens.length&&Number.isFinite(result)?result:NaN;
  }

  const fold = value => String(value??'').trim().normalize('NFKD').toLowerCase()
    .replace(/\p{Diacritic}/gu,'').replace(/−/g,'-').replace(/[.!?]$/,'')
    .replace(/^(?:des|les|une?|la|le)\s+/,'');

  function matches(answer,expected){
    if(Array.isArray(expected))return Boolean(fold(answer))&&expected.some(option=>fold(answer)===fold(option));
    const value=numeric(answer);
    if(typeof expected==='number')return Math.abs(value-expected)<1e-8;
    return value>=expected.min&&value<=expected.max&&
      (!expected.multiple||Math.abs(value/expected.multiple-Math.round(value/expected.multiple))<1e-8);
  }

  function score(test,answers){
    const missed=new Set();
    const groups=test.groups.map((group,g)=>{
      const questions=group.questions.map((question,q)=>{
        const fields=question.fields.map((field,f)=>{
          const answer=String(answers[g+'-'+q+'-'+f]??'');
          const correct=matches(answer,field.expected);
          if(!correct)missed.add(question.topic);
          return {answer,correct,max:field.points,points:correct?field.points:0,label:field.label};
        });
        return {...question,fields};
      });
      const fields=questions.flatMap(question=>question.fields);
      return {...group,questions,max:fields.reduce((sum,field)=>sum+field.max,0),
        points:fields.reduce((sum,field)=>sum+field.points,0)};
    });
    return {groups,total:groups.reduce((sum,group)=>sum+group.points,0),missed:[...missed]};
  }

  function attemptStore(test){
    const key='classeur-maths-chapitre-5-eval-'+test.id+'-v1';
    const duration=test.minutes*60000;

    function read(){
      const raw=localStorage.getItem(key);
      if(raw===null)return {attempts:[],active:null};
      const state=JSON.parse(raw);
      const valid=attempt=>attempt&&Number.isFinite(attempt.startedAt)&&Number.isFinite(attempt.deadline)&&
        attempt.deadline>attempt.startedAt&&attempt.answers&&typeof attempt.answers==='object'&&!Array.isArray(attempt.answers);
      if(!state||!Array.isArray(state.attempts)||
        !state.attempts.every(attempt=>valid(attempt)&&Number.isFinite(attempt.submittedAt)&&attempt.submittedAt<=attempt.deadline)||
        (state.active!==null&&!valid(state.active)))throw Error('Copie invalide');
      return state;
    }
    function write(state){
      localStorage.setItem(key,JSON.stringify(state));
      return state;
    }
    function finish(state,now=Date.now()){
      if(!state.active)return state;
      const attempt={...state.active,submittedAt:Math.min(now,state.active.deadline),
        submissionReason:now>=state.active.deadline?'expired':'manual'};
      return write({attempts:[...state.attempts,attempt],active:null});
    }
    function restore(){
      const state=read();
      return state.active&&Date.now()>=state.active.deadline?finish(state):state;
    }
    function start(){
      const state=restore();
      if(state.active)return state;
      const startedAt=Date.now();
      return write({...state,active:{startedAt,deadline:startedAt+duration,answers:{}}});
    }
    function saveAnswer(id,value,startedAt){
      const state=restore();
      if(state.active?.startedAt!==startedAt)return state;
      state.active.answers[id]=value;
      return write(state);
    }
    function progress(now=Date.now()){
      const {active,attempts}=read();
      const expired=active&&active.deadline<=now;
      const latest=expired?{...active,submittedAt:active.deadline}:attempts.at(-1);
      const status=active&&!expired?'En cours':latest?'Terminée':'À commencer';
      return {status,action:status==='En cours'?'Reprendre':latest?'Voir la correction':'Commencer',
        grade:latest?score(test,latest.answers).total:null,
        history:[...attempts,...(expired?[latest]:[])].map(attempt=>({
          date:attempt.submittedAt,grade:score(test,attempt.answers).total
        }))};
    }
    return {key,duration,read,restore,start,finish,saveAnswer,progress};
  }

  return {numeric,matches,score,attemptStore};
})();
