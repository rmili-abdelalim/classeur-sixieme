'use strict';

const physicsRevisionSheets = [
  {
    id:'etats-matiere',title:'États de la matière',course:'#etats',
    intro:'Comparer la forme, le volume et la compressibilité des solides, des liquides et des gaz.',
    rows:[
      ['Forme propre','Oui','Non','Non'],
      ['Volume propre','Oui','Oui','Non'],
      ['Facilement compressible','Non','Non','Oui']
    ],
    points:[
      'Un solide garde sa forme. Un liquide prend la forme du récipient tout en gardant son volume.',
      'Un gaz occupe tout l’espace disponible. Son volume diminue facilement si on le comprime.',
      'Une substance peut changer d’état. La fusion est le passage du solide au liquide.'
    ],
    question:'Pourquoi peut-on comprimer de l’air dans une seringue bouchée ?',
    answer:'L’air est un gaz. En poussant le piston, on réduit le volume qu’il occupe.'
  },
  {
    id:'masse',title:'Masse et pesée',course:'#pc-02',
    intro:'Mesurer une masse avec une balance et montrer que l’air est de la matière.',
    points:[
      'La masse se mesure avec une balance. On l’exprime par exemple en grammes (g) ou en kilogrammes (kg). 1 kg = 1 000 g.',
      'Pour mesurer le contenu d’un récipient, fais la tare avec le récipient vide ou soustrais sa masse de la masse totale.',
      'Pour mesurer l’air ajouté à un ballon, soustrais la masse avant gonflage de celle après gonflage. Une augmentation mesurable montre que cet air a une masse.'
    ],
    question:'Un ballon passe de 410 g à 422 g. Quelle masse d’air a été ajoutée ?',
    answer:'422 − 410 = 12 g. L’air ajouté a une masse de 12 g.'
  },
  {
    id:'volume',title:'Volume et mesure',course:'#pc-02',
    intro:'Calculer le volume d’un solide régulier ou lire un volume dans une éprouvette graduée.',
    points:[
      'Le volume est l’espace occupé. Pour un cube d’arête c, V = c × c × c. Une arête en cm donne un volume en cm³.',
      'Pour un pavé droit, multiplie la longueur, la largeur et la hauteur, exprimées dans la même unité.',
      'Pour lire le volume de l’eau, pose l’éprouvette à plat et place l’œil à la hauteur du bas du ménisque.'
    ],
    question:'Quel est le volume d’un cube d’arête 3 cm ?',
    answer:'3 × 3 × 3 = 27 cm³.'
  },
  {
    id:'conversions',title:'Conversions de volumes',course:'#pc-02',
    intro:'Passer d’une unité de capacité à une autre et relier les litres aux unités cubiques.',
    points:[
      'Dans l’ordre décroissant : kL, hL, daL, L, dL, cL, mL. Multiplie par 10 à chaque pas vers la droite. Divise par 10 à chaque pas vers la gauche.',
      'Pour les unités cubiques, le facteur vaut 1 000 entre deux unités voisines. Un tableau réserve trois colonnes à chaque unité cubique.',
      'Correspondances : 1 m³ = 1 000 L, 1 dm³ = 1 L et 1 cm³ = 1 mL.'
    ],
    question:'Convertis 0,48 L en mL puis en cm³.',
    answer:'0,48 × 1 000 = 480 mL. Comme 1 mL = 1 cm³, cela donne 480 cm³.'
  },
  {
    id:'densite',title:'Densité',course:'#pc-02',
    intro:'Calculer la densité d’un solide en comparant sa masse volumique à celle de l’eau.',
    points:[
      'La masse volumique est la masse divisée par le volume : ρ = m ÷ V. Avec m en g et V en cm³, ρ s’exprime en g/cm³.',
      'La densité d’un solide par rapport à l’eau est d = ρ du solide ÷ ρ de l’eau. Les deux masses volumiques doivent être exprimées dans la même unité.',
      'Dans les exercices, ρ de l’eau vaut 1 g/cm³. Si m est exprimée en g et V en cm³, d a donc la même valeur numérique que m ÷ V. La densité est sans unité.'
    ],
    question:'Un solide a une masse de 36 g et un volume de 15 cm³. Quelle est sa densité ?',
    answer:'Sa masse volumique est de 36 ÷ 15 = 2,4 g/cm³. Sa densité vaut 2,4 ÷ 1 = 2,4.'
  },
  {
    id:'flottabilite',title:'Flottabilité dans l’eau',course:'#pc-02',
    intro:'Prévoir si un objet flotte ou coule en comparant sa densité moyenne à celle de l’eau.',
    points:[
      'Si d < 1, l’objet flotte à la surface. Si d > 1, il coule dans les conditions de l’exercice.',
      'Si d = 1, un objet entièrement immergé peut rester en équilibre dans l’eau.',
      'Pour justifier, donne la densité calculée, compare-la à 1, puis écris la conclusion.'
    ],
    question:'Un solide de densité 0,8 flotte-t-il ou coule-t-il dans l’eau ?',
    answer:'Il flotte, car 0,8 est inférieur à 1.'
  },
  {
    id:'methode-experimentale',title:'Méthode expérimentale',course:'#pc-02',
    intro:'Choisir une méthode adaptée et mesurer le volume d’un objet irrégulier par déplacement d’eau.',
    points:[
      'Pour un cube, utilise ses dimensions. Pour un caillou irrégulier qui ne se dissout pas dans l’eau, utilise le déplacement d’eau.',
      'Note le volume initial. Immerge complètement l’objet sans éclabousser ni emprisonner de bulles. Note le volume final.',
      'Calcule V de l’objet = volume final − volume initial. Convertis si nécessaire : 1 mL = 1 cm³.',
      'Dans le compte rendu, indique le matériel, les deux mesures et leurs unités, puis le calcul et la conclusion.'
    ],
    question:'Dans une éprouvette, le niveau passe de 35 mL à 47 mL. Quel est le volume du caillou ?',
    answer:'47 − 35 = 12 mL, soit 12 cm³.'
  }
];

