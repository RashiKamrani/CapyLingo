"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Check, Search, Volume2, X } from "lucide-react";
import type { LanguageCode } from "../lib/course-social-api";
import type { Unit } from "../lib/api";
import { speakText, stopSpeech } from "../lib/audio";
import { GameArt } from "./AdventureExtras";

type Course = { name: string; code: string; subtitle: string };
const courses: Course[] = [
  {name:"Spanish", code:"es", subtitle:"¡Hola!"},
  {name:"French", code:"fr", subtitle:"Bonjour!"},
  {name:"German", code:"de", subtitle:"Hallo!"},
  {name:"Italian", code:"it", subtitle:"Ciao!"},
  {name:"Japanese", code:"ja", subtitle:"こんにちは"},
  {name:"Hindi", code:"hi", subtitle:"नमस्ते"},
  {name:"Korean", code:"ko", subtitle:"안녕하세요"},
  {name:"Portuguese", code:"pt", subtitle:"Olá!"},
  {name:"Mandarin", code:"zh", subtitle:"你好"},
  {name:"Dutch", code:"nl", subtitle:"Hallo!"},
  {name:"Arabic", code:"ar", subtitle:"مرحبا"},
  {name:"Swedish", code:"sv", subtitle:"Hej!"},
];

const countries: Record<string,string> = {ja:"jp",hi:"in",ko:"kr",pt:"br",zh:"cn",ar:"sa",sv:"se"};
function Flag({course}: {course:Course}) {
  const country = countries[course.code] ?? course.code;
  return <span className="course-flag" aria-hidden="true"
    style={{background: "url(/flags/" + country + ".svg) center / cover no-repeat"}}/>;
}

export function CourseFlag({code}: {code:LanguageCode}) {
  return <Flag course={courses[code==="fr"?1:0]}/>;
}

export function CourseCatalog({onBack,onSelect,language}: {onBack:()=>void;onSelect:(code:LanguageCode)=>void;language:LanguageCode}) {
  const [query,setQuery]=useState("");
  const [selected,setSelected]=useState<Course|null>(null);
  const results=courses.filter(c=>c.name.toLowerCase().includes(query.toLowerCase()));
  return <section className="course-catalog">
    <button className="course-back" onClick={onBack}><ArrowLeft size={19}/> Learning trail</button>
    <div className="course-catalog-intro"><div><span className="course-kicker">FIND YOUR NEXT ADVENTURE</span><h1>Explore languages</h1><p>Learn Spanish or French, or discover what’s coming next.</p></div><GameArt name="explore"/></div>
    <div className="course-filter"><label><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search courses" aria-label="Search courses"/></label><label className="course-speaker">I speak <select aria-label="Base language" defaultValue="English"><option>English</option><option disabled>Hindi (coming soon)</option><option disabled>Marathi (coming soon)</option><option disabled>French (coming soon)</option></select></label></div>
    <div className="course-grid">{results.map(c=><button key={c.code} className={`course-tile ${c.code===language?"course-active":""}`} onClick={()=>c.code==="es"||c.code==="fr"?onSelect(c.code):setSelected(c)}><Flag course={c}/><strong>{c.name}</strong><small>{c.subtitle}</small><span className="course-tag">{c.code===language?<><Check size={13}/> Active</>:c.code==="es"||c.code==="fr"?"Start learning":"Coming soon"}</span></button>)}</div>
    {results.length===0&&<p>No courses match this search.</p>}
    {selected&&<div className="course-modal-backdrop" onClick={()=>setSelected(null)}><section className="course-modal" role="dialog" aria-modal="true" aria-label={selected.name+" course"} onClick={e=>e.stopPropagation()} onKeyDown={e=>{if(e.key==="Escape")setSelected(null)}}><button autoFocus className="course-modal-close" onClick={()=>setSelected(null)} aria-label="Close"><X size={22}/></button><Flag course={selected}/><h2>{selected.name} is coming soon!</h2><p>Spanish and French are the playable seeded courses in this assignment. More languages can be added to the course database later.</p><button className="primary-button" onClick={()=>setSelected(null)}>Explore other courses</button></section></div>}
  </section>;
}

