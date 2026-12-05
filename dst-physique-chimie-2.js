'use strict';

const dstPhysique2 = (()=>{
  const duration=50*60*1000;
  const key='classeur-dst-physique-2-v1';
  const mark=(points,pending=false)=>({points,pending});
  const tidy=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/\u2212/g,'-').trim();
  const fold=value=>tidy(value).normalize('NFD').replace(/\p{Diacritic}/gu,'');
  const num='[+-]?(?:\\d{1,3}(?:[ \\u00a0\\u202f]\\d{3})+|\\d+)(?:[,.]\\d+)?';
  const units={
    ml:'ml|millilitres?', l:'l|litres?', cl:'cl|centilitres?', g:'g|grammes?',
    cm3:'cm[ ^]*3|centim[eè]tres? cubes?'
  };
  const naked=(s,unit)=>tidy(s).match(new RegExp('^('+num+')\\s*(?:'+(units[unit]??'(?!)')+')?\\s*[.!]?$', 'u'));
  const number=s=>Number(s.replace(/\s/g,'').replace(',','.'));
  const same=(a,b)=>Math.abs(a-b)<1e-8;
  const finishExpr=(s,unit)=>{
    const tail=tidy(s).split('=').at(-1).trim();
    const direct=naked(tail,unit);
    if(direct||unit!=='g')return direct;
    const prose=tail.match(new RegExp("^(?:la masse de l[’']air(?: ajout[ée])? (?:est(?: de)?|vaut|p[eè]se)|l[’']air(?: ajout[ée])? p[eè]se)\\s+(.+)$", 'u'));
    return prose?naked(prose[1],unit):null;
  };
  function numeric(expected,unit,{partialPattern,partialPoints=0}={}){
    return (s,max)=>{
      if(!s.trim())return mark(0);
      const m=finishExpr(s,unit);
      if(m&&same(number(m[1]),expected))return mark(max);
      const partial=partialPattern?.test(tidy(s).replace(/\s/g,''));
      return mark(partial?partialPoints:0,!m||Boolean(partial)||s.includes('='));
    };
  }
  const rubric=[];
  const add=(id,label,group,max,solution,check,ids=[id])=>rubric.push({id,label,group,max,solution,check,ids});
  [
    [4200,'ml','4 200 mL'],[.65,'l','0,65 L'],[80,'ml','80 mL'],[3,'l','3 L'],
    [7,'l','7 L'],[650,'cm3','650 cm³'],[2300,'l','2 300 L'],[85,'cl','85 cL']
  ].forEach(([v,u,solution],i)=>add('conv'+i,'Conversion '+(i+1),1,.5,solution,
    (s,max)=>{if(!s.trim())return mark(0);const m=naked(s,u);return m?mark(same(number(m[1]),v)?max:0):mark(0,true);}));
  [
    ['A une forme propre',['oui','non','non']],
    ['A un volume propre',['oui','oui','non']],
    ['Est facilement compressible',['non','non','oui']]
  ].forEach(([label,expected],row)=>{
    const ids=expected.map((_,col)=>'state'+row+'-'+col);
    add('states'+row,label,2,.5,expected.join(' / ')+' (solide / liquide / gaz).',
      (_,max,answers)=>{
        const actual=ids.map(id=>tidy(answers[id]).replace(/[.!]$/,''));
        if(actual.every((x,i)=>x===expected[i]))return mark(max);
        return mark(0,actual.some(x=>x&&!['oui','non'].includes(x)));
      },ids);
  });
  // Les formulations ambiguës restent signalées pour la révision parent.
  function written(...criteria){
    return (s,max)=>{
      if(!s.trim())return mark(0);
      const answer=fold(s);
      const contradicts = /\b(?:ne\s+|n['’])(?:flott\w*|coul\w*|sont|semble\w*|possede\w*|est|a)\s+(?:pas|jamais)\b/.test(answer);
      return !contradicts&&criteria.every(pattern=>pattern.test(answer))?mark(max):mark(0,true);
    };
  }
  add('air1','Masse de l’air ajouté',2,1.5,'586 − 570 = 16 g.',
    numeric(16,'g',{partialPattern:/586-570/,partialPoints:.75}));
  add('air2','Conclusion sur l’air',2,1.5,'L’air a une masse : le ballon gonflé pèse 16 g de plus. L’air est donc de la matière.',
    written(/\b(?:a|possede|ayant) (?:bien )?une masse\b|\b(?:masse non nulle|plus lourd|pese plus)\b/,
      /\b(?:est|constitue|c['’]est) (?:donc )?(?:de la|une) matiere\b/));
  add('cube1','Volume calculé par Rose',3,2,'V = 2 × 2 × 2 = 8 cm³.',
    numeric(8,'cm3',{partialPattern:/2[×x*]2[×x*]2|2\^3/,partialPoints:1}));
  function volumePair(s){
    if(!s.trim())return mark(0);
    const a=tidy(s);
    function correctAmount(unit){
      const hits=[...a.matchAll(new RegExp('('+num+')\\s*(?:'+units[unit]+')(?![\\p{L}\\d])','gu'))];
      return hits.length>0&&same(number(hits.at(-1)[1]),8);
    }
    const points=Number(correctAmount('ml'))+Number(correctAmount('cm3'));
    return mark(points,points<2);
  }
  add('cube2','Volume mesuré par Karim',3,2,'58 − 50 = 8 mL, soit 8 cm³.',volumePair);
  add('cube3','Comparaison des méthodes',3,2,'Oui. Les cubes sont identiques et les deux méthodes mesurent le volume d’un cube : 8 cm³.',
    written(/\boui\b|\bmemes? volumes?\b|\bvolumes? (?:sont )?(?:egaux|identiques)\b|\btous les deux\b/,
      /\bcubes? (?:sont )?identiques\b|\bmemes? (?:aretes|dimensions|taille)\b/));
  add('cube4','Densité de l’aluminium',3,2,'21,6 ÷ 8 = 2,7. La densité est sans unité.',
    numeric(2.7,null,{partialPattern:/21[,.]6[÷/]8/,partialPoints:1}));
  add('cube5','Flottabilité du cube',3,2,'Il coule : sa densité (2,7) est supérieure à celle de l’eau (1).',
    written(/\b(?:coule|coulera|couler|sombre)\b/,
      /\b(?:superieur\w*|plus (?:grand\w*|dense|eleve\w*))\b.{0,50}(?:\b1\b|l['’]eau)|(?:\b2[,.]7|\bd(?:ensite)?)\s*>\s*1\b/));
  add('cube6','Volume du caillou',3,1.5,'Choisir le déplacement d’eau : immerger le caillou et soustraire le volume initial du volume final. Une formule de cube ne convient pas à cette forme.',
    written(/\b(?:deplacement|immerg\w*|plong\w*)\b/, /\b(?:eau|eprouvette)\b/,
      /\b(?:difference|soustr\w*|ecart)\b/, /\b(?:niveaux?|volumes?|mesures?)\b/));
  add('bonus1','Densité de la glace',4,1.5,'27 ÷ 30 = 0,9. La densité est sans unité.',
    numeric(.9,null,{partialPattern:/27[÷/]30/,partialPoints:.75}));
  add('bonus2','Flottabilité du glaçon',4,1.5,'Il flotte : sa densité (0,9) est inférieure à celle de l’eau (1).',
    written(/\b(?:flotte|flottera|flotter)\b/,
      /\b(?:inferieur\w*|plus (?:petit\w*|faible)|moins dense)\b.{0,50}(?:\b1\b|l['’]eau)|(?:\b0[,.]9|\bd(?:ensite)?)\s*<\s*1\b/));

  function read(){
    const raw=localStorage.getItem(key);
    if(raw===null)return null;
    const saved=JSON.parse(raw);
    if(!saved||!Number.isFinite(saved.deadline)||saved.deadline<=0||!saved.answers||
      typeof saved.answers!=='object'||Array.isArray(saved.answers))throw Error('État invalide');
    if(saved.submittedAt!=null&&(!Number.isFinite(saved.submittedAt)||saved.submittedAt<=0||saved.submittedAt>saved.deadline))
      throw Error('Heure de remise invalide');
    return saved;
  }
  function effective(saved,item){
    const ans=item.ids.map(id=>typeof saved.answers[id]==='string'?saved.answers[id]:'');
    const score=item.check(ans[0],item.max,saved.answers);
    const manual=saved.review?.[item.id];
    if(typeof manual==='number'&&Number.isFinite(manual)&&manual>=0&&manual<=item.max)
      return {points:manual,pending:false,manual:true,ans};
    return {...score,ans};
  }
  function summary(saved){
    const totals=[0,0,0,0,0];
    let pending=0;
    rubric.forEach(item=>{const s=effective(saved,item);totals[item.group]+=s.points;pending+=Number(s.pending);});
    const base=totals[1]+totals[2]+totals[3];
    return {base,bonus:totals[4],pending,total:Math.min(20,base+totals[4])};
  }
  return {duration,key,rubric,tidy,number,read,effective,summary};
})();