// Les chapitres restent dans les archives pour garder les activités et l’audio.
const archivedRevisionSheets = [
  ["Français","Grammaire","francais-fiche-1"],
  ["Français","Conjugaison : les temps simples","francais-fiche-2"],
  ["Français","Conjugaison : passé composé","francais-fiche-3"],
  ["Français","Conjugaison : passé simple et plus-que-parfait","francais-fiche-4"],
  ["Français","Orthographe","francais-fiche-5"],
  ["Français","Vocabulaire et relations entre les mots","francais-fiche-6"],
  ["Français","Lecture et compréhension","francais-fiche-7"],
  ["Mathématiques","Numération","maths-fiche-1"],
  ["Mathématiques","Calcul","maths-fiche-2"],
  ["Mathématiques","Organisation et gestion de données","maths-fiche-3"],
  ["Mathématiques","Espace et géométrie","maths-fiche-4"],
  ["Mathématiques","Grandeurs et mesures","maths-fiche-5"],
  ["Mathématiques","Résolution de problèmes","maths-fiche-6"],
  ["Histoire","Se repérer dans le temps","histoire-fiche-1"],
  ["Géographie","Se repérer dans l'espace","histoire-fiche-2"],
  ["Histoire","Grandes civilisations de l'Antiquité","histoire-fiche-3"],
  ["Histoire","Du Moyen Âge à la Révolution","histoire-fiche-4"],
  ["Géographie","Géographie : espaces et milieux","histoire-fiche-5"],
  ["EMC","Éducation morale et civique","histoire-fiche-6"],
  ["Anglais","L'affiche du premier semestre","anglais-fiche-1"],
  ["Anglais","Leçon 1 · The English alphabet et les consignes","anglais-fiche-2","Cartes mémo interactives"],
  ["Anglais","Leçon 2 · Classroom English — parler en classe","anglais-fiche-3","Cartes mémo interactives"],
  ["Anglais","Leçon 3 · School objects — le matériel scolaire","anglais-fiche-4","Cartes mémo interactives"],
  ["Anglais","Leçon 4 · Numbers — les nombres","anglais-fiche-5","Cartes mémo interactives"],
  ["Anglais","Leçon 5 · Les nombres ordinaux, les jours, les mois et la date","anglais-fiche-6","Cartes mémo interactives"],
  ["Anglais","Leçon 6 · The Addams family — la famille","anglais-fiche-7","Cartes mémo interactives"],
  ["Anglais","Leçon 7 · Les verbes be (être) et have (avoir)","anglais-fiche-8","Cartes mémo interactives"],
  ["Anglais","Leçon 8 · Physical description — décrire quelqu'un","anglais-fiche-9","Cartes mémo interactives"],
  ["Anglais","Prononciation 1 · L'alphabet anglais","anglais-fiche-10"],
  ["Anglais","Prononciation 2 · Les sons pièges","anglais-fiche-11"],
  ["Anglais","Let's go! · Se présenter et la classe","anglais-fiche-12"],
  ["Anglais","File 1 · Welcome to the manor! — be et have","anglais-fiche-13"],
  ["Anglais","File 2 · A day in Year 7 — le présent simple","anglais-fiche-14"],
  ["Anglais","File 3 · Merry Grinchmas! — articles et comparatif","anglais-fiche-15"],
  ["Anglais","File 4 · Dear diary — goûts, routine et fréquence","anglais-fiche-16"],
  ["Anglais","File 5 · Magical London — can, l'impératif et les directions","anglais-fiche-17"],
  ["Anglais","File 6 · We're playing basketball — must, can et be + V-ing","anglais-fiche-18"],
  ["Anglais","File 7 · Totally Wicked — se renseigner avec How","anglais-fiche-19"],
  ["Anglais","File 8 · Pet stories — le prétérit (le passé)","anglais-fiche-20"],
  ["Anglais","File 9 · A Highland adventure — le futur","anglais-fiche-21"],
  ["Espagnol","L'alphabet (el abecedario)","espagnol-fiche-1"],
  ["Espagnol","Les sons pièges","espagnol-fiche-2"],
  ["Espagnol","Saluer et se présenter","espagnol-fiche-3"],
  ["Espagnol","Les nombres de 0 à 20","espagnol-fiche-4"],
  ["SVT","Le vivant","sciences-fiche-1"],
  ["SVT","Le corps humain","sciences-fiche-2"],
  ["SVT","Alimentation et hygiène de vie","sciences-fiche-3"],
  ["Physique-chimie","La matière","sciences-fiche-4"],
  ["SVT","Environnement et démarche scientifique","sciences-fiche-5"],
  ["Technologie","Technologie et objets techniques","sciences-fiche-6"],
  ["Méthode","S'organiser au quotidien","methode-fiche-1"],
  ["Méthode","Apprendre une leçon","methode-fiche-2"],
  ["Méthode","La vie au collège","methode-fiche-3"],
  ["Méthode","Bien vivre ensemble","methode-fiche-4"],
  ["Méthode","Gérer son temps","methode-fiche-5"],
  ["Méthode","Utiliser les outils numériques","methode-fiche-6"],
];