type Guide = {art:string; phrases:[string,string][]; explanation:string; table:[string,string][]; examples:[string,string][]};
const guides: Record<string, Guide> = {

  "Unit 4": {
    "art": "wave",
    "phrases": [
      [
        "ella es amable",
        "she is kind"
      ],
      [
        "él es serio",
        "he is serious"
      ],
      [
        "mi hermano es alto",
        "my brother is tall"
      ],
      [
        "el niño es bajo",
        "the boy is short"
      ]
    ],
    "table": [
      [
        "amable",
        "kind"
      ],
      [
        "serio",
        "serious"
      ],
      [
        "feliz",
        "happy"
      ],
      [
        "tranquilo",
        "calm"
      ],
      [
        "alto",
        "tall"
      ],
      [
        "bajo",
        "short"
      ],
      [
        "joven",
        "young"
      ],
      [
        "fuerte",
        "strong"
      ]
    ],
    "examples": [
      [
        "él es serio",
        "he is serious"
      ],
      [
        "el niño es bajo",
        "the boy is short"
      ]
    ],
    "explanation": "Adjectives such as alto change endings to agree with the person described."
  },
  "Unit 5": {
    "art": "explore",
    "phrases": [
      [
        "quiero una camisa",
        "I want a shirt"
      ],
      [
        "compro un vestido",
        "I buy a dress"
      ],
      [
        "el vestido es caro",
        "the dress is expensive"
      ],
      [
        "el libro es barato",
        "the book is cheap"
      ]
    ],
    "table": [
      [
        "camisa",
        "shirt"
      ],
      [
        "vestido",
        "dress"
      ],
      [
        "zapatos",
        "shoes"
      ],
      [
        "falda",
        "skirt"
      ],
      [
        "caro",
        "expensive"
      ],
      [
        "barato",
        "cheap"
      ],
      [
        "dinero",
        "money"
      ],
      [
        "precio",
        "price"
      ]
    ],
    "examples": [
      [
        "compro un vestido",
        "I buy a dress"
      ],
      [
        "el libro es barato",
        "the book is cheap"
      ]
    ],
    "explanation": "Use quiero followed by a noun to say what you want."
  },
  "Unit 6": {
    "art": "read",
    "phrases": [
      [
        "hablo español",
        "I speak Spanish"
      ],
      [
        "ella habla inglés",
        "she speaks English"
      ],
      [
        "leo un libro",
        "I read a book"
      ],
      [
        "escribo una carta",
        "I write a letter"
      ]
    ],
    "table": [
      [
        "español",
        "Spanish"
      ],
      [
        "inglés",
        "English"
      ],
      [
        "francés",
        "French"
      ],
      [
        "italiano",
        "Italian"
      ],
      [
        "leo",
        "I read"
      ],
      [
        "escribo",
        "I write"
      ],
      [
        "libro",
        "book"
      ],
      [
        "carta",
        "letter"
      ]
    ],
    "examples": [
      [
        "ella habla inglés",
        "she speaks English"
      ],
      [
        "escribo una carta",
        "I write a letter"
      ]
    ],
    "explanation": "Spanish writes language names in lowercase. Hablo means I speak and habla can mean she speaks."
  },
  "Unit 7": {
    "art": "listen",
    "phrases": [
      [
        "dónde está mi bolso",
        "where is my bag"
      ],
      [
        "dónde está mi teléfono",
        "where is my phone"
      ],
      [
        "la llave está en la mesa",
        "the key is on the table"
      ],
      [
        "el bolso está en la silla",
        "the bag is on the chair"
      ]
    ],
    "table": [
      [
        "bolso",
        "bag"
      ],
      [
        "teléfono",
        "phone"
      ],
      [
        "llave",
        "key"
      ],
      [
        "reloj",
        "watch"
      ],
      [
        "mesa",
        "table"
      ],
      [
        "silla",
        "chair"
      ],
      [
        "cama",
        "bed"
      ],
      [
        "puerta",
        "door"
      ]
    ],
    "examples": [
      [
        "dónde está mi teléfono",
        "where is my phone"
      ],
      [
        "el bolso está en la silla",
        "the bag is on the chair"
      ]
    ],
    "explanation": "Use dónde está to ask for the location of one object."
  },
  "Unit 8": {
    "art": "sport",
    "phrases": [
      [
        "ven a mi casa",
        "come to my house"
      ],
      [
        "ven a la fiesta",
        "come to the party"
      ],
      [
        "comemos hoy",
        "we eat today"
      ],
      [
        "bailamos mañana",
        "we dance tomorrow"
      ]
    ],
    "table": [
      [
        "casa",
        "house"
      ],
      [
        "fiesta",
        "party"
      ],
      [
        "amigo",
        "friend"
      ],
      [
        "cena",
        "dinner"
      ],
      [
        "hoy",
        "today"
      ],
      [
        "mañana",
        "tomorrow"
      ],
      [
        "tarde",
        "afternoon"
      ],
      [
        "noche",
        "night"
      ]
    ],
    "examples": [
      [
        "ven a la fiesta",
        "come to the party"
      ],
      [
        "bailamos mañana",
        "we dance tomorrow"
      ]
    ],
    "explanation": "Ven is an informal invitation to come. Use a before the destination."
  },
  "Unit 9": {
    "art": "cafe",
    "phrases": [
      [
        "pasa por favor",
        "come in please"
      ],
      [
        "bienvenida a casa",
        "welcome home"
      ],
      [
        "quieres café",
        "do you want coffee"
      ],
      [
        "quieres té",
        "do you want tea"
      ]
    ],
    "table": [
      [
        "pasa",
        "come in"
      ],
      [
        "bienvenida",
        "welcome"
      ],
      [
        "gracias",
        "thanks"
      ],
      [
        "hola",
        "hello"
      ],
      [
        "café",
        "coffee"
      ],
      [
        "té",
        "tea"
      ],
      [
        "leche",
        "milk"
      ],
      [
        "azúcar",
        "sugar"
      ]
    ],
    "examples": [
      [
        "bienvenida a casa",
        "welcome home"
      ],
      [
        "quieres té",
        "do you want tea"
      ]
    ],
    "explanation": "Use quieres with a drink to make a friendly offer."
  },
  "Unit 10": {
    "art": "rest",
    "phrases": [
      [
        "mi vecino es amable",
        "my male neighbor is kind"
      ],
      [
        "mi vecina es joven",
        "my female neighbor is young"
      ],
      [
        "vivo cerca del parque",
        "I live near the park"
      ],
      [
        "vivo cerca de la tienda",
        "I live near the shop"
      ]
    ],
    "table": [
      [
        "vecino",
        "male neighbor"
      ],
      [
        "vecina",
        "female neighbor"
      ],
      [
        "barrio",
        "neighborhood"
      ],
      [
        "calle",
        "street"
      ],
      [
        "parque",
        "park"
      ],
      [
        "tienda",
        "shop"
      ],
      [
        "escuela",
        "school"
      ],
      [
        "plaza",
        "square"
      ]
    ],
    "examples": [
      [
        "mi vecina es joven",
        "my female neighbor is young"
      ],
      [
        "vivo cerca de la tienda",
        "I live near the shop"
      ]
    ],
    "explanation": "Use cerca de for nearby places. De and el combine to form del."
  }
,

 "Unit 1":{art:"wave", phrases:[["¡Hola, amigo!","Hello, friend!"],["Muchas gracias.","Thank you very much."],["¡Bienvenido!","Welcome!"],["Soy una mujer.","I am a woman."],["Él es mi amigo.","He is my friend."],["Adiós.","Goodbye."]],explanation:"Use soy to talk about yourself and es to describe another person. Spanish articles often change to match the noun: un for masculine nouns and una for feminine nouns.",table:[["Yo soy","I am"],["Él / Ella es","He / She is"],["un amigo","a (male) friend"],["una mujer","a woman"]],examples:[["Soy un hombre.","I am a man."],["Ella es mi amiga.","She is my friend."]]},
 "Unit 2":{art:"cafe",phrases:[["Yo bebo agua.","I drink water."],["Yo como pan.","I eat bread."],["La leche.","The milk."],["Una manzana.","An apple."],["Ella es mi madre.","She is my mother."],["Él es mi padre.","He is my father."]],explanation:"Use mi before a singular noun to show that something belongs to you. In the present tense, many verbs use an -o ending when the subject is yo.",table:[["mi madre","my mother"],["mi hermano","my brother"],["yo bebo","I drink"],["yo como","I eat"]],examples:[["Yo como una manzana.","I eat an apple."],["Ella es mi hermana.","She is my sister."]]},
 "Unit 3":{art:"explore",phrases:[["Yo tengo un perro.","I have a dog."],["El gato es pequeño.","The cat is small."],["El pájaro.","The bird."],["Yo voy al hotel.","I go to the hotel."],["El tren es rápido.","The train is fast."],["La playa.","The beach."]],explanation:"Use tengo to say you have something, and voy to say where you are going. Al combines a (to) and el (the). Adjectives often follow the noun in Spanish.",table:[["yo tengo","I have"],["yo voy","I go"],["al hotel","to the hotel"],["el tren rápido","the fast train"]],examples:[["Tengo un caballo.","I have a horse."],["Voy a la playa.","I go to the beach."]]},
};

