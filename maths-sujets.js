'use strict';

const mathsTests = (() => {
  const field = (label,expected,points) => ({label,expected,points});
  const question = (topic,prompt,fields,correction) => ({topic,prompt,fields,correction});
  const exact = (topic,prompt,expected,points,correction) =>
    question(topic,prompt,[field('Réponse',expected,points)],correction);
  const group = (title,questions) => ({title,questions});
  const test = (id,title,minutes,groups) => ({id,title,minutes,groups});
  const fmt = n => Number(n.toFixed(8)).toLocaleString('fr-FR',{maximumFractionDigits:8});

  function distributed(factor,base,offset,points){
    const sign = offset<0?'−':'+';
    const term = Math.abs(offset);
    return question('distributivite',
      `Calcule ${factor} × ${fmt(base+offset)} en utilisant ${fmt(base)} ${sign} ${fmt(term)}. Donne les deux produits puis le résultat.`,[
        field(`${factor} × ${fmt(base)}`,factor*base,points/4),
        field(`${factor} × ${fmt(term)}`,factor*term,points/4),
        field('Résultat du calcul',factor*(base+offset),points/2)
      ],`${factor} × (${fmt(base)} ${sign} ${fmt(term)}) = ${factor} × ${fmt(base)} ${sign} ${factor} × ${fmt(term)} = ${fmt(factor*base)} ${sign} ${fmt(factor*term)} = ${fmt(factor*(base+offset))}.`);
  }

  return [
    test('1','Calcul mental et décimaux',20,[
      group('Opérations décimales',[
        exact('decimaux','Calcule 12,48 + 6,7.',12.48+6.7,1,'Aligne les virgules : 12,48 + 6,70 = 19,18.'),
        exact('decimaux','Calcule 34,2 − 16,85.',34.2-16.85,1,'Écris 34,20. Fais les échanges nécessaires, puis soustrais : 17,35.'),
        exact('decimaux','Calcule 70 − 28,76.',70-28.76,1,'Écris 70,00. Les échanges traversent les rangs après la virgule : 41,24.'),
        exact('decimaux','Calcule 8,057 + 13,9.',8.057+13.9,1,'Aligne 8,057 et 13,900 : la somme vaut 21,957.')
      ]),
      group('Astuces avec 9, 99 et 101',[
        exact('astuces','Calcule mentalement 247 + 9.',247+9,1,'247 + 10 − 1 = 256.'),
        exact('astuces','Calcule mentalement 684 + 99.',684+99,1,'684 + 100 − 1 = 783.'),
        exact('astuces','Calcule mentalement 536 + 101.',536+101,1,'536 + 100 + 1 = 637.')
      ]),
      group('Multiplications',[
        exact('puissances-dix','Calcule 2,184 × 100.',2.184*100,1,'Chaque chiffre gagne deux rangs : 218,4.'),
        exact('multiplicateurs','Calcule 63 × 0,5.',63*.5,1,'Prends la moitié de 63 : 31,5.'),
        exact('multiplicateurs','Calcule 28,6 × 5.',28.6*5,1,'Multiplie par 10 puis divise par 2 : 286 ÷ 2 = 143.')
      ])
    ]),
    test('2','Multiplications et regroupements',20,[
      group('Calcule',[
        exact('puissances-dix','Calcule 0,683 × 10 000.',.683*10000,1,'Les chiffres gagnent quatre rangs : 6 830.'),
        exact('puissances-dix','Calcule 7,035 × 1 000.',7.035*1000,1,'Les chiffres gagnent trois rangs : 7 035.'),
        exact('multiplicateurs','Calcule 32,5 × 4.',32.5*4,1,'Double 32,5 : 65. Double 65 : 130.'),
        exact('multiplicateurs','Calcule 164 × 0,5.',164*.5,1,'La moitié de 164 est 82.'),
        exact('multiplicateurs','Calcule 58,2 × 5.',58.2*5,1,'582 ÷ 2 = 291.')
      ]),
      group('Complète les égalités',[
        exact('puissances-dix','Complète : 3,418 × … = 341,8.',341.8/3.418,1,'Les chiffres gagnent deux rangs : le facteur est 100.'),
        exact('multiplicateurs','Complète : … × 0,5 = 46,5.',46.5/.5,1,'Si la moitié est 46,5, le nombre de départ est 93.'),
        exact('puissances-dix','Complète : … × 1 000 = 8 026.',8026/1000,1,'Divise 8 026 par 1 000 : 8,026.'),
        exact('multiplicateurs','Complète : 18,2 × … = 72,8.',72.8/18.2,1,'72,8 ÷ 18,2 = 4. On peut aussi doubler 18,2 deux fois.')
      ]),
      group('Regroupement astucieux',[
        question('regroupements','Calcule 25 × 22 × 4 en regroupant deux facteurs.',[
          field('Produit obtenu en regroupant 25 et 4',25*4,.5),
          field('Résultat final',25*22*4,.5)
        ],'25 × 22 × 4 = (25 × 4) × 22 = 100 × 22 = 2 200.')
      ])
    ]),
    test('3','Distributivité',20,[
      group('Complète',[
        exact('distributivite','Complète : 38 × 97 = 38 × (100 − …).',100-97,1,'100 − 3 = 97 : on écrit 38 × (100 − 3).'),
        exact('distributivite','Complète : 26 × (30 + 7) = 26 × 30 + … × 7.',26,1,'Le facteur 26 doit multiplier les deux termes de la parenthèse.')
      ]),
      group('Calcule avec la distributivité',[
        distributed(34,50,2,2), distributed(46,100,-3,2), distributed(73,200,-2,2)
      ]),
      group('Repère et corrige les erreurs',[
        question('distributivite','Un élève écrit 28 × (40 + 3) = 28 × 40 + 3. Quel produit manque et quel est le bon résultat ?',[
          field('Valeur du deuxième produit',28*3,.5),field('Résultat corrigé',28*(40+3),.5)
        ],'Le deuxième terme doit aussi être multiplié par 28 : 28 × 3 = 84. On obtient 1 120 + 84 = 1 204.'),
        question('distributivite','Un élève écrit 54 × (60 − 2) = 54 × 60 + 54 × 2. Corrige le signe et calcule.',[
          field('Signe entre les produits',['−','-','moins','soustraction'],.5),field('Résultat corrigé',54*(60-2),.5)
        ],'Il faut une soustraction : 54 × 60 − 54 × 2 = 3 240 − 108 = 3 132.')
      ])
    ]),
    test('4','Vocabulaire, estimation et parenthèses',20,[
      group('Vocabulaire',[
        exact('vocabulaire','Comment s’appelle le résultat d’une soustraction ?',['différence'],1,'Le résultat d’une soustraction s’appelle la différence.'),
        exact('vocabulaire','Dans 24 × 16, comment appelle-t-on 24 et 16 ?',['facteurs','facteur'],1,'Les deux nombres multipliés sont les facteurs.'),
        exact('vocabulaire','Comment s’appelle le résultat de 83 + 59 ?',['somme'],1,'Le résultat d’une addition s’appelle la somme.')
      ]),
      group('Ordre de grandeur',[
        question('estimation','Estime 289 + 417. Arrondis chaque terme à la centaine la plus proche.',[
          field('Arrondi de 289',Math.round(289/100)*100,.5),field('Arrondi de 417',Math.round(417/100)*100,.5),
          field('Estimation de la somme',300+400,1)
        ],'289 ≈ 300 et 417 ≈ 400. La somme vaut environ 700. Le résultat exact est 706.'),
        exact('estimation','Donne un ordre de grandeur de 48 × 62, arrondi à la centaine, au millier ou en arrondissant chaque facteur à la dizaine.',
          {min:2900,max:3100,multiple:100},1,'48 ≈ 50 et 62 ≈ 60, donc environ 3 000. Le produit exact vaut 2 976. Une estimation comprise entre 2 900 et 3 100 et multiple de 100 reste à environ 5 % du produit exact.')
      ]),
      group('Priorités de calcul',[
        question('priorites','Calcule 43 − (6 + 4 × 7). Indique la première opération.',[
          field('Premier résultat intermédiaire',4*7,1),field('Résultat final',43-(6+4*7),1)
        ],'4 × 7 = 28. Dans les parenthèses : 6 + 28 = 34. Enfin 43 − 34 = 9.'),
        exact('priorites','Calcule (18 + 5) × 6.',(18+5)*6,1,'Calcule d’abord 18 + 5 = 23. Le produit vaut 138.'),
        exact('priorites','Calcule 82 − 27 + 16.',82-27+16,1,'Addition et soustraction ont la même priorité. 82 − 27 = 55, puis 55 + 16 = 71.')
      ])
    ]),
    test('5','Bilan général',30,[
      group('Calcul mental et vocabulaire',[
        exact('astuces','Calcule 527 + 299.',527+299,1,'527 + 300 − 1 = 826.'),
        exact('astuces','Calcule 43,7 − 0,9.',43.7-.9,1,'43,7 − 1 + 0,1 = 42,8.'),
        exact('decimaux','Calcule 26,03 − 8,79.',26.03-8.79,1,'Aligne les virgules et fais les échanges : 17,24.'),
        exact('vocabulaire','Dans 46 − 28, comment appelle-t-on 46 et 28 ?',['termes','terme'],1,'46 et 28 sont les termes de la soustraction.')
      ]),
      group('Distributivité et ordre de grandeur',[
        distributed(37,100,-4,2),
        exact('estimation','Estime 37 × 96 en arrondissant chaque facteur à la dizaine la plus proche.',40*100,1,'37 ≈ 40 et 96 ≈ 100. Estimation : 4 000. Le produit exact vaut 3 552.')
      ]),
      group('Regroupements et parenthèses',[
        question('regroupements','Calcule 8,75 + 16,3 + 1,25 en regroupant deux termes.',[
          field('Somme obtenue en regroupant 8,75 et 1,25',8.75+1.25,.5),
          field('Résultat final',8.75+16.3+1.25,.5)
        ],'(8,75 + 1,25) + 16,3 = 10 + 16,3 = 26,3.'),
        question('priorites','Calcule 72 − (8 + 3 × 9). Indique le résultat de la parenthèse.',[
          field('Résultat de la parenthèse',8+3*9,1),field('Résultat final',72-(8+3*9),1)
        ],'3 × 9 = 27. Puis 8 + 27 = 35 dans la parenthèse. Enfin 72 − 35 = 37.')
      ])
    ])
  ];
})();
