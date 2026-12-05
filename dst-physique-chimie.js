'use strict';

const dstPhysique1 = (()=>{
  const duration=50*60*1000;
  const key='classeur-dst-physique-original-v1';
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
    [2500,'ml','2 500 mL'],[.35,'l','0,35 L'],[40,'ml','40 mL'],[1,'l','1 L'],
    [3,'l','3 L'],[750,'cm3','750 cm³'],[1200,'l','1 200 L'],[50,'cl','50 cL']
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
  const reviewable=(s)=>mark(0,Boolean(s.trim()));
  add('air1','Masse de l’air ajouté',2,1.5,'594 − 580 = 14 g.',
    numeric(14,'g',{partialPattern:/594-580/i,partialPoints:.75}));
  add('air2','Conclusion sur l’air',2,1.5,'L’air a une masse : le ballon gonflé pèse 14 g de plus. L’air est donc de la matière.',reviewable);
  add('cube1','Volume calculé par Rose',3,2,'V = 1 × 1 × 1 = 1 cm³.',
    numeric(1,'cm3',{partialPattern:/1[×x*]1[×x*]1|1\^?3/i,partialPoints:1}));
  function volumePair(s){
    if(!s.trim())return mark(0);
    const a=tidy(s);
    function amount(unit){
      const hits=[...a.matchAll(new RegExp('('+num+')\\s*(?:'+units[unit]+')(?![\\p{L}\\d])','gu'))];
      return hits.length?number(hits.at(-1)[1]):null;
    }
    const ml=amount('ml'), cm3=amount('cm3');
    const oneMl=ml!==null&&same(ml,1), oneCm=cm3!==null&&same(cm3,1);
    if(oneMl&&oneCm)return mark(2);
    return mark((oneMl?1:0)+(oneCm?1:0),true);
  }
  add('cube2','Volume mesuré par Karim',3,2,'41 − 40 = 1 mL, soit 1 cm³.',volumePair);
  add('cube3','Comparaison des méthodes',3,1.5,'Oui. Les cubes sont identiques et les deux méthodes mesurent le volume d’un cube : 1 cm³.',reviewable);
  add('cube4','Densité du cuivre',3,1.5,'8,9 ÷ 1 = 8,9. La densité est sans unité.',
    numeric(8.9,null,{partialPattern:/8[,.]9[÷/]/,partialPoints:.75}));
  add('cube5','Flottabilité du cube',3,1.5,'Il coule : sa densité (8,9) est supérieure à celle de l’eau (1).',reviewable);
  add('cube6','Volume du caillou',3,1.5,'Choisir le déplacement d’eau : immerger le caillou et soustraire le volume initial du volume final. Une formule de cube ne convient pas à cette forme.',reviewable);
  add('bonus1','Densité de la glace',4,1.5,'18 ÷ 20 = 0,9. La densité est sans unité.',
    numeric(.9,null,{partialPattern:/18[÷/]20/,partialPoints:.75}));
  add('bonus2','Flottabilité du glaçon',4,1.5,'Il flotte : sa densité (0,9) est inférieure à celle de l’eau (1).',reviewable);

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
    const base=totals[1]+totals[2]+totals[3]*1.15;
    return {base,bonus:totals[4],pending,total:Math.min(20,base+totals[4])};
  }
  return {duration,key,rubric,tidy,number,read,effective,summary};
})();
