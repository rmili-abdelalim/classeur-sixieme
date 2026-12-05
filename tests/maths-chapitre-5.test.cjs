const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {test} = require('node:test');

const source = ['maths-chapitre-5.js','maths-sujets.js','maths-notation.js']
  .map(file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8')).join('\n');
const data = new Map();
const storage = {
  getItem:key=>data.get(key)??null,
  setItem:(key,value)=>data.set(key,value)
};
let now = 100000;
const {chapter,subjects,grading} = vm.runInNewContext(
  source+'\n({chapter:mathsChapter,subjects:mathsTests,grading:mathsGrading});',
  {localStorage:storage,Date:{now:()=>now}}
);

// Corrigés de référence saisis indépendamment des expressions du barème.
const expectedSubjects = [
  [['19,18','17,35','41,24','21,957'],['256','783','637'],['218,4','31,5','143']],
  [['6 830','7 035','130','82','291'],['100','93','8,026','4'],['100','2 200']],
  [['3','26'],['1 700','68','1 768','4 600','138','4 462','14 600','146','14 454'],['84','1 204','−','3 132']],
  [['différence','facteurs','somme'],['300','400','700','3 000'],['28','9','138','71']],
  [['826','42,8','17,24','termes'],['3 700','148','3 552','4 000'],['10','26,3','35','37']]
];
const expectedGroups = [[4,3,3],[5,4,1],[2,6,2],[3,3,4],[4,3,3]];
const expectedPractice = [
  ['9,68','13,35','23,53','7,44','14,157'],
  ['82','416','370','751','24,3'],
  ['56,3','52','3 014','470','28 500'],
  ['17,5','70','323','0,37','61,5'],
  ['195','17 000','15,91','1 900','7 000'],
  ['3 528','2 987','893','486','12 736'],
  ['600','59','1 000','300','234'],
  ['somme','différence','facteurs','termes','produit'],
  ['41','92','21','59','36']
];

function makeAnswers(subject, matrix){
  const answers={};
  subject.groups.forEach((group,g)=>{
    let index=0;
    group.questions.forEach((question,q)=>question.fields.forEach((_,f)=>{
      answers[g+'-'+q+'-'+f]=matrix[g][index++];
    }));
    assert.equal(index,matrix[g].length);
  });
  return answers;
}

test('9 fiches, 27 exemples et 45 exercices avec réponses indépendantes',()=>{
  assert.equal(chapter.topics.length,9);
  chapter.topics.forEach((topic,t)=>{
    assert.equal(topic.examples.length,3);
    assert(topic.examples.every(example=>example.length===3));
    assert.equal(topic.practice.length,5);
    topic.practice.forEach(([prompt,answer],q)=>assert(grading.matches(expectedPractice[t][q],answer),prompt));
  });
});

subjects.forEach((subject,index)=>test('sujet '+subject.id+' : réponses, barème et copie vide',()=>{
  assert.equal(subject.minutes,index===4?30:20);
  assert.equal(subject.groups.length,3);
  const answers=makeAnswers(subject,expectedSubjects[index]);
  const result=grading.score(subject,answers);
  assert.equal(result.total,10);
  assert.equal(result.missed.length,0);
  assert.deepEqual(Array.from(result.groups,group=>group.points),expectedGroups[index]);
  assert(grading.score(subject,{}).groups.every(group=>group.points===0));
  delete answers['0-0-0'];
  assert.equal(grading.score(subject,answers).total,9);
}));

test('formats numériques, expressions équivalentes et vocabulaire',()=>{
  for(const input of [' 3 552,0 ','3 552.000','(37 × 100) - 148','7104 ÷ 2','3 700 − 148']){
    assert(grading.matches(input,3552),input);
  }
  for(const input of ['', '   ','35 52','3 552,00,0','1/0','3552abc','3.552e3','3552 + (0','(3552))']){
    assert(!grading.matches(input,3552),input);
  }
  assert(grading.matches('La différence.', ['différence']));
  assert(grading.matches('les FACTEURS', ['facteurs']));
  assert(!grading.matches('ce ne sont pas des facteurs',['facteurs']));
});

test('estimation bornée et vérification des étapes',()=>{
  const question=subjects[3].groups[1].questions[1];
  const expected=question.fields[0].expected;
  for(const input of ['≈ 3 000','2 900','3 100'])assert(grading.matches(input,expected));
  for(const input of ['3 200','2 800','2976',''])assert(!grading.matches(input,expected));
  const result=grading.score(subjects[2],{'1-0-0':'1700','1-0-1':'69','1-0-2':'1768'});
  assert.equal(result.total,1.5);
  assert(result.missed.includes('distributivite'));
});

test('reprise, remise, nouvel essai et clôture à échéance',()=>{
  data.clear();
  const store=grading.attemptStore(subjects[0]);
  assert.equal(store.progress().status,'À commencer');
  const first=store.start();
  now+=2000;
  store.saveAnswer('0-0-0','19,18',first.active.startedAt);
  assert.equal(store.restore().active.deadline-first.active.startedAt,1200000);
  assert.equal(store.progress().status,'En cours');
  store.finish(store.read());
  assert.equal(store.read().attempts[0].submissionReason,'manual');
  assert.equal(store.progress().grade,1);
  now++;
  const second=store.start();
  store.saveAnswer('0-0-0','voici une copie périmée',first.active.startedAt);
  assert.equal(Object.keys(store.read().active.answers).length,0);
  now=second.active.deadline+1000;
  assert.equal(store.progress().history.length,2);
  assert.equal(store.read().attempts.length,1);
  const expired=store.restore();
  assert.equal(expired.attempts[1].submittedAt,second.active.deadline);
  assert.equal(expired.attempts[1].submissionReason,'expired');
  assert.equal(store.restore().attempts.length,2);
});