const frenchGuides: Record<string, Guide> = {
 "Unit 1":{art:"wave",phrases:[["Bonjour, mon ami.","Hello, my friend."],["Merci beaucoup.","Thank you very much."],["Au revoir.","Goodbye."],["Je suis une femme.","I am a woman."],["Il est mon ami.","He is my friend."],["Bienvenue !","Welcome!"]],explanation:"Use je suis for I am and il est / elle est for he is / she is. French nouns have gender: un is masculine, une is feminine.",table:[["Je suis","I am"],["Il est","He is"],["un homme","a man"],["une femme","a woman"]],examples:[["Je suis un homme.","I am a man."],["Elle est mon amie.","She is my friend."]]},
 "Unit 2":{art:"cafe",phrases:[["Je bois de l'eau.","I drink water."],["Je mange du pain.","I eat bread."],["Le lait.","The milk."],["Une pomme.","An apple."],["C'est ma mère.","This is my mother."],["C'est mon père.","This is my father."]],explanation:"Use mon and ma for my. Mon is used with masculine nouns and ma with most feminine nouns. Du and de l' can express an unspecified amount.",table:[["mon père","my father"],["ma mère","my mother"],["je bois","I drink"],["je mange","I eat"]],examples:[["Je mange une pomme.","I eat an apple."],["C'est ma sœur.","This is my sister."]]},
};
function Phrase({spanish,english,language="es"}: {spanish:string;english:string;language?:LanguageCode}) {
  return <button className="guide-phrase" onClick={()=>speakText(spanish,language==="fr"?"fr-FR":"es-ES")} aria-label={"Listen to "+spanish}><span className="guide-volume"><Volume2 size={24}/></span><span><strong lang={language}>{spanish}</strong><small>{english}</small></span></button>;
}

