export interface Sentence {
  id: number;
  es: string;
  hy: string;
  highlights: string[]; // words in Spanish that are key terms
}

export interface VocabularyWord {
  es: string;
  hy: string;
  pronunciation: string;
  category: 'noun' | 'verb' | 'adjective';
  icon: string;
  exampleEs: string;
  exampleHy: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export const storySentences: Sentence[] = [
  {
    id: 1,
    es: "Lucía y Carlos van al mercado.",
    hy: "Լուսիան և Կառլոսը գնում են շուկա։",
    highlights: ["mercado"]
  },
  {
    id: 2,
    es: "Carlos lleva una mochila y un poco de dinero.",
    hy: "Կառլոսը վերցնում է պայուսակ և մի քիչ փող։",
    highlights: ["mochila", "dinero"]
  },
  {
    id: 3,
    es: "En el mercado hay una tienda de ropa.",
    hy: "Շուկայում կա հագուստի խանութ։",
    highlights: ["mercado", "tienda de ropa"]
  },
  {
    id: 4,
    es: "La tienda va a abrir a las nueve.",
    hy: "Խանութը պետք է բացվի ժամը իննին։",
    highlights: ["tienda", "abrir"]
  },
  {
    id: 5,
    es: "Lucía y Carlos tienen que esperar.",
    hy: "Լուսիան և Կառլոսը պետք է սպասեն։",
    highlights: ["esperar"]
  },
  {
    id: 6,
    es: "Después, ellos van a entrar en la tienda.",
    hy: "Հետո նրանք մտնում են խանութ։",
    highlights: ["entrar", "tienda"]
  },
  {
    id: 7,
    es: "En la tienda hay un vestido, una falda, unos zapatos, unos calcetines, un guante, una bufanda, unas gafas y un reloj.",
    hy: "Խանութում կա զգեստ, կիսաշրջազգեստ, կոշիկներ, գուլպաներ, ձեռնոց, շարֆ, ակնոց և ժամացույց։",
    highlights: ["tienda", "vestido", "falda", "zapatos", "calcetines", "guante", "bufanda", "gafas", "reloj"]
  },
  {
    id: 8,
    es: "Lucía quiere comprar un vestido y una bufanda.",
    hy: "Լուսիան ուզում է գնել զգեստ և շարֆ։",
    highlights: ["comprar", "vestido", "bufanda"]
  },
  {
    id: 9,
    es: "Carlos quiere comprar unos zapatos y unos calcetines.",
    hy: "Կառլոսը ուզում է գնել կոշիկներ և գուլպաներ։",
    highlights: ["comprar", "zapatos", "calcetines"]
  },
  {
    id: 10,
    es: "La mujer de la tienda quiere vender mucha ropa.",
    hy: "Խանութի կինը ուզում է շատ հագուստ վաճառել։",
    highlights: ["tienda", "vender"]
  },
  {
    id: 11,
    es: "A las seis, la tienda va a cerrar.",
    hy: "Ժամը վեցին խանութը պետք է փակվի։",
    highlights: ["tienda", "cerrar"]
  },
  {
    id: 12,
    es: "Lucía y Carlos van a salir de la tienda contentos.",
    hy: "Լուսիան և Կառլոսը ուրախ դուրս են գալիս խանութից։",
    highlights: ["salir", "tienda"]
  }
];

export const vocabularyList: VocabularyWord[] = [
  {
    es: "mercado",
    hy: "շուկա",
    pronunciation: "մեռկադո",
    category: "noun",
    icon: "Store",
    exampleEs: "Lucía y Carlos van al mercado.",
    exampleHy: "Լուսիան և Կառլոսը գնում են շուկա։"
  },
  {
    es: "mochila",
    hy: "պայուսակ",
    pronunciation: "մոչիլա",
    category: "noun",
    icon: "Briefcase",
    exampleEs: "Carlos lleva una mochila.",
    exampleHy: "Կառլոսը վերցնում է պայուսակ։"
  },
  {
    es: "dinero",
    hy: "փող",
    pronunciation: "դինեռո",
    category: "noun",
    icon: "Coins",
    exampleEs: "Carlos tiene un poco de dinero.",
    exampleHy: "Կառլոսն ունի մի քիչ փող։"
  },
  {
    es: "tienda de ropa",
    hy: "հագուստի խանութ",
    pronunciation: "տյենդա դե ռոպա",
    category: "noun",
    icon: "Shirt",
    exampleEs: "En el mercado hay una tienda de ropa.",
    exampleHy: "Շուկայում կա հագուստի խանութ։"
  },
  {
    es: "abrir",
    hy: "բացվել",
    pronunciation: "աբրիռ",
    category: "verb",
    icon: "LockOpen",
    exampleEs: "La tienda va a abrir a las nueve.",
    exampleHy: "Խանութը պետք է բացվի ժամը իննին։"
  },
  {
    es: "esperar",
    hy: "սպասել",
    pronunciation: "եսպեռառ",
    category: "verb",
    icon: "Timer",
    exampleEs: "Lucía y Carlos tienen que esperar.",
    exampleHy: "Լուսիան և Կառլոսը պետք է սպասեն։"
  },
  {
    es: "entrar",
    hy: "մտնել",
    pronunciation: "ենտրառ",
    category: "verb",
    icon: "LogIn",
    exampleEs: "Ellos van a entrar en la tienda.",
    exampleHy: "Նրանք մտնում են խանութ։"
  },
  {
    es: "vestido",
    hy: "զգեստ",
    pronunciation: "վեստիդո",
    category: "noun",
    icon: "Sparkles",
    exampleEs: "En la tienda hay un vestido.",
    exampleHy: "Խանութում կա զգեստ։"
  },
  {
    es: "falda",
    hy: "կիսաշրջազգեստ",
    pronunciation: "ֆալդա",
    category: "noun",
    icon: "Sparkles",
    exampleEs: "La falda es muy bonita.",
    exampleHy: "Կիսաշրջազգեստը շատ սիրուն է։"
  },
  {
    es: "zapatos",
    hy: "կոշիկներ",
    pronunciation: "սապատոս",
    category: "noun",
    icon: "Footprints",
    exampleEs: "Carlos quiere comprar unos zapatos.",
    exampleHy: "Կառլոսը ուզում է գնել կոշիկներ։"
  },
  {
    es: "calcetines",
    hy: "գուլպաներ",
    pronunciation: "կալսետինես",
    category: "noun",
    icon: "Footprints",
    exampleEs: "Carlos compra calcetines azules.",
    exampleHy: "Կառլոսը գնում է կապույտ գուլպաներ։"
  },
  {
    es: "guante",
    hy: "ձեռնոց",
    pronunciation: "գուանտե",
    category: "noun",
    icon: "Hand",
    exampleEs: "En invierno llevo un guante.",
    exampleHy: "Ձմռանը ես ձեռնոց եմ կրում։"
  },
  {
    es: "bufanda",
    hy: "շարֆ",
    pronunciation: "բուֆանդա",
    category: "noun",
    icon: "Wind",
    exampleEs: "Lucía quiere una bufanda roja.",
    exampleHy: "Լուսիան ուզում է կարմիր շարֆ։"
  },
  {
    es: "gafas",
    hy: "ակնոց",
    pronunciation: "գաֆաս",
    category: "noun",
    icon: "Glasses",
    exampleEs: "Tengo unas gafas nuevas.",
    exampleHy: "Ես նոր ակնոց ունեմ։"
  },
  {
    es: "reloj",
    hy: "ժամացույց",
    pronunciation: "ռելոխ",
    category: "noun",
    icon: "Clock",
    exampleEs: "El reloj es de oro.",
    exampleHy: "Ժամացույցը ոսկուց է։"
  },
  {
    es: "comprar",
    hy: "գնել",
    pronunciation: "կոմպրառ",
    category: "verb",
    icon: "ShoppingCart",
    exampleEs: "Lucía quiere comprar un vestido.",
    exampleHy: "Լուսիան ուզում է գնել զգեստ։"
  },
  {
    es: "vender",
    hy: "վաճառել",
    pronunciation: "վենդեռ",
    category: "verb",
    icon: "Tag",
    exampleEs: "La mujer quiere vender mucha ropa.",
    exampleHy: "Կինը ուզում է շատ հագուստ վաճառել։"
  },
  {
    es: "cerrar",
    hy: "փակվել",
    pronunciation: "սեռառ",
    category: "verb",
    icon: "Lock",
    exampleEs: "La tienda va a cerrar a las seis.",
    exampleHy: "Խանութը պետք է փակվի ժամը վեցին։"
  },
  {
    es: "salir",
    hy: "դուրս գալ",
    pronunciation: "սալիռ",
    category: "verb",
    icon: "LogOut",
    exampleEs: "Ellos van a salir contentos.",
    exampleHy: "Նրանք ուրախ դուրս են գալիս։"
  }
];

export const quizQuestions: QuizQuestion[] = [
  {
    id: 1,
    question: "Ո՞ւր են գնում Լուսիան և Կառլոսը:",
    options: [
      "Դպրոց (Colegio)",
      "Շուկա (Mercado)",
      "Այգի (Parque)",
      "Գրադարան (Biblioteca)"
    ],
    answerIndex: 1,
    explanation: "Տեքստում հենց առաջին նախադասությունն է՝ «Lucía y Carlos van al mercado» (Լուսիան և Կառլոսը գնում են շուկա)։"
  },
  {
    id: 2,
    question: "Ի՞նչ ունի իր հետ վերցրած Կառլոսը:",
    options: [
      "Գիրք և գրիչ (Un libro y un bolígrafo)",
      "Պայուսակ և մի քիչ փող (Una mochila y un poco de dinero)",
      "Շարֆ և ակնոց (Una bufanda y unas gafas)",
      "Հեռախոս և բանալիներ (Un teléfono y llaves)"
    ],
    answerIndex: 1,
    explanation: "Տեքստում ասվում է՝ «Carlos lleva una mochila y un poco de dinero» (Կառլոսը վերցնում է պայուսակ և մի քիչ փող)։"
  },
  {
    id: 3,
    question: "Ժամը քանիսի՞ն է բացվում հագուստի խանութը:",
    options: [
      "Ժամը ութին (A las ocho)",
      "Ժամը տասին (A las diez)",
      "Ժամը իննին (A las nueve)",
      "Ժամը վեցին (A las seis)"
    ],
    answerIndex: 2,
    explanation: "Տեքստում ասվում է՝ «La tienda va a abrir a las nueve» (Խանութը պետք է բացվի ժամը իննին)։"
  },
  {
    id: 4,
    question: "Ի՞նչ են ուզում գնել Լուսիան և Կառլոսը համապատասխանաբար:",
    options: [
      "Լուսիան՝ կիսաշրջազգեստ, Կառլոսը՝ ակնոց",
      "Լուսիան՝ զգեստ և շարֆ, Կառլոսը՝ կոշիկներ և գուլպաներ",
      "Լուսիան՝ ժամացույց, Կառլոսը՝ ձեռնոց",
      "Երկուսն էլ միայն գուլպաներ"
    ],
    answerIndex: 1,
    explanation: "Տեքստում ասվում է՝ «Lucía quiere comprar un vestido y una bufanda. Carlos quiere comprar unos zapatos y unos calcetines»։"
  },
  {
    id: 5,
    question: "Ի՞նչ տրամադրությամբ են նրանք դուրս գալիս խանութից:",
    options: [
      "Տխուր (Tristes)",
      "Հոգնած (Cansados)",
      "Զայրացած (Enfadados)",
      "Ուրախ / Գոհ (Contentos)"
    ],
    answerIndex: 3,
    explanation: "Վերջին նախադասությունն ասում է՝ «Lucía y Carlos van a salir de la tienda contentos» (Լուսիան և Կառլոսը ուրախ դուրս են գալիս խանութից)։"
  }
];
