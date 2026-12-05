'use strict';

const mathsChapter = (() => {
  const title = 'Addition, soustraction, multiplication';
  const topics = [
    {
      id:'decimaux', title:'Addition et soustraction des décimaux',
      rule:'Aligne les virgules, puis calcule colonne par colonne.',
      explanation:'Chaque chiffre doit être avec ceux de même rang. Tu peux ajouter des zéros à droite après la virgule. Pour soustraire, si une colonne ne suffit pas, échange une unité du rang voisin contre dix unités du rang en cours.',
      errors:'Aligner les derniers chiffres au lieu des virgules. Oublier de diminuer le chiffre du rang où tu as fait l’échange.',
      examples:[
        ['7,36 + 2,8','Écris 2,8 sous la forme 2,80.','Additionne 7,36 et 2,80. Tu obtiens 10,16.'],
        ['18,4 − 6,78','Écris 18,40. Dans les centièmes, échange un dixième contre dix centièmes.','Il reste 3 dixièmes. Échange une unité contre dix dixièmes. Tu obtiens 11,62.'],
        ['42 − 9,65','Écris 42,00. Les échanges traversent les colonnes des dixièmes et des centièmes.','Soustrais 9,65 de 42,00. Tu obtiens 32,35.']
      ],
      practice:[
        ['6,28 + 3,4',6.28+3.4,'6,28 + 3,40 = 9,68.'],['21,7 − 8,35',21.7-8.35,'21,70 − 8,35 = 13,35.'],
        ['30 − 6,47',30-6.47,'30,00 − 6,47 = 23,53.'],['15,02 − 7,58',15.02-7.58,'15,02 − 7,58 = 7,44.'],
        ['4,857 + 9,3',4.857+9.3,'4,857 + 9,300 = 14,157.']
      ]
    },
    {
      id:'astuces', title:'Calcul mental par compensation',
      rule:'Passe par un nombre rond, puis corrige l’écart.',
      explanation:'Ajouter 99, c’est ajouter 100 puis enlever 1. Pour soustraire 0,9, enlève 1 puis rends 0,1. Vérifie le sens de la correction en comparant avec le nombre rond.',
      errors:'Ajouter la correction alors qu’on a déjà ajouté trop. Oublier que 0,9 est inférieur à 1.',
      examples:[
        ['56 + 9','9 = 10 − 1.','56 + 10 − 1 = 65.'],
        ['84 + 101','101 = 100 + 1.','84 + 100 + 1 = 185.'],
        ['17,6 − 0,9','0,9 = 1 − 0,1.','17,6 − 1 + 0,1 = 16,7.']
      ],
      practice:[
        ['73 + 9',73+9,'73 + 10 − 1 = 82.'],['317 + 99',317+99,'317 + 100 − 1 = 416.'],
        ['269 + 101',269+101,'269 + 100 + 1 = 370.'],['452 + 299',452+299,'452 + 300 − 1 = 751.'],
        ['25,2 − 0,9',25.2-.9,'25,2 − 1 + 0,1 = 24,3.']
      ]
    },
    {
      id:'puissances-dix', title:'Multiplier par 10, 100, 1 000 ou 10 000',
      rule:'Chaque chiffre gagne un rang par facteur 10.',
      explanation:'Pour × 10, les unités deviennent des dizaines et les dixièmes deviennent des unités. Pour × 100, saisis deux rangs de plus. Ajoute des zéros si des rangs restent vides.',
      errors:'Ajouter des zéros à la fin d’un nombre décimal sans changer la valeur de ses chiffres.',
      examples:[
        ['2,47 × 10','Chaque chiffre gagne un rang.','2 dizaines + 4 unités + 7 dixièmes = 24,7.'],
        ['0,36 × 100','Chaque chiffre gagne deux rangs.','3 dizaines + 6 unités = 36.'],
        ['1,208 × 10 000','Chaque chiffre gagne quatre rangs.','8 millièmes deviennent 8 dizaines : 12 080.']
      ],
      practice:[
        ['5,63 × 10',5.63*10,'Un rang de plus : 56,3.'],['0,52 × 100',.52*100,'Deux rangs de plus : 52.'],
        ['3,014 × 1 000',3.014*1000,'Trois rangs de plus : 3 014.'],['0,047 × 10 000',.047*10000,'Quatre rangs de plus : 470.'],
        ['28,5 × 1 000',28.5*1000,'Trois rangs de plus : 28 500.']
      ]
    },
    {
      id:'multiplicateurs', title:'Multiplier par 0,5, 4 ou 5',
      rule:'× 0,5 donne la moitié. × 4 double deux fois. × 5 multiplie par 10, puis divise par 2.',
      explanation:'Choisis une suite d’opérations simples. Le facteur 0,5 est la moitié de 1. Comme 4 = 2 × 2 et 5 = 10 ÷ 2, les raccourcis donnent le produit exact.',
      errors:'Doubler une seule fois pour × 4. Ajouter 0,5 au lieu de prendre la moitié.',
      examples:[
        ['27 × 0,5','Prends la moitié de 27.','27 ÷ 2 = 13,5.'],
        ['16,5 × 4','Double 16,5 : tu obtiens 33.','Double 33 : tu obtiens 66.'],
        ['42,8 × 5','Multiplie d’abord par 10 : 428.','Prends la moitié : 214.']
      ],
      practice:[
        ['35 × 0,5',35*.5,'35 ÷ 2 = 17,5.'],['17,5 × 4',17.5*4,'17,5 × 2 = 35, puis 35 × 2 = 70.'],
        ['64,6 × 5',64.6*5,'646 ÷ 2 = 323.'],['0,74 × 0,5',.74*.5,'0,74 ÷ 2 = 0,37.'],
        ['12,3 × 5',12.3*5,'123 ÷ 2 = 61,5.']
      ]
    },
    {
      id:'regroupements', title:'Regroupements astucieux',
      rule:'Dans une somme ou un produit, rapproche les termes ou facteurs qui donnent un nombre facile.',
      explanation:'Tu peux changer l’ordre et les regroupements dans une addition seule ou une multiplication seule. Cherche les compléments à 10 ou à 100 et les couples comme 25 × 4 ou 125 × 8.',
      errors:'Changer l’ordre des nombres dans une soustraction. Mélanger sans raison les termes d’une somme et les facteurs d’un produit.',
      examples:[
        ['28 + 47 + 72','Rapproche 28 et 72 : (28 + 72) + 47.','100 + 47 = 147.'],
        ['25 × 13 × 4','Rapproche 25 et 4 : (25 × 4) × 13.','100 × 13 = 1 300.'],
        ['6,7 + 4,25 + 3,3','Rapproche 6,7 et 3,3 : (6,7 + 3,3) + 4,25.','10 + 4,25 = 14,25.']
      ],
      practice:[
        ['63 + 95 + 37',63+95+37,'(63 + 37) + 95 = 195.'],['125 × 17 × 8',125*17*8,'(125 × 8) × 17 = 17 000.'],
        ['2,6 + 5,91 + 7,4',2.6+5.91+7.4,'(2,6 + 7,4) + 5,91 = 15,91.'],
        ['4 × 19 × 25',4*19*25,'(4 × 25) × 19 = 1 900.'],['250 × 7 × 4',250*7*4,'(250 × 4) × 7 = 7 000.']
      ]
    },
    {
      id:'distributivite', title:'Distributivité avec une somme ou une différence',
      rule:'Multiplie chaque terme de la parenthèse par le même facteur. Garde le signe + ou −.',
      explanation:'Pour 32 × 98, transforme 98 en 100 − 2. Calcule séparément 32 × 100 et 32 × 2, puis soustrais les résultats. Le même facteur apparaît dans les deux produits.',
      errors:'Oublier le facteur dans le deuxième produit. Remplacer le signe − par +. Choisir deux termes dont la somme ou différence ne donne pas le facteur de départ.',
      examples:[
        ['42 × 99','42 × (100 − 1) → 42 × 100 − 42 × 1.','4 200 − 42 = 4 158.'],
        ['23 × 14','23 × (10 + 4) → 23 × 10 + 23 × 4.','230 + 92 = 322.'],
        ['57 × 198','57 × (200 − 2) → 57 × 200 − 57 × 2.','11 400 − 114 = 11 286.']
      ],
      practice:[
        ['36 × 98',36*98,'36 × (100 − 2) = 3 600 − 72 = 3 528.'],['29 × 103',29*103,'29 × (100 + 3) = 2 900 + 87 = 2 987.'],
        ['47 × 19',47*19,'47 × (20 − 1) = 940 − 47 = 893.'],
        ['18 × 27',18*27,'18 × (20 + 7) = 360 + 126 = 486.'],['64 × 199',64*199,'64 × (200 − 1) = 12 800 − 64 = 12 736.']
      ]
    },
    {
      id:'estimation', title:'Ordres de grandeur',
      rule:'Arrondis les nombres à un rang adapté et calcule une valeur approchée.',
      explanation:'Une estimation sert à vérifier si un résultat est plausible. Précise le rang choisi, puis écris que le résultat est approximatif, par exemple avec ≈.',
      errors:'Présenter l’estimation comme une égalité exacte. Arrondir si fortement que le résultat ne permet plus de contrôler le calcul.',
      examples:[
        ['198 + 403','À la centaine la plus proche : 200 et 400.','198 + 403 ≈ 600. Le résultat exact est 601.'],
        ['72,8 − 19,4','À l’unité la plus proche : 73 et 19.','72,8 − 19,4 ≈ 54. Le résultat exact est 53,4.'],
        ['31 × 48','À la dizaine la plus proche : 30 et 50.','31 × 48 ≈ 1 500. Le résultat exact est 1 488.']
      ],
      practice:[
        ['397 + 208 : arrondis à la centaine',400+200,'400 + 200 = 600 environ.'],
        ['79,6 − 21,3 : arrondis à l’unité',80-21,'80 − 21 = 59 environ.'],
        ['48 × 19 : arrondis à la dizaine',50*20,'50 × 20 = 1 000 environ.'],
        ['582 − 297 : arrondis à la centaine',600-300,'600 − 300 = 300 environ.'],
        ['6,2 × 38,7 : arrondis à l’unité',6*39,'6 × 39 = 234 environ.']
      ]
    },
    {
      id:'vocabulaire', title:'Vocabulaire des opérations',
      rule:'Une addition donne une somme, une soustraction une différence, une multiplication un produit.',
      explanation:'Les nombres d’une addition ou d’une soustraction sont les termes. Les nombres multipliés sont les facteurs.',
      errors:'Confondre le nom du résultat et celui des nombres utilisés. Dans 8 − 3, le terme soustrait est 3.',
      examples:[
        ['14 + 8','14 et 8 sont les termes.','22 est leur somme.'],
        ['35 − 12','35 et 12 sont les termes.','23 est leur différence.'],
        ['9 × 6','9 et 6 sont les facteurs.','54 est leur produit.']
      ],
      practice:[
        ['Nom du résultat de 26 + 19',['somme'],'Le résultat d’une addition est une somme.'],
        ['Nom du résultat de 41 − 18',['différence'],'Le résultat d’une soustraction est une différence.'],
        ['Dans 13 × 8, comment appelle-t-on 13 et 8 ?',['facteurs','facteur'],'13 et 8 sont les facteurs.'],
        ['Dans 15 + 37, comment appelle-t-on 15 et 37 ?',['termes','terme'],'15 et 37 sont les termes.'],
        ['Nom du résultat de 17 × 21',['produit'],'Le résultat d’une multiplication est un produit.']
      ]
    },
    {
      id:'priorites', title:'Priorités de calcul et parenthèses',
      rule:'Calcule d’abord les parenthèses, puis les multiplications et divisions, puis les additions et soustractions.',
      explanation:'Quand plusieurs opérations ont la même priorité, avance de gauche à droite. Plusieurs opérations peuvent se trouver dans une parenthèse : applique les mêmes priorités à l’intérieur.',
      errors:'Calculer toute l’expression de gauche à droite malgré une multiplication prioritaire. Oublier une parenthèse en recopiant.',
      examples:[
        ['11 + 3 × 7','Calcule 3 × 7 = 21 en premier.','11 + 21 = 32.'],
        ['(11 + 3) × 7','Calcule 11 + 3 = 14 dans la parenthèse.','14 × 7 = 98.'],
        ['45 − (8 + 4 × 3)','Dans la parenthèse : 4 × 3 = 12, puis 8 + 12 = 20.','45 − 20 = 25.']
      ],
      practice:[
        ['17 + 6 × 4',17+6*4,'17 + 24 = 41.'],['(17 + 6) × 4',(17+6)*4,'23 × 4 = 92.'],
        ['68 − (7 + 5 × 8)',68-(7+5*8),'68 − (7 + 40) = 68 − 47 = 21.'],
        ['72 − 19 + 6',72-19+6,'53 + 6 = 59.'],['84 ÷ 7 × 3',84/7*3,'12 × 3 = 36.']
      ]
    }
  ];
  const byTopic = Object.fromEntries(topics.map(topic => [topic.id,topic]));
  return {title,topics,byTopic};
})();