export function Guidebook({unit,onBack,language="es"}: {unit:Unit;onBack:()=>void;language?:LanguageCode}) {
  const library=language==="fr"?frenchGuides:guides;
  const guide=library[unit.title]||library["Unit 1"];
  useEffect(()=>()=>stopSpeech(),[]);
  return <section className="full-guidebook">
    <button className="course-back" onClick={onBack}><ArrowLeft size={19}/> Back to the trail</button>
    <header className="guide-cover"><GameArt name={guide.art}/><div><span className="course-kicker">YOUR {language==="fr"?"FRENCH":"SPANISH"} FIELD NOTES</span><h1>{unit.title} guidebook</h1><h2>{unit.description}</h2><p>Listen, practise and explore the language before your next lesson.</p></div></header>
    <h2 className="guide-section-title">Key phrases</h2>
    <div className="guide-phrases">{guide.phrases.map(([spanish,english])=><Phrase key={spanish} spanish={spanish} english={english} language={language}/>)}</div>
    <h2 className="guide-section-title">Grammar tip</h2>
    <div className="guide-tip"><div className="guide-tip-heading"><GameArt name="read"/><h3>Capy’s language tip</h3></div><p>{guide.explanation}</p><table><thead><tr><th>{language==="fr"?"French":"Spanish"}</th><th>English</th></tr></thead><tbody>{guide.table.map(([es,en])=><tr key={es}><td lang={language}>{es}</td><td>{en}</td></tr>)}</tbody></table><h3>Hear it in a sentence</h3>{guide.examples.map(([spanish,english])=><Phrase key={spanish} spanish={spanish} english={english} language={language}/>)}</div>
    <button className="primary-button guide-done" onClick={onBack}>Back to learning</button>
  </section>;
}
