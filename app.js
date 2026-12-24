/* EMERITO TRAINING — primera versión local, sin cuenta ni servicios externos. */
const DB_NAME = 'emerito-training-db';
const DB_VERSION = 2;
const STORAGE_KEY = 'emerito-training-state-v1';
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const todayISO = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const uid = () => (crypto?.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtDate = d => d ? new Date(`${d}T12:00:00`).toLocaleDateString('es-ES',{day:'2-digit',month:'short',year:'numeric'}) : '—';
const fmtShort = d => d ? new Date(`${d}T12:00:00`).toLocaleDateString('es-ES',{day:'2-digit',month:'short'}) : '';
const number = (v, fallback=0) => Number.isFinite(Number(v)) ? Number(v) : fallback;
const round = (v, n=1) => Number(number(v).toFixed(n));
const weekStart = (date=new Date()) => { const d=new Date(date); d.setHours(0,0,0,0); const day=(d.getDay()+6)%7; d.setDate(d.getDate()-day); return d; };
const inThisWeek = date => { if(!date) return false; const d=new Date(`${date}T12:00:00`); const s=weekStart(); const e=new Date(s); e.setDate(e.getDate()+7); return d>=s && d<e; };

const EXERCISES = [
  {name:'Press banca con barra',muscle:'Pecho',equipment:'Barra',type:'Fuerza',tips:'Pies firmes, escápulas estables y recorrido controlado.',errors:'Rebotar la barra, perder la posición de hombros o elevar los glúteos.'},
  {name:'Press inclinado con mancuernas',muscle:'Pecho',equipment:'Mancuernas',type:'Fuerza',tips:'Banco a 20–35°, baja con control y empuja sin chocar las mancuernas.',errors:'Abrir excesivamente los codos o usar impulso.'},
  {name:'Jalón al pecho',muscle:'Espalda',equipment:'Polea',type:'Fuerza',tips:'Lleva los codos hacia abajo y evita balancear el tronco.',errors:'Tirar detrás de la nuca o convertirlo en un remo.'},
  {name:'Remo sentado',muscle:'Espalda',equipment:'Polea',type:'Fuerza',tips:'Mantén el tronco estable y termina llevando los codos atrás.',errors:'Redondear la zona lumbar o tirar con impulso.'},
  {name:'Sentadilla',muscle:'Piernas',equipment:'Barra',type:'Fuerza',tips:'Apoya todo el pie y desciende hasta el rango que controles.',errors:'Perder estabilidad del pie o forzar profundidad con la espalda.'},
  {name:'Prensa de piernas',muscle:'Piernas',equipment:'Máquina',type:'Fuerza',tips:'Controla la bajada y no bloquees las rodillas con fuerza.',errors:'Despegar la pelvis o bajar más allá de tu movilidad.'},
  {name:'Peso muerto rumano',muscle:'Isquios y glúteos',equipment:'Barra/Mancuernas',type:'Fuerza',tips:'Cadera atrás, espalda neutra y carga cerca de las piernas.',errors:'Convertirlo en una sentadilla o redondear la espalda.'},
  {name:'Hip thrust',muscle:'Glúteos',equipment:'Barra/Máquina',type:'Fuerza',tips:'Termina con extensión de cadera, sin hiperextender la zona lumbar.',errors:'Arquear la espalda al final.'},
  {name:'Elevaciones laterales',muscle:'Hombros',equipment:'Mancuernas',type:'Aislamiento',tips:'Sube en un plano cómodo y controla la bajada.',errors:'Balancear el cuerpo o encoger los hombros.'},
  {name:'Face pull',muscle:'Deltoides posterior',equipment:'Polea',type:'Aislamiento',tips:'Tira hacia la cara con codos abiertos y control escapular.',errors:'Usar demasiada carga o arquear la espalda.'},
  {name:'Curl de bíceps',muscle:'Bíceps',equipment:'Mancuernas',type:'Aislamiento',tips:'Codos estables y recorrido controlado.',errors:'Balancear el tronco.'},
  {name:'Extensión de tríceps en polea',muscle:'Tríceps',equipment:'Polea',type:'Aislamiento',tips:'Mantén los codos cerca del cuerpo y extiende sin mover hombros.',errors:'Separar los codos o usar impulso.'},
  {name:'Plancha',muscle:'Core',equipment:'Peso corporal',type:'Core',tips:'Mantén línea recta y respiración fluida.',errors:'Hundir la zona lumbar o contener la respiración.'},
  {name:'Dominadas',muscle:'Espalda',equipment:'Barra',type:'Fuerza',tips:'Inicia desde una posición activa y controla la bajada.',errors:'Balanceo excesivo o acortar el recorrido sin criterio.'},
  {name:'Flexiones',muscle:'Pecho',equipment:'Peso corporal',type:'Fuerza',tips:'Cuerpo alineado, manos estables y recorrido controlado.',errors:'Dejar caer la cadera o abrir demasiado los codos.'},
  {name:'Carrera continua',muscle:'Cardio',equipment:'Cinta/Exterior',type:'Resistencia',tips:'Mantén un ritmo sostenible y aumenta el volumen gradualmente.',errors:'Aumentar volumen e intensidad al mismo tiempo.'},
  {name:'Intervalos de carrera',muscle:'Cardio',equipment:'Cinta/Exterior',type:'Resistencia',tips:'Alterna tramos controlados y recuperaciones suficientes.',errors:'Hacer todos los intervalos a máxima intensidad.'},
  {name:'Remo ergómetro',muscle:'Cardio',equipment:'Ergómetro',type:'Resistencia',tips:'Secuencia piernas, tronco y brazos; vuelta en orden inverso.',errors:'Tirar solo de brazos o redondear la espalda.'},
  {name:'Farmer carry',muscle:'Agarre y core',equipment:'Mancuernas',type:'Funcional',tips:'Camina erguido, pasos cortos y hombros estables.',errors:'Inclinarse hacia un lado o usar carga que impida caminar bien.'},
  {name:'Escalera / step-ups',muscle:'Piernas y cardio',equipment:'Banco/Step',type:'Funcional',tips:'Apoya el pie completo y controla la bajada.',errors:'Impulsarte excesivamente con la pierna de atrás.'}
];

// Biblioteca ampliada curada para entrenamiento general. Las demostraciones SVG son esquemáticas.
EXERCISES.push(
  {name:'Press militar con barra',muscle:'Hombros',equipment:'Barra',type:'Fuerza',tips:'Aprieta glúteos y abdomen; empuja la barra en una trayectoria estable sobre la cabeza.',errors:'Arquear la zona lumbar o dejar que la barra se aleje demasiado del cuerpo.'},
  {name:'Press de hombros en máquina',muscle:'Hombros',equipment:'Máquina',type:'Fuerza',tips:'Ajusta el asiento para que las empuñaduras queden a la altura de los hombros y controla la bajada.',errors:'Bloquear con violencia los codos o acortar el recorrido por exceso de carga.'},
  {name:'Aperturas en polea',muscle:'Pecho',equipment:'Polea',type:'Aislamiento',tips:'Mantén una ligera flexión de codos y junta los brazos sin perder el control escapular.',errors:'Convertir el gesto en un press o usar impulso del tronco.'},
  {name:'Pec deck',muscle:'Pecho',equipment:'Máquina',type:'Aislamiento',tips:'Ajusta el respaldo y junta los brazos con recorrido cómodo, sin forzar el hombro.',errors:'Estirar el hombro más allá de un rango tolerable o golpear las almohadillas.'},
  {name:'Remo con mancuerna',muscle:'Espalda',equipment:'Mancuernas',type:'Fuerza',tips:'Apoya la mano, estabiliza el tronco y lleva el codo hacia la cadera.',errors:'Rotar el torso para mover más peso o encoger el hombro.'},
  {name:'Remo con barra',muscle:'Espalda',equipment:'Barra',type:'Fuerza',tips:'Bisagra de cadera, abdomen firme y barra cerca del cuerpo.',errors:'Redondear la zona lumbar o usar un balanceo excesivo.'},
  {name:'Jalón con agarre neutro',muscle:'Espalda',equipment:'Polea',type:'Fuerza',tips:'Inicia bajando las escápulas y lleva los codos hacia los costados.',errors:'Tirar detrás de la nuca o reclinarse demasiado.'},
  {name:'Pullover en polea',muscle:'Espalda',equipment:'Polea',type:'Aislamiento',tips:'Mantén el codo casi fijo y mueve el hombro con control.',errors:'Flexionar demasiado el codo o hiperextender la espalda.'},
  {name:'Curl martillo',muscle:'Bíceps y braquial',equipment:'Mancuernas',type:'Aislamiento',tips:'Mantén las palmas enfrentadas y los codos cerca del tronco.',errors:'Balancear el cuerpo o adelantar los codos.'},
  {name:'Curl predicador',muscle:'Bíceps',equipment:'Banco predicador',type:'Aislamiento',tips:'Apoya bien el brazo y evita bloquear el codo al extender.',errors:'Despegar el brazo del apoyo o rebotar abajo.'},
  {name:'Extensión de tríceps sobre cabeza',muscle:'Tríceps',equipment:'Mancuerna/Polea',type:'Aislamiento',tips:'Mantén costillas controladas y flexiona el codo sin mover excesivamente el hombro.',errors:'Arquear la espalda o abrir los codos sin control.'},
  {name:'Fondos asistidos',muscle:'Pecho y tríceps',equipment:'Máquina',type:'Fuerza',tips:'Ajusta la asistencia y desciende solo hasta un rango cómodo para el hombro.',errors:'Descender demasiado o encoger los hombros.'},
  {name:'Sentadilla goblet',muscle:'Piernas',equipment:'Mancuerna/Kettlebell',type:'Fuerza',tips:'Sujeta la carga cerca del pecho y mantén el apoyo completo del pie.',errors:'Despegar talones o perder estabilidad del tronco.'},
  {name:'Sentadilla búlgara',muscle:'Piernas y glúteos',equipment:'Mancuernas/Banco',type:'Fuerza',tips:'Busca una zancada estable y baja en vertical manteniendo el control.',errors:'Usar una distancia que provoque pérdida de equilibrio o dolor.'},
  {name:'Extensión de cuádriceps',muscle:'Cuádriceps',equipment:'Máquina',type:'Aislamiento',tips:'Ajusta el rodillo por encima del tobillo y extiende sin impulso.',errors:'Golpear el final del recorrido o levantar la cadera.'},
  {name:'Curl femoral sentado',muscle:'Isquiosurales',equipment:'Máquina',type:'Aislamiento',tips:'Ajusta el respaldo y flexiona las rodillas de forma controlada.',errors:'Despegar la cadera o soltar la fase excéntrica.'},
  {name:'Elevación de gemelos de pie',muscle:'Gemelos',equipment:'Máquina',type:'Aislamiento',tips:'Utiliza un recorrido amplio y pausa brevemente arriba y abajo.',errors:'Rebotar o reducir el recorrido.'},
  {name:'Abducción de cadera',muscle:'Glúteos',equipment:'Máquina',type:'Aislamiento',tips:'Abre las piernas sin impulso y mantén la pelvis estable.',errors:'Balancear el tronco o usar un rango que moleste la cadera.'},
  {name:'Plancha lateral',muscle:'Core',equipment:'Peso corporal',type:'Core',tips:'Alinea hombro, cadera y tobillo; mantén respiración fluida.',errors:'Dejar caer la cadera o rotar el tronco.'},
  {name:'Dead bug',muscle:'Core',equipment:'Peso corporal',type:'Core',tips:'Mantén la zona lumbar estable mientras extiendes brazo y pierna contrarios.',errors:'Perder el control lumbar o acelerar el movimiento.'},
  {name:'Pallof press',muscle:'Core',equipment:'Polea/Banda',type:'Core',tips:'Resiste la rotación y extiende los brazos sin mover la pelvis.',errors:'Girar hacia la polea o inclinar el torso.'},
  {name:'Bicicleta estática',muscle:'Cardio',equipment:'Bicicleta',type:'Resistencia',tips:'Ajusta el sillín para que la rodilla conserve una ligera flexión abajo.',errors:'Resistencia excesiva que deteriore la cadencia o la postura.'},
  {name:'Cinta inclinada',muscle:'Cardio',equipment:'Cinta',type:'Resistencia',tips:'Aumenta inclinación y ritmo de forma gradual, sin colgarte de las barras.',errors:'Sujetar el peso del cuerpo en las barras o subir la intensidad demasiado.'},
  {name:'Ski erg',muscle:'Cardio y espalda',equipment:'SkiErg',type:'Resistencia',tips:'Coordina cadera, abdomen y brazos; mantén un ritmo sostenible.',errors:'Tirar únicamente con los brazos o redondear excesivamente la espalda.'},
  {name:'Burpee',muscle:'Cuerpo completo',equipment:'Peso corporal',type:'Funcional',tips:'Adapta el salto y la flexión a tu nivel; mantén una recepción estable.',errors:'Acelerar hasta perder control o forzar muñecas y zona lumbar.'},
  {name:'Paseo del granjero',muscle:'Agarre y core',equipment:'Mancuernas',type:'Funcional',tips:'Camina erguido con pasos cortos, agarre firme y abdomen activo.',errors:'Inclinarse a un lado o elegir cargas que alteren la marcha.'}
);
let exerciseQuery = '';
let exerciseVisibleLimit = 36;
let exerciseVideoObserver = null;
let exerciseMuscleFilter = 'Todos';
let exerciseEquipmentFilter = 'Todos';
let exerciseDifficultyFilter = 'Todos';
let exerciseOnlyFavorites = false;
let exerciseSortMode = 'az';
let selectedExerciseName = EXERCISES[0].name;
let remoteExerciseCatalog = [];
let remoteExerciseLoading = false;
const EXERCISE_CATEGORIES = ['Todos','Pecho','Espalda','Hombros','Bíceps','Tríceps','Piernas','Glúteos','Core','Cardio','Funcional'];

const defaultRoutines = [
  {id:'upper-a',name:'Tren superior A',category:'Fuerza · Superior',description:'Sesión de torso equilibrada. Mantén 1–3 repeticiones en recámara en la mayoría de series.',exercises:[
    {name:'Press banca con barra',muscle:'Pecho',sets:3,reps:8,rest:120},{name:'Remo sentado',muscle:'Espalda',sets:3,reps:10,rest:90},{name:'Press inclinado con mancuernas',muscle:'Pecho',sets:3,reps:10,rest:90},{name:'Jalón al pecho',muscle:'Espalda',sets:3,reps:10,rest:90},{name:'Elevaciones laterales',muscle:'Hombros',sets:2,reps:15,rest:60},{name:'Extensión de tríceps en polea',muscle:'Tríceps',sets:2,reps:12,rest:60},{name:'Curl de bíceps',muscle:'Bíceps',sets:2,reps:12,rest:60}]},
  {id:'lower-a',name:'Tren inferior A',category:'Fuerza · Inferior',description:'Pierna con énfasis en patrón de sentadilla y cadena posterior.',exercises:[
    {name:'Sentadilla',muscle:'Piernas',sets:3,reps:8,rest:150},{name:'Peso muerto rumano',muscle:'Isquios y glúteos',sets:3,reps:10,rest:120},{name:'Prensa de piernas',muscle:'Piernas',sets:3,reps:12,rest:90},{name:'Hip thrust',muscle:'Glúteos',sets:2,reps:12,rest:90},{name:'Plancha',muscle:'Core',sets:3,reps:30,rest:45}]},
  {id:'upper-b',name:'Tren superior B',category:'Fuerza · Superior',description:'Segundo estímulo de torso con variantes y trabajo accesorio.',exercises:[
    {name:'Dominadas',muscle:'Espalda',sets:3,reps:6,rest:120},{name:'Press inclinado con mancuernas',muscle:'Pecho',sets:3,reps:10,rest:90},{name:'Remo sentado',muscle:'Espalda',sets:3,reps:10,rest:90},{name:'Face pull',muscle:'Deltoides posterior',sets:2,reps:15,rest:60},{name:'Elevaciones laterales',muscle:'Hombros',sets:2,reps:15,rest:60},{name:'Curl de bíceps',muscle:'Bíceps',sets:2,reps:12,rest:60},{name:'Extensión de tríceps en polea',muscle:'Tríceps',sets:2,reps:12,rest:60}]},
  {id:'lower-b',name:'Tren inferior B + cardio',category:'Fuerza · Inferior',description:'Trabajo de pierna y un bloque cardiovascular ajustable.',exercises:[
    {name:'Prensa de piernas',muscle:'Piernas',sets:3,reps:10,rest:120},{name:'Peso muerto rumano',muscle:'Isquios y glúteos',sets:3,reps:10,rest:120},{name:'Hip thrust',muscle:'Glúteos',sets:3,reps:10,rest:90},{name:'Plancha',muscle:'Core',sets:3,reps:35,rest:45},{name:'Carrera continua',muscle:'Cardio',sets:1,reps:15,rest:0,unit:'min'}]}
];

const DEFAULT = {
  version:1,
  profile:{name:'Emerito',age:21,height:178,currentWeight:91,goal:'Perder grasa manteniendo masa muscular y mejorar la condición física.',daysPerWeek:4,workSchedule:'Entre semana: 21:00–22:30. Fines de semana: tarde, horario flexible.',notes:'Trabajo cinco días por semana. Ajustar volumen e intensidad a la recuperación.'},
  routines:defaultRoutines,
  workouts:[],
  weightLogs:[],
  measurements:[],
  photos:[],
  recoveryLogs:[],
  nutrition:{targets:{calories:0,protein:165,carbs:0,fats:0,water:2500},entries:[]},
  testDefinitions:[{id:'run-1k',name:'Carrera 1 km',unit:'min:s',goal:'',category:'Resistencia'},{id:'pullups',name:'Dominadas',unit:'repeticiones',goal:'',category:'Fuerza'},{id:'pushups',name:'Flexiones',unit:'repeticiones',goal:'',category:'Fuerza'},{id:'jump',name:'Salto horizontal',unit:'cm',goal:'',category:'Potencia'}],
  testLogs:[],
  activeSession:null,
  favorites:[],
  customExercises:[],
  preferences:{units:'kg',coachAccessToken:''}
};
let state;
window.EMERITO_GET_STATE=()=>state;
window.EMERITO_REPLACE_STATE=async incoming=>{state=mergeDefaults(incoming);await persist();render();};
let currentPage='inicio';
let timerInterval=null;
let sessionClock=null;
let timerRemaining=0;
let toastTimeout=null;
let coachTyping=false;

function openDB(){return new Promise((resolve,reject)=>{if(!('indexedDB' in window)){resolve(null);return;}const req=indexedDB.open(DB_NAME,DB_VERSION);req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains('app'))db.createObjectStore('app');if(!db.objectStoreNames.contains('backups'))db.createObjectStore('backups');};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
let dbPromise=openDB().catch(()=>null);
async function loadState(){try{const db=await dbPromise;if(db){const value=await new Promise((resolve,reject)=>{const tx=db.transaction('app','readonly');const rq=tx.objectStore('app').get('main');rq.onsuccess=()=>resolve(rq.result);rq.onerror=()=>reject(rq.error);});if(value)return mergeDefaults(value);}}catch(e){console.warn('IndexedDB load fallback',e);}try{const raw=localStorage.getItem(STORAGE_KEY);if(raw)return mergeDefaults(JSON.parse(raw));}catch(e){console.warn(e);}return structuredClone(DEFAULT);}
async function persist(){try{const db=await dbPromise;if(db){await new Promise((resolve,reject)=>{const tx=db.transaction('app','readwrite');tx.objectStore('app').put(state,'main');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});}else localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}catch(e){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}catch(err){console.error(err);toast('No se pudo guardar: almacenamiento lleno.');}}try{window.EMERITO_CLOUD?.scheduleSync();}catch(e){console.warn(e);}}

async function backupLocalState(){
  if(!state) throw new Error('No hay datos locales que respaldar.');
  const snapshot=JSON.parse(JSON.stringify(state));
  const db=await dbPromise;
  if(!db){localStorage.setItem('emerito-local-backup-v1',JSON.stringify({createdAt:new Date().toISOString(),state:snapshot}));return true;}
  if(!db.objectStoreNames.contains('backups')) throw new Error('El almacén de copias no está disponible. Recarga la aplicación e inténtalo de nuevo.');
  await new Promise((resolve,reject)=>{
    const tx=db.transaction('backups','readwrite');
    const store=tx.objectStore('backups');
    const key='backup-'+Date.now();
    store.put({createdAt:new Date().toISOString(),state:snapshot},key);
    const keysReq=store.getAllKeys();
    keysReq.onsuccess=()=>{
      const keys=keysReq.result.sort().reverse();
      keys.slice(5).forEach(oldKey=>store.delete(oldKey));
    };
    keysReq.onerror=()=>reject(keysReq.error);
    tx.oncomplete=resolve;
    tx.onerror=()=>reject(tx.error);
    tx.onabort=()=>reject(tx.error||new Error('No se pudo crear la copia local.'));
  });
  return true;
}
async function restoreLatestLocalBackup(){
  let backup=null;
  const db=await dbPromise;
  if(db&&db.objectStoreNames.contains('backups')){
    backup=await new Promise((resolve,reject)=>{
      const tx=db.transaction('backups','readonly');
      const store=tx.objectStore('backups');
      const keysReq=store.getAllKeys();
      keysReq.onsuccess=()=>{
        const key=keysReq.result.sort().reverse()[0];
        if(!key){resolve(null);return;}
        const valueReq=store.get(key);
        valueReq.onsuccess=()=>resolve(valueReq.result||null);
        valueReq.onerror=()=>reject(valueReq.error);
      };
      keysReq.onerror=()=>reject(keysReq.error);
    });
  }else{
    try{backup=JSON.parse(localStorage.getItem('emerito-local-backup-v1')||'null');}catch{}
  }
  if(!backup?.state) throw new Error('No hay ninguna copia local anterior disponible.');
  state=mergeDefaults(backup.state);
  // Restoring an older snapshot must not silently upload it over a newer cloud copy.
  localStorage.removeItem('emerito-cloud-auto-sync-v1');
  await persist();
  render();
  toast('Copia local restaurada. Sincronización automática pausada: revisa los datos antes de volver a subirlos.');
  return {createdAt:backup.createdAt};
}
window.EMERITO_BACKUP_STATE=backupLocalState;
window.EMERITO_RESTORE_BACKUP=restoreLatestLocalBackup;

async function update(mutator){mutator(state);await persist();render();}
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>el.classList.remove('show'),2500);}
function pageTitle(page){return ({inicio:'Resumen',entrenar:'Entrenamiento',ejercicios:'Biblioteca de ejercicios',rutinas:'Mis rutinas',progreso:'Progreso físico',bombero:'Preparación física',recuperacion:'Recuperación',nutricion:'Nutrición',asistente:'Coach Emerito',ajustes:'Ajustes y datos'})[page]||'Resumen';}
function go(page){currentPage=page;if(location.hash!==`#${page}`)history.pushState(null,'',`#${page}`);$('#sidebar').classList.remove('open');render();window.scrollTo(0,0);}
function pageHeading(kicker,title,desc,actions=''){return `<div class="page-heading"><div><div class="eyebrow">${kicker}</div><h1>${title}</h1><p>${desc}</p></div><div class="heading-actions">${actions}</div></div>`;}
function empty(title,desc,button=''){return `<div class="empty-state"><div class="empty-symbol">＋</div><strong>${title}</strong><p>${desc}</p>${button}</div>`;}
function cardHeader(title,sub='',right=''){return `<div class="card-header"><div><h2 class="card-title">${title}</h2>${sub?`<p class="card-subtitle">${sub}</p>`:''}</div>${right}</div>`;}
function stat(label,value,note,icon='•',positive=false){return `<div class="stat-card"><div class="stat-top"><span>${label}</span><span class="stat-icon">${icon}</span></div><div class="stat-value">${value}</div><div class="stat-note ${positive?'positive':''}">${note}</div></div>`;}
function chartSVG(items,{key='value',unit='',color='red'}={}){if(items.length<2)return `<div class="empty-chart">Registra al menos dos mediciones para visualizar tu tendencia.</div>`;const values=items.map(x=>number(x[key]));const min=Math.min(...values),max=Math.max(...values),pad=Math.max((max-min)*.22,1);const lo=min-pad,hi=max+pad;const w=640,h=210,left=35,right=14,top=16,bottom=28;const pts=values.map((v,i)=>({x:left+i*(w-left-right)/(values.length-1),y:top+(hi-v)/(hi-lo)*(h-top-bottom),v}));const line=pts.map((p,i)=>`${i?'L':'M'} ${p.x} ${p.y}`).join(' ');const area=`${line} L ${pts.at(-1).x} ${h-bottom} L ${pts[0].x} ${h-bottom} Z`;const ticks=[0,1,2,3].map(i=>{const y=top+i*(h-top-bottom)/3;const v=hi-i*(hi-lo)/3;return `<line x1="${left}" x2="${w-right}" y1="${y}" y2="${y}" class="chart-grid"/><text x="${left-7}" y="${y+4}" text-anchor="end" class="chart-label">${round(v,1)}${unit}</text>`}).join('');const dots=pts.map(p=>`<circle class="chart-dot" cx="${p.x}" cy="${p.y}" r="4"><title>${p.v}${unit}</title></circle>`).join('');const labels=items.map((x,i)=>i===0||i===items.length-1||i%Math.ceil(items.length/4)===0?`<text class="chart-label" x="${pts[i].x}" y="${h-7}" text-anchor="middle">${fmtShort(x.date)}</text>`:'').join('');return `<div class="chart-wrap"><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Gráfico de evolución">${ticks}<defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ff7600" stop-opacity=".32"/><stop offset="1" stop-color="#ff7600" stop-opacity="0"/></linearGradient></defs><path class="chart-area" d="${area}"/><path class="chart-line" d="${line}"/>${dots}${labels}</svg></div>`;}
function getLatestWeight(){const logs=[...state.weightLogs].sort((a,b)=>a.date.localeCompare(b.date));return logs.at(-1)?.weight ?? state.profile.currentWeight;}
function sessionsThisWeek(){return state.workouts.filter(w=>inThisWeek(w.date)).length;}
function fmtDuration(sec){const s=Math.max(0,Math.floor(sec));return `${Math.floor(s/60)} min ${s%60} s`;}
function calculateWorkoutStats(w){let sets=0,volume=0;for(const ex of w.exercises||[])for(const s of ex.sets||[])if(s.done){sets++;volume+=number(s.weight)*number(s.reps);}return {sets,volume};}
function lastWorkoutForRoutine(id){return state.workouts.filter(w=>w.routineId===id).sort((a,b)=>b.startedAt.localeCompare(a.startedAt))[0];}
function suggestedWeight(exName){for(const w of [...state.workouts].reverse()){const ex=w.exercises?.find(e=>e.name===exName);if(ex){const s=[...(ex.sets||[])].filter(x=>x.done).at(-1);if(s)return s.weight;}}return '';}

function render(){
  $('#pageTitle').textContent=pageTitle(currentPage);$('#sideName').textContent=state.profile.name||'Emerito';$('#todayLabel').textContent=new Date().toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'});
  $$('.nav-item[data-page], .mobile-bottom-nav [data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===currentPage));
  const content=$('#pageContent');
  content.innerHTML=({inicio:renderHome,entrenar:renderTrain,ejercicios:renderExerciseLibrary,rutinas:renderRoutines,progreso:renderProgress,bombero:renderFire,recuperacion:renderRecovery,nutricion:renderNutrition,asistente:renderAssistant,ajustes:renderSettings})[currentPage]();
  observeExerciseVideos(content);
  clearInterval(sessionClock);
  if(currentPage==='entrenar' && state.activeSession){sessionClock=setInterval(()=>{const el=$('#sessionElapsed');if(el){const seconds=Math.max(0,Math.floor((Date.now()-state.activeSession.startedAtMs)/1000));el.textContent=fmtDuration(seconds);}},1000);}
}
function renderHome(){
  const latest=getLatestWeight(),week=sessionsThisWeek(),target=number(state.profile.daysPerWeek,4),pct=Math.min(100,Math.round(week/target*100));
  const logs=[...state.weightLogs].sort((a,b)=>a.date.localeCompare(b.date)).slice(-8);
  const next=state.routines[0];const recent=[...state.workouts].sort((a,b)=>b.startedAt.localeCompare(a.startedAt)).slice(0,4);
  const recovery=state.recoveryLogs.at(-1);const readiness=recovery?`Sueño ${recovery.sleep} h · fatiga ${recovery.fatigue}/10`:'Aún no hay registro de recuperación';
  return `${pageHeading('TU ESPACIO DE RENDIMIENTO',`Hola, ${esc(state.profile.name||'Emerito')}`,`Tu objetivo: ${esc(state.profile.goal)}<br>Hoy es ${new Date().toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'})}.` ,`<button class="btn btn-primary" data-action="start-choose">＋ Iniciar entrenamiento</button>`)}
  <div class="grid stats-grid">${stat('Peso actual',`${round(latest,1)} kg`,state.weightLogs.length?`Último registro · ${fmtDate([...state.weightLogs].sort((a,b)=>a.date.localeCompare(b.date)).at(-1).date)}`:'Peso de referencia del perfil','↘')}${stat('Sesiones esta semana',`${week}/${target}`,`${pct}% del objetivo semanal`,'◉',week>=target)}${stat('Calorías registradas hoy',`${state.nutrition.entries.filter(x=>x.date===todayISO()).reduce((a,x)=>a+number(x.calories),0)} kcal`,'Suma de alimentos anotados hoy','◒')}${stat('Recuperación',recovery?`${recovery.sleep} h`:'—',recovery?`Fatiga ${recovery.fatigue}/10 · ${recovery.quality}/5`:'Registra cómo te encuentras','◌') }</div>
  <div class="grid dashboard-grid">
    <section class="card">${cardHeader('Evolución del peso','Tus mediciones registradas',`<button class="btn btn-small btn-ghost" data-page="progreso">Ver progreso ↗</button>`)}${chartSVG(logs,{key:'weight',unit:' kg'})}<div class="divider"></div><div class="list-row"><div class="list-main"><span class="list-icon">◎</span><div><strong>Objetivo semanal</strong><small>${week} de ${target} sesiones registradas</small></div></div><strong>${pct}%</strong></div><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div></section>
    <section class="card">${cardHeader('Accesos rápidos','Registra lo importante sin perder tiempo')}<div class="quick-actions"><button class="quick-action" data-page="progreso"><span class="qa-icon">↘</span><span><strong>Registrar peso</strong><small>Control corporal</small></span></button><button class="quick-action" data-page="recuperacion"><span class="qa-icon">◌</span><span><strong>Recuperación</strong><small>Sueño y fatiga</small></span></button><button class="quick-action" data-page="nutricion"><span class="qa-icon">◒</span><span><strong>Comida</strong><small>Macros e hidratación</small></span></button><button class="quick-action" data-page="bombero"><span class="qa-icon">⌁</span><span><strong>Pruebas físicas</strong><small>Marcas y objetivos</small></span></button></div><div class="divider"></div>${cardHeader('Siguiente paso','Una recomendación para hoy')}<div class="next-workout"><div class="workout-day">${week+1}</div><div><strong>${esc(next?.name||'Crea tu primera rutina')}</strong><small>${esc(state.profile.workSchedule)}</small></div></div></section>
    <section class="card">${cardHeader('Últimas sesiones','Tu actividad reciente',`<button class="btn btn-small btn-ghost" data-page="entrenar">Ver todas</button>`)}${recent.length?`<div class="list">${recent.map(w=>{const st=calculateWorkoutStats(w);return `<div class="list-row"><div class="list-main"><span class="list-icon">◉</span><div><strong>${esc(w.name)}</strong><small>${fmtDate(w.date)} · ${w.duration?fmtDuration(w.duration):'Duración no registrada'}</small></div></div><div class="list-value">${st.sets} series</div></div>`}).join('')}</div>`:empty('Todavía no hay sesiones guardadas','Empieza una sesión y registra las series para crear tu historial.')} </section>
    <section class="card">${cardHeader('Tu enfoque','Objetivo y disponibilidad')}<div class="list"><div class="list-row"><div class="list-main"><span class="list-icon">◎</span><div><strong>Objetivo principal</strong><small>${esc(state.profile.goal)}</small></div></div></div><div class="list-row"><div class="list-main"><span class="list-icon">◷</span><div><strong>Horario disponible</strong><small>${esc(state.profile.workSchedule)}</small></div></div></div><div class="list-row"><div class="list-main"><span class="list-icon">↗</span><div><strong>Último estado de recuperación</strong><small>${esc(readiness)}</small></div></div></div></div><div class="divider"></div><button class="btn btn-ghost" data-page="asistente">Consultar recomendaciones →</button></section>
  </div>`;
}

function renderTrain(){
  if(state.activeSession)return renderActiveSession();
  const routines=state.routines;
  return `${pageHeading('REGISTRO EN DIRECTO','Entrenamiento','Elige una rutina para iniciar. Los pesos, repeticiones y series quedan guardados en tu historial.',`<button class="btn btn-primary" data-action="start-free">＋ Sesión libre</button>`)}
  ${routines.length?`<div class="grid section-grid">${routines.map(r=>{const last=lastWorkoutForRoutine(r.id);return `<article class="routine-card"><div class="routine-card-top"><div><h3>${esc(r.name)}</h3><p>${esc(r.description||'Rutina personalizada')}</p></div><span class="pill red">${r.exercises.length} ejercicios</span></div><div class="routine-meta"><span class="pill">${esc(r.category||'Personalizada')}</span><span class="pill">${r.exercises.reduce((a,e)=>a+number(e.sets),0)} series previstas</span></div><div class="muted" style="font-size:10px">${last?`Última vez: ${fmtDate(last.date)}`:'Aún no entrenada'}</div><div class="routine-footer"><button class="btn btn-primary" data-action="start-routine" data-id="${esc(r.id)}">Iniciar sesión</button><button class="btn btn-ghost" data-action="routine-detail" data-id="${esc(r.id)}">Ver</button></div></article>`}).join('')}</div>`:empty('No tienes rutinas','Crea una rutina antes de iniciar una sesión.',`<button class="btn btn-primary" data-page="rutinas">Crear rutina</button>`)}
  <div class="spacer"></div><section class="card">${cardHeader('Biblioteca de ejercicios','Consulta músculos, indicaciones y errores frecuentes',`<button class="btn btn-small" data-action="open-library">Abrir biblioteca</button>`)}<p class="muted" style="font-size:11px;margin:0">La biblioteca incluye ejercicios de fuerza, core, resistencia y trabajo funcional. Puedes añadir ejercicios a tus rutinas.</p></section>`;
}
function renderActiveSession(){
  const s=state.activeSession;const done=s.exercises.reduce((a,e)=>a+e.sets.filter(x=>x.done).length,0);const total=s.exercises.reduce((a,e)=>a+e.sets.length,0);const elapsed=Math.max(0,Math.floor((Date.now()-s.startedAtMs)/1000));
  return `${pageHeading('SESIÓN EN CURSO',esc(s.name),`Iniciada ${new Date(s.startedAtMs).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})} · <span id="sessionElapsed">${fmtDuration(elapsed)}</span> · Los registros se guardan automáticamente.`,`<button class="btn btn-danger" data-action="finish-session">Finalizar sesión</button>`)}
  <div class="metric-grid" style="margin-bottom:16px"><div class="metric-box"><small>Series completadas</small><strong>${done}/${total}</strong></div><div class="metric-box"><small>Ejercicios</small><strong>${s.exercises.length}</strong></div><div class="metric-box"><small>Duración</small><strong>${Math.floor(elapsed/60)} min</strong></div></div>
  <div class="progress-track" style="margin-bottom:17px"><div class="progress-fill" style="width:${total?done/total*100:0}%"></div></div>
  <div class="active-workout"><div>${s.exercises.map((ex,ei)=>`<article class="exercise-work-card"><div class="exercise-work-head"><div><h3>${ei+1}. ${esc(ex.name)}</h3><p>${esc(ex.muscle)} · ${ex.targetSets} series · ${ex.targetReps} reps objetivo · Descanso ${ex.rest||0}s</p>${suggestedWeight(ex.name)!==''?`<p class="red-text">Última carga registrada: ${suggestedWeight(ex.name)} kg</p>`:''}</div><span class="pill ${ex.sets.every(x=>x.done)?'green':'red'}">${ex.sets.filter(x=>x.done).length}/${ex.sets.length}</span></div>
  ${ex.sets.map((set,si)=>`<div class="set-row ${set.done?'done':''}"><span class="set-number">${si+1}</span><input aria-label="Peso en kg" type="number" inputmode="decimal" min="0" step="0.5" placeholder="kg" value="${set.weight??''}" data-set-field="weight" data-e="${ei}" data-s="${si}"><input aria-label="Repeticiones" type="number" inputmode="numeric" min="0" step="1" placeholder="reps" value="${set.reps??''}" data-set-field="reps" data-e="${ei}" data-s="${si}"><button data-action="log-set" data-e="${ei}" data-s="${si}">${set.done?'✓ Hecha':'Guardar serie'}</button></div>`).join('')}
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn btn-small btn-ghost" data-action="add-set" data-e="${ei}">＋ Añadir serie</button><button class="btn btn-small btn-ghost" data-action="start-timer" data-seconds="${ex.rest||90}">Descanso ${ex.rest||90}s</button><button class="btn btn-small btn-ghost" data-action="remove-exercise" data-e="${ei}">Quitar ejercicio</button></div></article>`).join('')}<button class="btn btn-ghost" data-action="add-session-exercise">＋ Añadir ejercicio</button></div>
  <aside class="card session-side">${cardHeader('Temporizador','Descanso entre series')}<div class="timer-display" id="timerDisplay">${timerRemaining?`${String(Math.floor(timerRemaining/60)).padStart(2,'0')}:${String(timerRemaining%60).padStart(2,'0')}`:'01:30'}</div><div class="timer-controls"><button class="btn btn-primary" data-action="start-timer" data-seconds="90">Iniciar</button><button class="btn btn-ghost" data-action="stop-timer">Parar</button></div><div class="divider"></div>${cardHeader('Consejo de la sesión')}<p class="muted" style="font-size:11px;line-height:1.6">Prioriza repeticiones controladas y técnica consistente. Si la técnica se deteriora o aparece dolor agudo, detén la serie y revisa el ejercicio.</p><div class="notice info">Los datos quedan guardados en este dispositivo mientras entrenas. Puedes volver a esta sesión si cierras la pestaña.</div></aside></div>`;
}

function renderRoutines(){return `${pageHeading('PLANIFICACIÓN','Mis rutinas','Organiza tus días de entrenamiento, ajusta series y repeticiones y crea sesiones que encajen en tu semana.',`<button class="btn btn-primary" data-action="new-routine">＋ Crear rutina</button>`)}
<div class="grid section-grid">${state.routines.map(r=>`<article class="routine-card"><div class="routine-card-top"><div><h3>${esc(r.name)}</h3><p>${esc(r.description||'Sin descripción')}</p></div><span class="pill red">${r.exercises.length} ejercicios</span></div><div class="routine-meta"><span class="pill">${esc(r.category||'Personalizada')}</span><span class="pill">${r.exercises.reduce((a,e)=>a+number(e.sets),0)} series</span></div><div>${r.exercises.slice(0,4).map(e=>`<div class="exercise-line"><div><strong>${esc(e.name)}</strong><small>${esc(e.muscle||'General')}</small></div><span class="muted">${e.sets} × ${e.reps}</span></div>`).join('')}${r.exercises.length>4?`<p class="muted" style="font-size:10px">+ ${r.exercises.length-4} ejercicios más</p>`:''}</div><div class="routine-footer"><button class="btn btn-primary" data-action="start-routine" data-id="${esc(r.id)}">Entrenar</button><button class="btn btn-ghost" data-action="routine-detail" data-id="${esc(r.id)}">Ver</button><button class="btn btn-ghost" data-action="edit-routine" data-id="${esc(r.id)}">Editar</button></div></article>`).join('')}</div>`;}

function renderProgress(){const logs=[...state.weightLogs].sort((a,b)=>a.date.localeCompare(b.date));const latest=logs.at(-1);const first=logs[0];const delta=first&&latest?round(latest.weight-first.weight,1):null;const m=state.measurements.at(-1);return `${pageHeading('EVOLUCIÓN','Progreso físico','Registra peso, medidas y fotografías para observar tendencias. El peso aislado no determina tu progreso.',`<button class="btn btn-primary" data-action="add-weight">＋ Registrar peso</button>`)}
<div class="grid stats-grid">${stat('Peso más reciente',latest?`${round(latest.weight,1)} kg`:`${round(state.profile.currentWeight,1)} kg`,latest?fmtDate(latest.date):'Peso de referencia del perfil','↘')}${stat('Cambio desde el primer registro',delta===null?'—':`${delta>0?'+':''}${delta} kg`,logs.length>1?'Según tus registros':'Necesitas al menos dos mediciones','↗',delta!==null&&delta<0)}${stat('Mediciones de peso',logs.length,'Registros guardados','▤')}${stat('Última cintura',m?.waist?`${m.waist} cm`:'—',m?fmtDate(m.date):'Sin medición','◎')}</div>
<div class="grid dashboard-grid"><section class="card">${cardHeader('Peso corporal','Evolución de tus registros')} ${chartSVG(logs,{key:'weight',unit:' kg'})}<div class="divider"></div>${logs.length?`<div class="table-wrap"><table class="data-table"><thead><tr><th>Fecha</th><th>Peso</th><th>Nota</th><th></th></tr></thead><tbody>${[...logs].reverse().map(x=>`<tr><td>${fmtDate(x.date)}</td><td>${x.weight} kg</td><td>${esc(x.note||'—')}</td><td><button class="btn btn-small btn-danger" data-action="delete-weight" data-id="${esc(x.id)}">Eliminar</button></td></tr>`).join('')}</tbody></table></div>`:empty('Sin mediciones','Añade peso de forma consistente, en condiciones parecidas, para ver la tendencia.')}</section>
<section class="card">${cardHeader('Medidas corporales','Registra medidas en centímetros',`<button class="btn btn-small" data-action="add-measurement">＋ Añadir</button>`)}${m?`<div class="metric-grid">${['waist','chest','arm','thigh','bodyFat'].map((k,i)=>`<div class="metric-box"><small>${['Cintura','Pecho','Brazo','Muslo','Grasa corporal'][i]}</small><strong>${m[k]?`${m[k]} ${k==='bodyFat'?'%':'cm'}`:'—'}</strong></div>`).join('')}</div><p class="muted" style="font-size:10px;margin-top:13px">Último registro: ${fmtDate(m.date)}</p>`:empty('Sin medidas','Puedes registrar cintura, pecho, brazo y muslo para complementar el peso.')}<div class="divider"></div>${cardHeader('Fotografías de progreso','Privadas: se guardan en este dispositivo')}<label class="btn btn-ghost" for="photoInput">＋ Añadir fotografía</label><input id="photoInput" class="sr-only" type="file" accept="image/*"><div class="photo-grid" style="margin-top:12px">${state.photos.length?state.photos.slice(-6).reverse().map(p=>`<div class="photo-tile"><img src="${p.data}" alt="Progreso ${fmtDate(p.date)}"><span>${fmtDate(p.date)}</span></div>`).join(''):`<div class="photo-tile">Aún no hay fotos</div>`}</div></section></div>`;}

function renderFire(){const latestById=id=>state.testLogs.filter(x=>x.testId===id).sort((a,b)=>b.date.localeCompare(a.date))[0];return `${pageHeading('CAPACIDAD FÍSICA','Preparación física','Registra marcas y objetivos para las pruebas que te interesen. Introduce los requisitos oficiales de tu convocatoria: no se presuponen baremos.',`<button class="btn btn-primary" data-action="add-test">＋ Registrar marca</button>`)}
<div class="notice info" style="margin-bottom:16px">Las pruebas de bombero varían según la convocatoria. Esta sección es un registro adaptable; añade tus ejercicios, unidades y objetivos reales cuando tengas las bases.</div>
<div class="grid section-grid"><section class="card">${cardHeader('Tus pruebas','Últimas marcas registradas',`<button class="btn btn-small" data-action="manage-tests">Editar pruebas</button>`)}${state.testDefinitions.map(t=>{const l=latestById(t.id);return `<div class="list-row"><div class="list-main"><span class="list-icon">⌁</span><div><strong>${esc(t.name)}</strong><small>${esc(t.category)} · Objetivo: ${esc(t.goal||'No definido')}</small></div></div><div class="list-value">${l?`${esc(l.value)} ${esc(t.unit)}`:'—'}</div></div>`}).join('')}</section>
<section class="card">${cardHeader('Historial de marcas','Registros ordenados por fecha')}${state.testLogs.length?`<div class="table-wrap"><table class="data-table"><thead><tr><th>Fecha</th><th>Prueba</th><th>Marca</th><th>Notas</th></tr></thead><tbody>${[...state.testLogs].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,12).map(l=>{const t=state.testDefinitions.find(x=>x.id===l.testId);return `<tr><td>${fmtDate(l.date)}</td><td>${esc(t?.name||'Prueba eliminada')}</td><td>${esc(l.value)} ${esc(t?.unit||'')}</td><td>${esc(l.note||'—')}</td></tr>`}).join('')}</tbody></table></div>`:empty('Aún no hay marcas','Registra una carrera, dominadas, flexiones, saltos u otra prueba que utilices.')}</section></div>`;}

function renderRecovery(){const latest=state.recoveryLogs.at(-1);return `${pageHeading('DESCANSO Y CARGA','Recuperación','Registra sueño, fatiga y molestias para ajustar el entrenamiento con prudencia.',`<button class="btn btn-primary" data-action="add-recovery">＋ Registrar recuperación</button>`)}
<div class="grid stats-grid">${stat('Horas de sueño',latest?`${latest.sleep} h`:'—',latest?fmtDate(latest.date):'Sin registro','◌')}${stat('Calidad del sueño',latest?`${latest.quality}/5`:'—','Escala personal','☆')}${stat('Fatiga percibida',latest?`${latest.fatigue}/10`:'—','10 = fatiga muy alta','⌁')}${stat('Molestias musculares',latest?`${latest.soreness}/10`:'—','10 = molestias muy altas','◍')}</div>
<div class="grid dashboard-grid"><section class="card">${cardHeader('Historial de recuperación','Últimos registros')}${state.recoveryLogs.length?`<div class="table-wrap"><table class="data-table"><thead><tr><th>Fecha</th><th>Sueño</th><th>Calidad</th><th>Fatiga</th><th>Molestias</th></tr></thead><tbody>${[...state.recoveryLogs].reverse().slice(0,15).map(x=>`<tr><td>${fmtDate(x.date)}</td><td>${x.sleep} h</td><td>${x.quality}/5</td><td>${x.fatigue}/10</td><td>${x.soreness}/10</td></tr>`).join('')}</tbody></table></div>`:empty('Sin registros','Anota cómo llegas antes de entrenar y cómo recuperas.')} </section><section class="card">${cardHeader('Orientación de carga','Lectura conservadora de tu último registro')}${latest?recoveryAdvice(latest):`<p class="muted" style="font-size:11px">Registra sueño, fatiga, molestias y energía para obtener una orientación.</p>`}<div class="divider"></div><p class="muted" style="font-size:10px;line-height:1.5">La escala es subjetiva y no sustituye una valoración profesional. Si aparece dolor intenso, lesión o síntomas inusuales, no uses la app para decidir si debes entrenar.</p></section></div>`;}
function recoveryAdvice(x){if(number(x.fatigue)>=8||number(x.soreness)>=8||number(x.sleep)<5)return `<div class="notice">Señales de recuperación desfavorable según tu propio registro. Valora descanso, una sesión ligera o posponer el trabajo intenso. No intentes compensar la fatiga con más volumen.</div>`;if(number(x.fatigue)>=6||number(x.soreness)>=6||number(x.sleep)<6.5)return `<div class="notice info">Registro intermedio. Considera mantener la carga o reducir algo el volumen. Calienta y comprueba sensaciones antes de las series exigentes.</div>`;return `<div class="notice success">Tu registro no muestra señales elevadas de fatiga. Aun así, decide la intensidad según el calentamiento, la técnica y cómo te encuentres hoy.</div>`;}

function renderNutrition(){
  const today=todayISO();
  const entries=state.nutrition.entries.filter(x=>x.date===today);
  const sum=(list,k)=>list.reduce((a,e)=>a+number(e[k]),0);
  const tar=state.nutrition.targets;
  const val=k=>sum(entries,k);
  const proteinPct=tar.protein?Math.min(100,Math.round(val('protein')/tar.protein*100)):0;
  const caloriesPct=tar.calories?Math.min(100,Math.round(val('calories')/tar.calories*100)):0;
  const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;});
  const weekly=days.map(date=>{const list=state.nutrition.entries.filter(x=>x.date===date);return {date,calories:sum(list,'calories'),protein:sum(list,'protein'),carbs:sum(list,'carbs'),fats:sum(list,'fats'),water:sum(list,'water'),meals:list.filter(x=>number(x.calories)>0||number(x.protein)>0||number(x.carbs)>0||number(x.fats)>0).length};});
  const weeklyTotals=['calories','protein','carbs','fats','water'].reduce((o,k)=>(o[k]=sum(weekly,k),o),{});
  return `${pageHeading('HÁBITOS Y ALIMENTACIÓN','Nutrición','Registra lo que comes y bebes. Los totales se calculan solo con los datos que introduces.',`<button class="btn btn-primary" data-action="add-meal">＋ Añadir comida</button>`)}
  <div class="grid stats-grid">${stat('Calorías registradas',`${val('calories')} kcal`,tar.calories?`Objetivo editable: ${tar.calories} kcal`:'Sin objetivo calórico configurado','◒')}${stat('Proteína',`${val('protein')} g`,`${tar.protein} g objetivo configurado`,'P')}${stat('Carbohidratos',`${val('carbs')} g`,tar.carbs?`${tar.carbs} g objetivo`:'Sin objetivo configurado','C')}${stat('Grasas',`${val('fats')} g`,tar.fats?`${tar.fats} g objetivo`:'Sin objetivo configurado','F')}</div>
  <div class="grid dashboard-grid">
    <section class="card">${cardHeader('Registro de hoy','Comidas y cantidades anotadas',`<button class="btn btn-small" data-action="nutrition-targets">Editar objetivos</button>`)}
      ${entries.length?`<div class="list">${entries.map(e=>`<div class="list-row"><div class="list-main"><span class="list-icon">◒</span><div><strong>${esc(e.name)}</strong><small>${e.calories} kcal · P ${e.protein} g · C ${e.carbs} g · G ${e.fats} g</small></div></div><button class="btn btn-small btn-danger" data-action="delete-meal" data-id="${esc(e.id)}">Eliminar</button></div>`).join('')}</div>`:empty('Todavía no has registrado comidas','Añade alimentos o comidas con sus cantidades y valores nutricionales.')}
      <div class="divider"></div>
      <div class="metric-grid"><div class="metric-box"><small>Agua registrada</small><strong>${val('water')} ml</strong></div><div class="metric-box"><small>Objetivo de agua</small><strong>${tar.water} ml</strong></div><div class="metric-box"><small>Comidas</small><strong>${entries.filter(e=>number(e.calories)>0||number(e.protein)>0||number(e.carbs)>0||number(e.fats)>0).length}</strong></div></div>
      <div style="margin-top:12px"><button class="btn btn-ghost" data-action="add-water">＋ Registrar agua</button></div>
    </section>
    <section class="card">${cardHeader('Objetivos diarios','Avance calculado con tus registros')}
      <div class="list-row"><span class="muted">Proteína</span><strong>${val('protein')} / ${tar.protein} g</strong></div><div class="progress-track"><div class="progress-fill" style="width:${proteinPct}%"></div></div>
      <div class="list-row" style="margin-top:14px"><span class="muted">Calorías</span><strong>${tar.calories?val('calories')+' / '+tar.calories+' kcal':'Sin objetivo'}</strong></div><div class="progress-track"><div class="progress-fill" style="width:${caloriesPct}%"></div></div>
      <div class="divider"></div>
      <div class="list">${[['Calorías',tar.calories,'kcal'],['Proteína',tar.protein,'g'],['Carbohidratos',tar.carbs,'g'],['Grasas',tar.fats,'g'],['Agua',tar.water,'ml']].map(([n,v,u])=>`<div class="list-row"><span class="muted">${n}</span><strong>${v||'No definido'} ${v?u:''}</strong></div>`).join('')}</div>
      <div class="notice info">No se estiman calorías consumidas ni gasto energético. Los porcentajes reflejan únicamente los datos introducidos; no son una valoración clínica ni una prescripción.</div>
    </section>
  </div>
  <section class="card" style="margin-top:16px">${cardHeader('Resumen de los últimos 7 días','Totales diarios registrados')}
    <div class="metric-grid"><div class="metric-box"><small>Calorías · 7 días</small><strong>${weeklyTotals.calories} kcal</strong></div><div class="metric-box"><small>Proteína · 7 días</small><strong>${round(weeklyTotals.protein,1)} g</strong></div><div class="metric-box"><small>Agua · 7 días</small><strong>${weeklyTotals.water} ml</strong></div></div>
    <div class="table-wrap" style="margin-top:14px"><table class="data-table"><thead><tr><th>Día</th><th>Comidas</th><th>kcal</th><th>Proteína</th><th>Carbos</th><th>Grasas</th></tr></thead><tbody>${weekly.map(d=>`<tr><td>${fmtShort(d.date)}</td><td>${d.meals}</td><td>${d.calories}</td><td>${round(d.protein,1)} g</td><td>${round(d.carbs,1)} g</td><td>${round(d.fats,1)} g</td></tr>`).join('')}</tbody></table></div>
  </section>`;
}
function buildInsights(){const out=[];const sessions=state.workouts.filter(w=>inThisWeek(w.date)).length;const goal=number(state.profile.daysPerWeek,4);if(state.workouts.length===0)out.push(['Primer paso','Aún no hay sesiones guardadas. Empieza por registrar tus entrenamientos: después podremos analizar cargas, volumen y continuidad.']);else{out.push(['Consistencia',`Llevas ${sessions} sesiones registradas esta semana frente a tu objetivo configurado de ${goal}. Interpreta el dato con tu agenda y recuperación, no como una obligación de completar sesiones a cualquier coste.`]);const names={};state.workouts.forEach(w=>w.exercises?.forEach(e=>{const sets=(e.sets||[]).filter(s=>s.done);if(sets.length){const latest=sets.at(-1);(names[e.name]??=[]).push({date:w.date,weight:number(latest.weight),reps:number(latest.reps)});}}));const stalled=Object.entries(names).filter(([n,arr])=>arr.length>=3&&new Set(arr.slice(-3).map(x=>`${x.weight}x${x.reps}`)).size===1);if(stalled.length)out.push(['Posible estancamiento',`En tus últimos tres registros de ${stalled.map(x=>x[0]).join(', ')} aparece la misma combinación de peso y repeticiones. Revisa primero técnica, descanso, esfuerzo percibido y si el objetivo de repeticiones es realista; no subas la carga automáticamente.`]);const low=Object.entries(names).filter(([n,a])=>a.length>=2&&a.at(-1).weight<a.at(-2).weight);if(low.length)out.push(['Variación de carga',`La última carga registrada es menor en ${low.map(x=>x[0]).join(', ')}. Puede ser una decisión intencional o una señal de fatiga; comprueba el contexto antes de cambiar la rutina.`]);}
const weight=[...state.weightLogs].sort((a,b)=>a.date.localeCompare(b.date));if(weight.length>=2){const diff=round(weight.at(-1).weight-weight[0].weight,1);out.push(['Tendencia de peso',`Entre tu primer y último registro hay ${diff>0?'+':''}${diff} kg. Evalúa promedios semanales y medidas, no una única lectura; la hidratación y el horario pueden variar el peso.`]);}else out.push(['Seguimiento corporal','Registra el peso varias veces en condiciones similares y utiliza promedios. Con dos o más mediciones podremos ver una tendencia básica.']);
const rec=state.recoveryLogs.at(-1);if(rec)out.push(['Recuperación',recoveryAdvice(rec).replace(/<[^>]+>/g,' ')]);else out.push(['Recuperación','No hay datos de sueño o fatiga. Registrar cómo te encuentras antes de entrenar ayudará a contextualizar la progresión.']);
if(state.nutrition.entries.filter(x=>x.date===todayISO()).length===0)out.push(['Nutrición','Hoy todavía no hay comidas registradas. La aplicación no supondrá lo que has comido: añade alimentos y cantidades para calcular totales.']);return out;}
function renderSettings(){const p=state.profile;const cloudCfg=window.EMERITO_CLOUD?.getConfig?.()||{};const cloudReady=!!(cloudCfg.url&&cloudCfg.anonKey);const cloudLast=localStorage.getItem('emerito-cloud-last-sync-v1');
return `${pageHeading('CONFIGURACIÓN','Ajustes y datos','Gestiona tu perfil, activa los servicios conectados y conserva tus registros.',`<button class="btn btn-primary" data-action="save-profile-open">Editar perfil</button>`)}
<div class="grid section-grid"><section class="card">${cardHeader('Mi perfil','Datos utilizados para personalizar la experiencia')}<div class="list"><div class="list-row"><span class="muted">Nombre</span><strong>${esc(p.name)}</strong></div><div class="list-row"><span class="muted">Edad</span><strong>${p.age} años</strong></div><div class="list-row"><span class="muted">Altura</span><strong>${p.height} cm</strong></div><div class="list-row"><span class="muted">Peso de referencia</span><strong>${p.currentWeight} kg</strong></div><div class="list-row"><span class="muted">Sesiones semanales objetivo</span><strong>${p.daysPerWeek}</strong></div><div class="list-row"><span class="muted">Disponibilidad</span><strong>${esc(p.workSchedule)}</strong></div></div></section>
<section class="card">${cardHeader('Tus datos','Copia local de seguridad')}<p class="muted" style="font-size:11px;line-height:1.6">Exporta o restaura una copia JSON. La sincronización en la nube se configura en el apartado siguiente. Las fotos de progreso permanecen en el dispositivo y no se suben a la nube.</p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px"><button class="btn btn-primary" data-action="export-data">↓ Exportar copia JSON</button><label class="btn btn-ghost" for="importInput">↑ Importar copia</label><input class="sr-only" id="importInput" type="file" accept="application/json"></div><div class="divider"></div><button class="btn btn-danger" data-action="reset-data">Restablecer aplicación</button></section>
<section class="card integration-card">${cardHeader('Sincronización PC ↔ iPhone','Cuenta privada con Supabase')}<p class="muted small-copy">Configura un proyecto Supabase para tener una cuenta con correo y contraseña. Tus rutinas, entrenamientos, pesos, medidas, recuperación, nutrición y ajustes se sincronizan entre dispositivos. Las fotografías y el token del coach no se suben.</p><form data-form="cloud-config"><div class="form-grid"><div class="field full"><label>URL del proyecto Supabase</label><input name="projectUrl" type="url" required placeholder="https://tu-proyecto.supabase.co" value="${esc(cloudCfg.url||'')}"></div><div class="field full"><label>Clave pública anon / publishable</label><input name="anonKey" type="password" required autocomplete="off" placeholder="sb_publishable_… o clave anon JWT" value="${esc(cloudCfg.anonKey||'')}"><small class="help">No uses la clave service_role. La clave pública está protegida por las políticas RLS de la base de datos.</small></div></div><div class="form-actions"><button class="btn btn-primary">Guardar conexión Supabase</button></div></form><div class="divider"></div><form data-form="cloud-auth"><div class="form-grid"><div class="field"><label>Correo electrónico</label><input name="email" type="email" required autocomplete="email" placeholder="tu@email.com"></div><div class="field"><label>Contraseña</label><input name="password" type="password" required minlength="8" autocomplete="current-password" placeholder="Mínimo 8 caracteres"></div></div><div class="form-actions"><button class="btn btn-primary" name="mode" value="login">Iniciar sesión</button><button class="btn btn-ghost" name="mode" value="register">Crear cuenta</button></div></form><div class="cloud-status" id="cloudStatus"><span class="live-dot"></span> ${cloudReady?'Conexión configurada. Comprueba la sesión.':'Pendiente de configurar Supabase.'}</div><div class="form-actions"><button class="btn btn-primary" type="button" data-integration="cloud-download">↓ Descargar datos de la nube</button><button class="btn btn-ghost" type="button" data-integration="cloud-upload">↑ Subir datos de este dispositivo</button><button class="btn btn-ghost" type="button" data-integration="cloud-logout">Cerrar sesión</button><button class="btn btn-ghost" type="button" data-action="restore-local-backup">Restaurar copia local anterior</button></div><p class="help">Última sincronización: ${cloudLast?fmtDate(cloudLast.slice(0,10))+' · '+new Date(cloudLast).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'}):'Todavía no sincronizado'}. En un dispositivo nuevo, descarga primero la copia de la nube; en el primero, sube los datos actuales.</p></section>
<section class="card integration-card">${cardHeader('Coach Emerito con IA','Respuestas generativas basadas en tu historial')}<p class="muted small-copy">La clave privada de Gemini se guarda solo en Vercel. El navegador usa un token de acceso independiente. Sin configurar el backend, el coach seguirá respondiendo en modo local con reglas y datos guardados.</p><form data-form="coach-settings"><div class="field"><label for="coachAccessToken">Token de acceso del coach</label><input id="coachAccessToken" name="coachAccessToken" type="password" autocomplete="off" value="${esc(state.preferences?.coachAccessToken||'')}" placeholder="Igual que COACH_ACCESS_TOKEN en Vercel"></div><div class="form-actions"><button class="btn btn-primary">Guardar token de acceso</button><button class="btn btn-ghost" type="button" data-integration="test-ai">Probar conexión IA</button></div></form><div class="cloud-status" id="aiStatus">Backend: pendiente de comprobar. Requiere GEMINI_API_KEY y COACH_ACCESS_TOKEN en Vercel.</div></section>
<section class="card integration-card">${cardHeader('Vídeos reales de ejercicios','Demostraciones de YouTube integradas')}<p class="muted small-copy">La ficha de cada ejercicio puede buscar demostraciones reales y reproducirlas dentro de la aplicación. Para activar la búsqueda automática, añade YOUTUBE_API_KEY como variable de entorno en Vercel. La clave nunca se expone al navegador.</p><div class="notice info">YouTube Data API tiene una cuota diaria limitada para búsquedas. EMERITO cachea los resultados durante seis horas para reducir consultas.</div><a class="btn btn-ghost" href="https://console.cloud.google.com/apis/library/youtube.googleapis.com" target="_blank" rel="noopener">Activar YouTube Data API ↗</a></section>
<section class="card">${cardHeader('Instalación en iPhone','Añadir EMERITO a la pantalla de inicio')}<ol class="install-steps"><li>Publica la aplicación en una URL HTTPS.</li><li>Abre esa URL en Safari en el iPhone.</li><li>Pulsa Compartir → Añadir a pantalla de inicio.</li><li>Inicia sesión en la misma cuenta Supabase que utilizas en el ordenador.</li><li>Descarga la copia de la nube en el primer uso.</li></ol><span class="pill green">PWA adaptable · uso local y sincronización opcional</span></section></div>`;}

function openModal(title,body){document.body.classList.add('modal-open');$('#modalRoot').innerHTML=`<div class="modal-backdrop" data-action="backdrop-close"><div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="modal-head"><div><div class="eyebrow">EMERITO TRAINING</div><h2>${title}</h2></div><button class="modal-close" data-action="close-modal" aria-label="Cerrar">×</button></div>${body}</div></div>`;observeExerciseVideos($('#modalRoot'));}
function closeModal(){document.body.classList.remove('modal-open');$('#modalRoot').innerHTML='';}
function field(label,name,type='text',value='',opts={}){const attrs=opts.attrs||'';return `<div class="field ${opts.full?'full':''}"><label for="f-${name}">${label}</label>${type==='select'?`<select id="f-${name}" name="${name}" ${attrs}>${opts.options.map(o=>`<option value="${esc(o.value)}" ${String(o.value)===String(value)?'selected':''}>${esc(o.label)}</option>`).join('')}</select>`:type==='textarea'?`<textarea id="f-${name}" name="${name}" ${attrs}>${esc(value)}</textarea>`:`<input id="f-${name}" name="${name}" type="${type}" value="${esc(value)}" ${attrs}>`}${opts.help?`<span class="help">${opts.help}</span>`:''}</div>`;}
function addWeightModal(){openModal('Registrar peso',`<form data-form="weight"><div class="form-grid">${field('Fecha','date','date',todayISO(),{attrs:'required'})}${field('Peso (kg)','weight','number',getLatestWeight(),{attrs:'step="0.1" min="30" max="300" required'})}${field('Nota (opcional)','note','text','',{full:true})}</div><div class="form-actions"><button type="button" class="btn btn-ghost" data-action="close-modal">Cancelar</button><button class="btn btn-primary">Guardar medición</button></div></form>`);}
function addMeasurementModal(){openModal('Añadir medidas',`<form data-form="measurement"><div class="form-grid">${field('Fecha','date','date',todayISO(),{attrs:'required'})}${field('Cintura (cm)','waist','number','',{attrs:'step="0.1" min="1"'})}${field('Pecho (cm)','chest','number','',{attrs:'step="0.1" min="1"'})}${field('Brazo (cm)','arm','number','',{attrs:'step="0.1" min="1"'})}${field('Muslo (cm)','thigh','number','',{attrs:'step="0.1" min="1"'})}${field('Grasa corporal (%)','bodyFat','number','',{attrs:'step="0.1" min="1" max="70"'})}${field('Nota','note','text','',{full:true})}</div><div class="form-actions"><button type="button" class="btn btn-ghost" data-action="close-modal">Cancelar</button><button class="btn btn-primary">Guardar medidas</button></div></form>`);}
function addRecoveryModal(){const r=state.recoveryLogs.at(-1)||{};openModal('Registrar recuperación',`<form data-form="recovery"><div class="form-grid">${field('Fecha','date','date',todayISO(),{attrs:'required'})}${field('Horas de sueño','sleep','number',r.sleep||7,{attrs:'step="0.25" min="0" max="24" required'})}${field('Calidad del sueño (1–5)','quality','number',r.quality||3,{attrs:'min="1" max="5" required'})}${field('Fatiga (0–10)','fatigue','number',r.fatigue||4,{attrs:'min="0" max="10" required'})}${field('Molestias musculares (0–10)','soreness','number',r.soreness||3,{attrs:'min="0" max="10" required'})}${field('Energía (0–10)','energy','number',r.energy||6,{attrs:'min="0" max="10" required'})}${field('Notas','note','textarea','',{full:true})}</div><div class="form-actions"><button type="button" class="btn btn-ghost" data-action="close-modal">Cancelar</button><button class="btn btn-primary">Guardar registro</button></div></form>`);}
function addMealModal(){openModal('Añadir comida',`<form data-form="meal"><div class="form-grid">${field('Fecha','date','date',todayISO(),{attrs:'required'})}${field('Comida / alimento','name','text','',{attrs:'required'})}${field('Calorías (kcal)','calories','number',0,{attrs:'min="0" step="1"'})}${field('Proteínas (g)','protein','number',0,{attrs:'min="0" step="0.1"'})}${field('Carbohidratos (g)','carbs','number',0,{attrs:'min="0" step="0.1"'})}${field('Grasas (g)','fats','number',0,{attrs:'min="0" step="0.1"'})}${field('Agua (ml)','water','number',0,{attrs:'min="0" step="50"'})}${field('Cantidad / notas','note','text','')}</div><div class="form-actions"><button type="button" class="btn btn-ghost" data-action="close-modal">Cancelar</button><button class="btn btn-primary">Guardar comida</button></div></form>`);}
function nutritionTargetsModal(){const t=state.nutrition.targets;openModal('Objetivos nutricionales',`<form data-form="targets"><p class="muted" style="font-size:11px;line-height:1.5">Introduce tus objetivos de referencia. Deja las calorías o macros en 0 si no quieres establecerlos todavía.</p><div class="form-grid">${field('Calorías (kcal)','calories','number',t.calories,{attrs:'min="0"'})}${field('Proteínas (g)','protein','number',t.protein,{attrs:'min="0"'})}${field('Carbohidratos (g)','carbs','number',t.carbs,{attrs:'min="0"'})}${field('Grasas (g)','fats','number',t.fats,{attrs:'min="0"'})}${field('Agua (ml)','water','number',t.water,{attrs:'min="0"'})}</div><div class="form-actions"><button type="button" class="btn btn-ghost" data-action="close-modal">Cancelar</button><button class="btn btn-primary">Guardar objetivos</button></div></form>`);}
function addWaterModal(){openModal('Registrar agua',`<form data-form="water"><div class="form-grid">${field('Fecha','date','date',todayISO(),{attrs:'required'})}${field('Cantidad (ml)','water','number',500,{attrs:'min="1" step="50" required'})}</div><div class="form-actions"><button type="button" class="btn btn-ghost" data-action="close-modal">Cancelar</button><button class="btn btn-primary">Guardar agua</button></div></form>`);}
function addTestModal(){const options=state.testDefinitions.map(t=>({value:t.id,label:`${t.name} (${t.unit})`}));openModal('Registrar marca',`<form data-form="test"><div class="form-grid">${field('Prueba','testId','select',options[0]?.value,{options,attrs:'required'})}${field('Fecha','date','date',todayISO(),{attrs:'required'})}${field('Marca','value','text','',{attrs:'required',help:'Introduce el valor con la unidad definida en la prueba.'})}${field('Notas','note','text','',{full:true})}</div><div class="form-actions"><button type="button" class="btn btn-ghost" data-action="close-modal">Cancelar</button><button class="btn btn-primary">Guardar marca</button></div></form>`);}
function manageTestsModal(){openModal('Configurar pruebas',`<div class="list">${state.testDefinitions.map(t=>`<div class="list-row"><div><strong>${esc(t.name)}</strong><small class="muted">${esc(t.unit)} · ${esc(t.category)}</small></div><button class="btn btn-small btn-danger" data-action="delete-test-def" data-id="${esc(t.id)}">Eliminar</button></div>`).join('')}</div><div class="divider"></div><form data-form="newtest"><div class="form-grid">${field('Nombre de prueba','name','text','',{attrs:'required'})}${field('Unidad','unit','text','repeticiones',{attrs:'required'})}${field('Categoría','category','text','Fuerza')}${field('Objetivo personal','goal','text','')}</div><div class="form-actions"><button class="btn btn-primary">Añadir prueba</button></div></form>`);}
function profileModal(){const p=state.profile;openModal('Editar perfil y disponibilidad',`<form data-form="profile"><div class="form-grid">${field('Nombre','name','text',p.name,{attrs:'required'})}${field('Edad','age','number',p.age,{attrs:'min="15" max="100"'})}${field('Altura (cm)','height','number',p.height,{attrs:'min="100" max="230"'})}${field('Peso de referencia (kg)','currentWeight','number',p.currentWeight,{attrs:'step="0.1" min="30" max="300"'})}${field('Sesiones objetivo por semana','daysPerWeek','select',p.daysPerWeek,{options:[3,4,5,6].map(x=>({value:x,label:`${x} días`}))})}${field('Horario disponible','workSchedule','textarea',p.workSchedule,{full:true})}${field('Objetivo principal','goal','textarea',p.goal,{full:true})}${field('Notas de contexto','notes','textarea',p.notes,{full:true})}</div><div class="form-actions"><button type="button" class="btn btn-ghost" data-action="close-modal">Cancelar</button><button class="btn btn-primary">Guardar perfil</button></div></form>`);}
function catalogExercises(){return [...EXERCISES,...(Array.isArray(state?.customExercises)?state.customExercises:[]),...remoteExerciseCatalog];}
function normalizeMuscleLabel(value){
  const s=String(value||'').toLowerCase();
  if(/chest|pectoral|pecho/.test(s))return 'Pecho';
  if(/back|dorsal|espalda|latissimus/.test(s))return 'Espalda';
  if(/shoulder|deltoid|hombro/.test(s))return 'Hombros';
  if(/biceps|bíceps/.test(s))return 'Bíceps';
  if(/triceps|tríceps/.test(s))return 'Tríceps';
  if(/glute|glúte/.test(s))return 'Glúteos';
  if(/leg|quad|hamstring|calf|pierna|cuádriceps|isquio|gemelo/.test(s))return 'Piernas';
  if(/abs|core|waist|abdominal/.test(s))return 'Core';
  if(/cardio|cardiovascular/.test(s))return 'Cardio';
  return 'Funcional';
}
function remoteExerciseToLocal(item){
  const name=item.name_es||item.name_en||'Ejercicio';
  const muscle=normalizeMuscleLabel(item.primary_muscles?.[0]||item.body_part);
  const imageBase='https://cdn.jsdelivr.net/gh/RepDB/exercise-dataset@main/';
  const start=item.images?.flat?.start||item.images?.flat?.main;
  const peak=item.images?.flat?.peak||start;
  const equipment=item.equipment?String(item.equipment).replaceAll('_',' '):'Peso corporal';
  const tips=Array.isArray(item.tips_es)?item.tips_es[0]:(item.tips_es||item.instructions_es?.[0]||'Realiza el movimiento con control y rango cómodo.');
  return {id:`repdb-${item.id}`,name,nameEn:item.name_en||'',muscle,equipment,type:item.category==='cardio'?'Resistencia':item.category==='stretching'?'Movilidad':item.category==='plyometric'?'Potencia':'Fuerza',difficulty:item.difficulty||'intermediate',secondaryMuscles:item.secondary_muscles||[],tips,errors:'Evita compensaciones, movimientos bruscos o continuar con dolor.',description:item.description_es||'',instructions:item.instructions_es||[],imageStart:start?new URL(start,imageBase).href:'',imagePeak:peak?new URL(peak,imageBase).href:'',source:'RepDB'};
}
function difficultyLabel(ex){const d=String(ex?.difficulty||'').toLowerCase();if(/beginner|principiante|easy/.test(d))return 'Principiante';if(/intermediate|intermedio|medium/.test(d))return 'Intermedio';if(/advanced|avanzado|hard/.test(d))return 'Avanzado';return 'No definida';}
function equipmentMatches(ex,filter){if(filter==='Todos')return true;const s=String(ex?.equipment||'').toLowerCase();if(filter==='Peso corporal')return /bodyweight|peso corporal|sin material|^$/.test(s)||/flexiones|plancha|dead bug|burpee|dominadas/.test(String(ex?.name||'').toLowerCase());if(filter==='Mancuernas')return /dumbbell|mancuerna/.test(s);if(filter==='Barra')return /barbell|barra/.test(s);if(filter==='Polea')return /cable|polea/.test(s);if(filter==='Máquina')return /machine|máquina|maquina/.test(s);if(filter==='Kettlebell')return /kettlebell|pesa rusa/.test(s);if(filter==='Cardio')return /cinta|cardio|bicicleta|ergómetro|ergometro|ski erg/.test(s)||ex?.type==='Resistencia';return true;}
function toggleExerciseFavorite(name){state.favorites=Array.isArray(state.favorites)?state.favorites:[];const i=state.favorites.indexOf(name);if(i>=0)state.favorites.splice(i,1);else state.favorites.push(name);persist().then(()=>{render();toast(i>=0?'Ejercicio quitado de favoritos.':'Ejercicio guardado en favoritos.');});}
function exerciseImageMarkup(ex,large=false){
  const aliases={'Press banca con barra':['barbell bench press','bench press'],'Press banca con mancuernas':['dumbbell bench press'],'Press inclinado con mancuernas':['incline bench press','incline dumbbell bench press','dumbbell incline bench press'],'Press inclinado con barra':['incline bench press'],'Press de pecho iso-lateral (máquina)':['machine chest press','chest press'],'Press de pecho iso-lateral':['machine chest press','chest press'],'Remo sentado':['seated cable row','seated row'],'Remo con barra':['bent over row','barbell row'],'Remo con mancuerna':['single arm dumbbell row','dumbbell row'],'Jalón al pecho':['lat pulldown','cable pulldown'],'Jalón al pecho agarre estrecho':['close grip lat pulldown'],'Elevaciones laterales':['dumbbell lateral raise','lateral raise'],'Elevaciones laterales en polea':['cable lateral raise'],'Press militar':['overhead press','military press'],'Press de hombros (máquina)':['machine shoulder press','shoulder press'],'Extensión de tríceps en polea':['cable triceps pushdown','triceps pushdown'],'Extensión de tríceps':['cable triceps pushdown','triceps pushdown'],'Curl de bíceps':['standing barbell curl','biceps curl'],'Curl martillo':['dumbbell hammer curl','hammer curl'],'Sentadilla':['barbell back squat','barbell squat','bodyweight squat'],'Sentadilla hack':['hack squat','machine hack squat'],'Peso muerto rumano':['romanian deadlift','stiff leg deadlift'],'Prensa de piernas':['leg press'],'Hip thrust':['barbell hip thrust'],'Dominadas':['pull up','pull-up'],'Aperturas en máquina':['machine chest fly','pec deck'],'Aperturas con mancuernas':['dumbbell fly'],'Adducción de Cadera (Máquina)':['hip adduction machine','hip adduction'],'Abducción de cadera (máquina)':['hip abduction machine','hip abduction'],'Curl femoral sentado':['seated leg curl'],'Extensión de cuádriceps':['leg extension'],'Gemelos en máquina':['standing machine calf raise','calf raise']};
  let source=ex;
  if(!source.videoUrl&&remoteExerciseCatalog.length){
   const wanted=(aliases[ex.name]||[]).map(x=>x.toLowerCase());
   source=remoteExerciseCatalog.find(x=>x.videoUrl&&(wanted.includes(String(x.nameEn||'').toLowerCase())||wanted.includes(String(x.name||'').toLowerCase())))||ex;
  }
  if(source.videoUrl)return `<div class="exercise-video-demo ${large?'large':''}" data-video-container><video muted autoplay loop playsinline webkit-playsinline preload="metadata" data-video-src="${esc(source.videoUrl)}" aria-label="Vídeo demostrativo de ${esc(ex.name)}"></video><button type="button" class="video-play-fallback" data-action="play-exercise-video">▶ Reproducir demostración</button><span class="media-source">VÍDEO DEMOSTRATIVO</span></div>`;
  if(source.imageStart)return `<div class="repdb-motion ${large?'large':''}" data-repdb-motion><img class="repdb-pose start" src="${esc(source.imageStart)}" alt="${esc(ex.name)}: posición inicial" loading="eager" decoding="async"><img class="repdb-pose peak" src="${esc(source.imagePeak||source.imageStart)}" alt="${esc(ex.name)}: posición final" loading="eager" decoding="async"><span class="media-source">DEMOSTRACIÓN DEL MOVIMIENTO</span></div>`;
  return exerciseDemo(ex).replace(/<a href="[^"]*" target="_blank" rel="noopener">Ver vídeos ↗<\/a>/, '<span class="demo-view-tag">MOVIMIENTO</span>');
}
function muscleAtlasSVG(ex){
  const m=String(ex.muscle||'').toLowerCase();
  const groups=[];
  if(/pecho|chest/.test(m))groups.push('chest');
  if(/espalda|dorsal/.test(m))groups.push('back');
  if(/hombro|deltoid/.test(m))groups.push('shoulder');
  if(/bíceps|biceps|brazo/.test(m))groups.push('arms');
  if(/tríceps|triceps/.test(m))groups.push('triceps');
  if(/pierna|cuádriceps|isquio|gemelo/.test(m))groups.push('legs');
  if(/glúteo|glute/.test(m))groups.push('glutes');
  if(/core|abdomen|agarre/.test(m))groups.push('core');
  if(!groups.length)groups.push('full');
  const classes=groups.map(x=>`target-${x}`).join(' ');
  return `<svg class="muscle-atlas ${classes}" viewBox="0 0 360 254" role="img" aria-label="Mapa muscular orientativo para ${esc(ex.name)}">
    <defs><linearGradient id="atlasGlow" x1="0" x2="1"><stop stop-color="#ff9a24"/><stop offset="1" stop-color="#ff5a00"/></linearGradient></defs>
    <text x="88" y="17" class="atlas-label">ANTERIOR</text><text x="268" y="17" class="atlas-label">POSTERIOR</text>
    <g class="body-figure front">
      <circle cx="88" cy="42" r="17"/><path class="body-neck" d="M80 57 L80 68 L96 68 L96 57"/>
      <path class="body-torso" d="M64 68 Q48 72 43 90 L51 132 Q56 145 64 148 L70 118 L106 118 L112 148 Q121 144 126 132 L133 90 Q128 72 112 68 L101 64 L95 73 L80 73 L74 64Z"/>
      <path class="body-limb" d="M47 86 Q31 99 29 126 L24 158 Q24 166 31 166 Q38 165 40 156 L51 121 M129 86 Q145 99 147 126 L152 158 Q152 166 145 166 Q138 165 136 156 L125 121"/>
      <path class="body-limb" d="M67 143 Q63 171 62 197 L58 229 Q58 238 67 238 Q75 238 76 230 L88 180 L100 230 Q101 238 109 238 Q118 238 117 229 L113 197 Q112 171 108 143"/>
      <g class="muscle-region shoulders"><ellipse cx="52" cy="82" rx="13" ry="13"/><ellipse cx="124" cy="82" rx="13" ry="13"/></g>
      <g class="muscle-region chest"><path d="M58 84 Q72 74 87 85 Q84 101 69 105 Q59 101 58 84Z"/><path d="M91 85 Q106 74 119 84 Q118 101 105 105 Q94 101 91 85Z"/></g>
      <g class="muscle-region arms"><path d="M38 99 Q45 91 50 108 L43 137 Q35 143 33 128Z M126 108 Q132 91 139 99 L144 128 Q142 143 134 137Z"/></g>
      <g class="muscle-region triceps"><path d="M33 112 Q39 108 42 122 L38 145 Q31 148 29 135Z M134 122 Q137 108 143 112 L147 135 Q145 148 138 145Z"/></g>
      <g class="muscle-region core"><path d="M76 108 L100 108 L103 141 L73 141Z"/><path d="M87 109V140 M76 119H100 M76 130H100" class="atlas-lines"/></g>
      <g class="muscle-region legs"><path d="M69 145 Q82 141 87 151 L81 197 L65 213 Q62 182 69 145Z M91 151 Q99 141 108 145 Q115 182 111 213 L95 197Z"/></g>
      <g class="muscle-region glutes"><path d="M70 139 Q87 133 105 139 L108 159 Q88 168 67 158Z"/></g>
    </g>
    <g class="body-figure rear" transform="translate(180 0)">
      <circle cx="88" cy="42" r="17"/><path class="body-neck" d="M80 57 L80 68 L96 68 L96 57"/>
      <path class="body-torso" d="M64 68 Q48 72 43 90 L51 132 Q56 145 64 148 L70 118 L106 118 L112 148 Q121 144 126 132 L133 90 Q128 72 112 68 L101 64 L95 73 L80 73 L74 64Z"/>
      <path class="body-limb" d="M47 86 Q31 99 29 126 L24 158 Q24 166 31 166 Q38 165 40 156 L51 121 M129 86 Q145 99 147 126 L152 158 Q152 166 145 166 Q138 165 136 156 L125 121"/>
      <path class="body-limb" d="M67 143 Q63 171 62 197 L58 229 Q58 238 67 238 Q75 238 76 230 L88 180 L100 230 Q101 238 109 238 Q118 238 117 229 L113 197 Q112 171 108 143"/>
      <g class="muscle-region back"><path d="M63 75 Q88 66 113 75 L108 119 Q88 132 68 119Z"/><path d="M87 75V126" class="atlas-lines"/></g>
      <g class="muscle-region shoulders"><ellipse cx="52" cy="82" rx="13" ry="13"/><ellipse cx="124" cy="82" rx="13" ry="13"/></g>
      <g class="muscle-region arms"><path d="M38 99 Q45 91 50 108 L43 137 Q35 143 33 128Z M126 108 Q132 91 139 99 L144 128 Q142 143 134 137Z"/></g>
      <g class="muscle-region glutes"><path d="M69 137 Q88 130 106 137 L108 159 Q88 173 67 159Z"/></g>
      <g class="muscle-region legs"><path d="M68 158 Q82 154 87 164 L79 209 L65 217 Q62 187 68 158Z M91 164 Q99 154 108 158 Q114 187 111 217 L97 209Z"/></g>
      <g class="muscle-region core"><path d="M76 111 L100 111 L103 141 L73 141Z"/></g>
    </g>
  </svg>`;
}
function exerciseGridMarkup(items){
  const shown=items.slice(0,exerciseVisibleLimit),remaining=Math.max(0,items.length-shown.length);
  return `${shown.map((x,i)=>exerciseCard(x,i)).join('')}${remaining?`<button class="btn btn-ghost exercise-load-more" type="button" data-action="load-more-exercises">Cargar más · ${remaining} restantes</button>`:''}`;
}
function exerciseCard(ex,index){
  const target=normalizeMuscleLabel(ex.muscle);const favorite=(state.favorites||[]).includes(ex.name);
  return `<article class="exercise-tile ${selectedExerciseName===ex.name?'selected':''}">
    <button type="button" class="exercise-tile-main" data-action="select-exercise" data-name="${esc(ex.name)}" aria-label="Ver ficha de ${esc(ex.name)}">
      <div class="exercise-tile-media">${exerciseImageMarkup(ex)}<span class="tile-number">${String(index+1).padStart(2,'0')}</span><span class="tile-muscle-dot"></span></div>
      <div class="exercise-tile-copy"><span class="exercise-tile-kicker">${esc(target)} · ${esc(ex.type||'Fuerza')}</span><strong>${esc(ex.name)}</strong><small>${esc(ex.equipment||'Peso corporal')} · ${difficultyLabel(ex)}</small></div>
    </button>
    <button type="button" class="exercise-favorite ${favorite?'active':''}" data-action="toggle-favorite" data-name="${esc(ex.name)}" aria-label="${favorite?'Quitar de':'Añadir a'} favoritos">${favorite?'★':'☆'}</button>
  </article>`;
}
function renderExerciseDetail(ex){
  if(!ex)return empty('Selecciona un ejercicio','Elige una tarjeta para ver la guía técnica.');
  const externalUrl=`https://www.youtube.com/results?search_query=${encodeURIComponent(`${ex.name} técnica correcta ejercicio gimnasio`)}`;
  const last=lastExerciseRecord(ex.name);const favorite=(state.favorites||[]).includes(ex.name);
  const progression=/pierna|sentadilla|prensa|peso muerto|hip thrust|glúte/i.test(ex.name+' '+ex.muscle)?'Cuando completes el rango alto en todas las series con técnica consistente y RIR 2–3, valora un aumento pequeño (aprox. 2,5–5%).':'Cuando completes el rango alto en todas las series con técnica consistente y RIR 2–3, valora un aumento pequeño (aprox. 1–2 kg según el ejercicio).';
  const regress=/peso muerto|sentadilla|press|dominada/i.test(ex.name)?'Reduce carga o usa una variante asistida/rango cómodo si la técnica se deteriora.':'Reduce carga, rango o utiliza una variante más estable si pierdes control.';
  const instructions=Array.isArray(ex.instructions)?ex.instructions.filter(Boolean).slice(0,5):[];
  const alternatives=catalogExercises().filter(x=>x.name!==ex.name&&normalizeMuscleLabel(x.muscle)===normalizeMuscleLabel(ex.muscle)).slice(0,4);
  return `<div class="exercise-detail-panel" id="exerciseDetailPanel">
    <div class="detail-panel-heading"><div><span class="orange-kicker">FICHA DE MOVIMIENTO</span><h2>${esc(ex.name)}</h2><p>${esc(ex.muscle)} · ${esc(ex.equipment||'Peso corporal')} · ${difficultyLabel(ex)}</p></div><button class="detail-spark" type="button" data-action="toggle-favorite" data-name="${esc(ex.name)}" aria-label="Favorito">${favorite?'★':'☆'}</button></div>
    <div class="detail-media-layout"><div class="detail-demo">${exerciseImageMarkup(ex,true)}<div class="media-under-caption"><span class="live-dot"></span> ${ex.videoUrl?'Vídeo continuo de demostración':ex.imageStart?'Dos posiciones ilustradas del movimiento':'Guía visual animada orientativa'}</div></div><div class="detail-anatomy">${muscleAtlasSVG(ex)}<div class="anatomy-legend"><span><i></i>Músculo principal</span><small>Mapa muscular orientativo</small></div></div></div>
    <div class="detail-info-grid">
      <section class="detail-info-box"><span class="detail-box-title">CLAVES TÉCNICAS</span><p>${esc(ex.tips||ex.description||'Usa un recorrido controlado y una carga que te permita mantener la técnica.')}</p></section>
      <section class="detail-info-box"><span class="detail-box-title">ERRORES A EVITAR</span><p>${esc(ex.errors||'Evita compensaciones y movimientos bruscos.')}</p></section>
      <section class="detail-info-box"><span class="detail-box-title">PROGRESIONES</span><p>${esc(progression)}</p></section>
      <section class="detail-info-box"><span class="detail-box-title">REGRESIONES</span><p>${esc(regress)}</p></section>
    </div>
    ${instructions.length?`<section class="detail-steps"><span class="detail-box-title">EJECUCIÓN PASO A PASO</span><ol>${instructions.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></section>`:''}
    ${alternatives.length?`<section class="detail-alternatives"><span class="detail-box-title">ALTERNATIVAS DEL MISMO GRUPO</span><div>${alternatives.map(x=>`<button type="button" data-action="select-exercise" data-name="${esc(x.name)}">${esc(x.name)} ↗</button>`).join('')}</div></section>`:''}
    <div class="detail-last-record">${last?`<span>Último registro</span><strong>${fmtDate(last.date)} · ${last.sets.at(-1)?.weight??'—'} kg × ${last.sets.at(-1)?.reps??'—'} reps</strong>`:'<span>Sin historial todavía</span><strong>Registra tu primera sesión para crear una referencia.</strong>'}</div>
    <div class="detail-actions"><button class="btn btn-primary" data-action="exercise-to-routine" data-name="${esc(ex.name)}">＋ Añadir a rutina</button></div><section class="exercise-video-box"><div class="detail-box-title">DEMOSTRACIÓN EN VÍDEO</div><p class="muted small-copy">Busca vídeos reales de ejecución para este movimiento. Comprueba que la variante y el equipo coinciden con tu ejercicio.</p><button class="btn btn-ghost" data-integration="load-video" data-name="${esc(ex.name)}">▶ Buscar demostraciones</button><div class="exercise-video-results" id="exerciseVideoResults" aria-live="polite"></div><a class="video-fallback-link" href="${externalUrl}" target="_blank" rel="noopener">Abrir búsqueda de YouTube ↗</a></section>
  </div>`;
}
function filteredExercises(){
  const q=exerciseQuery.trim().toLowerCase();
  return catalogExercises().filter(ex=>{
    const muscle=normalizeMuscleLabel(ex.muscle);
    const categoryMatch=exerciseMuscleFilter==='Todos'||muscle===exerciseMuscleFilter;
    const equipmentMatch=equipmentMatches(ex,exerciseEquipmentFilter);
    const difficultyMatch=exerciseDifficultyFilter==='Todos'||difficultyLabel(ex)===exerciseDifficultyFilter;
    const favoriteMatch=!exerciseOnlyFavorites||(state.favorites||[]).includes(ex.name);
    const searchMatch=!q||`${ex.name} ${ex.muscle} ${ex.equipment} ${ex.type} ${ex.tips||''} ${ex.description||''} ${(ex.instructions||[]).join(' ')}`.toLowerCase().includes(q);
    return categoryMatch&&equipmentMatch&&difficultyMatch&&favoriteMatch&&searchMatch;
  });
}
function renderExerciseLibrary(){
  if(!remoteExerciseCatalog.length&&!remoteExerciseLoading)queueMicrotask(()=>loadExtendedExerciseCatalog());
  const catalog=catalogExercises();
  if(!catalog.find(x=>x.name===selectedExerciseName))selectedExerciseName=catalog[0]?.name||'';
  const selected=catalog.find(x=>x.name===selectedExerciseName)||catalog[0];
  let items=filteredExercises();
  if(exerciseSortMode==='muscle')items.sort((a,b)=>a.muscle.localeCompare(b.muscle,'es')||a.name.localeCompare(b.name,'es'));
  else if(exerciseSortMode==='favorites')items.sort((a,b)=>(state.favorites||[]).indexOf(b.name)-(state.favorites||[]).indexOf(a.name));
  else items.sort((a,b)=>a.name.localeCompare(b.name,'es'));
  return `${pageHeading('EXERCISE INTELLIGENCE','Biblioteca de ejercicios','Explora movimientos, músculos implicados, material, guías técnicas y alternativas. Selecciona una tarjeta para consultar su ficha.',`<button class="btn btn-ghost" data-action="new-custom-exercise">＋ Crear ejercicio</button><button class="btn btn-primary" data-action="load-exercise-catalog" ${remoteExerciseLoading?'disabled':''}>${remoteExerciseLoading?'Cargando…':'＋ Ampliar catálogo ilustrado'}</button>`)}
  <div class="exercise-library-banner"><div class="library-banner-mark">E<span>×</span></div><div><span class="orange-kicker">MOVEMENT DATABASE</span><h2>Encuentra tu siguiente movimiento.</h2><p>Biblioteca visual con grupos musculares, material, ejecución y progresión.</p></div><div class="library-banner-count"><strong>${catalog.length}</strong><span>EJERCICIOS</span></div></div>
  <div class="exercise-browser">
    <aside class="exercise-filters"><div class="filter-heading"><span>EXPLORAR</span><b>FILTROS</b></div><label class="exercise-search"><span>⌕</span><input id="exerciseSearchInput" type="search" value="${esc(exerciseQuery)}" placeholder="Buscar ejercicio…" autocomplete="off"></label>
      <div class="filter-section"><span class="filter-section-title">GRUPO MUSCULAR</span><div class="filter-category-list">${EXERCISE_CATEGORIES.map(c=>`<button class="filter-category ${exerciseMuscleFilter===c?'active':''}" data-action="exercise-filter" data-muscle="${c}"><span class="filter-cat-dot"></span>${c}<small>${c==='Todos'?catalog.length:catalog.filter(e=>normalizeMuscleLabel(e.muscle)===c).length}</small></button>`).join('')}</div></div>
      <div class="filter-select-group"><label for="exerciseEquipmentFilter">MATERIAL</label><select id="exerciseEquipmentFilter">${['Todos','Barra','Mancuernas','Máquina','Polea','Peso corporal','Kettlebell','Cardio'].map(x=>`<option value="${x}" ${exerciseEquipmentFilter===x?'selected':''}>${x}</option>`).join('')}</select></div>
      <div class="filter-select-group"><label for="exerciseDifficultyFilter">NIVEL</label><select id="exerciseDifficultyFilter">${['Todos','Principiante','Intermedio','Avanzado','No definida'].map(x=>`<option value="${x}" ${exerciseDifficultyFilter===x?'selected':''}>${x}</option>`).join('')}</select></div>
      <button class="filter-favorites ${exerciseOnlyFavorites?'active':''}" type="button" data-action="toggle-favorite-filter">${exerciseOnlyFavorites?'★':'☆'} Solo mis favoritos <b>${(state.favorites||[]).length}</b></button>
      <div class="filter-note"><span>ⓘ</span> Combina grupo muscular, material y nivel para encontrar la variante adecuada.</div><div class="source-note">${remoteExerciseCatalog.length?`Catálogo ilustrado ampliado con RepDB.`:'Biblioteca local disponible sin conexión.'}</div>
    </aside>
    <main class="exercise-results"><div class="exercise-results-head"><div><span class="orange-kicker">CATÁLOGO</span><h2>Ejercicios</h2><p id="exerciseCount">${items.length} movimientos disponibles</p></div><div class="exercise-view-controls"><span>ORDENAR</span><select id="exerciseSort"><option value="az" ${exerciseSortMode==='az'?'selected':''}>A–Z</option><option value="muscle" ${exerciseSortMode==='muscle'?'selected':''}>Grupo muscular</option><option value="favorites" ${exerciseSortMode==='favorites'?'selected':''}>Favoritos primero</option></select></div></div><div class="exercise-grid" id="exerciseGrid">${items.length?exerciseGridMarkup(items):empty('No hay resultados','Prueba con otro término o cambia los filtros.')}</div><div class="exercise-results-footer"><span>${catalog.length} ejercicios · ${catalog.filter(x=>x.videoUrl).length} vídeos en bucle</span><a href="https://repdb.co/" target="_blank" rel="nofollow noopener">Exercise data by RepDB (repdb.co)</a></div></main>
    <aside class="exercise-detail-column">${renderExerciseDetail(selected)}</aside>
  </div>`;
}
function openExerciseToRoutine(exerciseName){
  const ex=catalogExercises().find(x=>x.name===exerciseName)||EXERCISES[0];
  const options=state.routines.map(r=>`<option value="${esc(r.id)}">${esc(r.name)}</option>`).join('');
  openModal('Añadir ejercicio a una rutina',`<form data-form="exercise-to-routine" data-exercise="${esc(ex.name)}"><div class="routine-modal-intro"><span class="orange-kicker">AÑADIR MOVIMIENTO</span><p>${esc(ex.name)} · ${esc(ex.muscle)}</p></div><div class="form-grid"><div class="field full"><label>Rutina de destino</label><select name="routineId" required>${options||'<option value="">No hay rutinas guardadas</option>'}</select></div><div class="field"><label>Series</label><input name="sets" type="number" min="1" max="10" value="3" required></div><div class="field"><label>Repeticiones</label><input name="reps" value="8-12" required></div><div class="field"><label>Descanso (segundos)</label><input name="rest" type="number" min="0" max="600" value="90"></div></div>${state.routines.length?'':`<p class="notice info">Primero crea una rutina en “Mis rutinas” y después añade el ejercicio.</p>`}<div class="form-actions"><button type="button" class="btn btn-ghost" data-action="close-modal">Cancelar</button><button class="btn btn-primary" ${state.routines.length?'':'disabled'}>Añadir ejercicio</button></div></form>`);
}
function exerciseNameKey(value){
  return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,' ').replace(/\s+/g,' ').trim();
}
function workoutVideoToLocal(item){
  const es=item.translations?.es||{};
  const muscleMap={chest:'Pecho',shoulders:'Hombros',upperBack:'Espalda',lats:'Espalda',biceps:'Bíceps',triceps:'Tríceps',forearm:'Bíceps',traps:'Hombros',lowerBack:'Espalda',abs:'Core',obliques:'Core',glutes:'Glúteos',quads:'Piernas',hamstrings:'Piernas',calves:'Piernas',adductors:'Piernas',abductors:'Glúteos',hipFlexors:'Glúteos',itBand:'Piernas',plantar:'Piernas',palmar:'Bíceps',neck:'Hombros'};
  const equipmentMap={dumbbell:'Mancuernas',barbell:'Barra',bench:'Banco',cable:'Polea',machine:'Máquina',bodyweight:'Peso corporal',dipBars:'Paralelas',ezBar:'Barra Z',plate:'Discos',foamRoller:'Rodillo',lacrosseBall:'Pelota',ball:'Fitball',band:'Banda'};
  const equipment=(item.equipment||[]).map(x=>equipmentMap[x]||String(x).replace(/([a-z])([A-Z])/g,'$1 $2').trim()).join(' · ')||'Peso corporal';
  const cues=Array.isArray(es.cues)&&es.cues.length?es.cues:(item.cues||[]);
  const videoBase='https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/';
  const muscle=muscleMap[item.primaryMuscle]||'Funcional';
  const type=item.type==='isolation'?'Aislamiento':item.type==='mobility'?'Movilidad':item.type==='recovery'?'Recuperación':item.type==='compound'?'Fuerza':'Funcional';
  const difficulty=item.level==='beginner'?'Principiante':item.level==='advanced'?'Avanzado':'Intermedio';
  return {id:`workout-free-${item.id}`,name:es.name||item.name,nameEn:item.name,muscle,equipment,type,difficulty,tips:cues[0]||'Realiza el movimiento con control.',errors:'Evita compensaciones y utiliza un rango que puedas controlar.',description:cues.join(' '),instructions:cues,videoUrl:new URL(item.video.path,videoBase).href,videoDurationSec:item.video.durationSec,videoSource:'Workout Free Videos · CC0',source:'Workout Free Videos'};
}
function observeExerciseVideos(root=document){
 const videos=[...root.querySelectorAll('video[data-video-src]:not([data-observed])')];
 videos.forEach(v=>{
  v.dataset.observed='1';v.muted=true;v.defaultMuted=true;v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');v.setAttribute('autoplay','');v.loop=true;v.preload='metadata';
  const activate=()=>{if(!v.isConnected)return;if(!v.src){v.src=v.dataset.videoSrc;v.load();}const p=v.play();if(p&&p.catch)p.catch(()=>{v.closest('.exercise-video-demo')?.classList.add('video-tap-to-play');});};
  v.addEventListener('canplay',()=>v.closest('.exercise-video-demo')?.classList.remove('video-tap-to-play'),{once:true});
  v.addEventListener('error',()=>{v.closest('.exercise-video-demo')?.classList.add('video-unavailable');},{once:true});
  if('IntersectionObserver' in window){
   if(!exerciseVideoObserver)exerciseVideoObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{const el=entry.target;if(entry.isIntersecting){if(!el.src){el.src=el.dataset.videoSrc;el.load();}el.play().catch(()=>el.closest('.exercise-video-demo')?.classList.add('video-tap-to-play'));}else el.pause();}),{rootMargin:'260px 0px'});
   exerciseVideoObserver.observe(v);
  }else activate();
 });
}
async function loadExtendedExerciseCatalog(){
   if(remoteExerciseLoading)return;remoteExerciseLoading=true;render();
   try{
     const [repResult,videoResult]=await Promise.allSettled([
       fetch('https://raw.githubusercontent.com/RepDB/exercise-dataset/240f80216db18050f19d9cd8402ca126476d2b96/exercises.json',{cache:'force-cache'}).then(r=>{if(!r.ok)throw new Error('RepDB HTTP '+r.status);return r.json();}),
       fetch('https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/data/exercises.json',{cache:'force-cache'}).then(r=>{if(!r.ok)throw new Error('Vídeos HTTP '+r.status);return r.json();})
     ]);
     const repData=repResult.status==='fulfilled'?repResult.value:null;
     const videoData=videoResult.status==='fulfilled'?videoResult.value:null;
     const repItems=Array.isArray(repData?.exercises)?repData.exercises.map(remoteExerciseToLocal).filter(x=>x.name):[];
     const existingNames=new Set(EXERCISES.map(x=>exerciseNameKey(x.name)));
     const remoteNames=new Set();
     remoteExerciseCatalog=repItems.filter(x=>{const key=exerciseNameKey(x.name);if(!key||existingNames.has(key)||remoteNames.has(key))return false;remoteNames.add(key);return true;});
     const aliases={'overhead press':['press militar con barra'],'lat pulldown':['jalon al pecho'],'leg press':['prensa de piernas'],'seated cable row':['remo sentado'],'barbell hip thrust':['hip thrust'],'barbell back squat':['sentadilla'],'wide grip pull up':['dominadas'],'standing calf raise':['elevacion de gemelos de pie']};
     for(const raw of (Array.isArray(videoData)?videoData:[])){
       const v=workoutVideoToLocal(raw),keys=[exerciseNameKey(raw.name),exerciseNameKey(raw.translations?.es?.name)];
       let match=[...EXERCISES,...remoteExerciseCatalog].find(x=>keys.includes(exerciseNameKey(x.name))||keys.includes(exerciseNameKey(x.nameEn)));
       if(!match){const targets=aliases[exerciseNameKey(raw.name)]||[];if(targets.length)match=EXERCISES.find(x=>targets.includes(exerciseNameKey(x.name)));}
       if(match){match.videoUrl=v.videoUrl;match.videoDurationSec=v.videoDurationSec;match.videoSource=v.videoSource;}
       else if(!remoteNames.has(exerciseNameKey(v.name))&&!existingNames.has(exerciseNameKey(v.name))){remoteExerciseCatalog.push(v);remoteNames.add(exerciseNameKey(v.name));}
     }
     if(!remoteExerciseCatalog.length&&repResult.status==='rejected'&&videoResult.status==='rejected')throw new Error('No se pudo conectar con las bibliotecas gratuitas.');
     const videoCount=[...EXERCISES,...remoteExerciseCatalog].filter(x=>x.videoUrl).length;
     toast('Biblioteca cargada: '+catalogExercises().length+' ejercicios · '+videoCount+' con vídeo.');
     console.info('EMERITO exercise sources:',repResult.status==='fulfilled'?'RepDB 708':'RepDB no disponible',videoResult.status==='fulfilled'?'57 vídeos CC0':'vídeos no disponibles');
   }catch(err){console.warn('No se pudo ampliar la biblioteca',err);toast('No se pudo cargar una o varias bibliotecas. Revisa la conexión.');}
   finally{remoteExerciseLoading=false;render();}
}

function newRoutineModal(existing=null){const isEdit=!!existing;openModal(isEdit?'Editar rutina':'Crear rutina',`<form data-form="routine" data-id="${existing?.id||''}"><div class="form-grid">${field('Nombre','name','text',existing?.name||'',{attrs:'required'})}${field('Categoría','category','text',existing?.category||'Fuerza · Personalizada')}${field('Descripción','description','textarea',existing?.description||'',{full:true})}${field('Ejercicio','exercise','select',existing?.exercises?.[0]?.name||EXERCISES[0].name,{options:EXERCISES.map(e=>({value:e.name,label:`${e.name} · ${e.muscle}`}))})}${field('Series','sets','number',existing?.exercises?.[0]?.sets||3,{attrs:'min="1" max="10"'})}${field('Repeticiones / objetivo','reps','text',existing?.exercises?.[0]?.reps||10)}${field('Descanso (segundos)','rest','number',existing?.exercises?.[0]?.rest??90,{attrs:'min="0" max="600"'})}</div><p class="help">${isEdit?'En esta edición se actualizan nombre, categoría y descripción. Para añadir más ejercicios utiliza “Añadir ejercicio” desde el detalle de la rutina.':'Se creará la rutina con el primer ejercicio. Podrás añadir más ejercicios después.'}</p><div class="form-actions"><button type="button" class="btn btn-ghost" data-action="close-modal">Cancelar</button>${isEdit?`<button type="button" class="btn btn-danger" data-action="delete-routine" data-id="${esc(existing.id)}">Eliminar rutina</button>`:''}<button class="btn btn-primary">${isEdit?'Guardar cambios':'Crear rutina'}</button></div></form>`);}
function addExerciseModal(routineId=null, session=false){openModal('Añadir ejercicio',`<form data-form="addexercise" data-routine="${routineId||''}" data-session="${session?'1':'0'}"><div class="form-grid">${field('Ejercicio','name','select',EXERCISES[0].name,{options:EXERCISES.map(e=>({value:e.name,label:`${e.name} · ${e.muscle}`}))})}${field('Series','sets','number',3,{attrs:'min="1" max="10"'})}${field('Repeticiones / objetivo','reps','text',10)}${field('Descanso (segundos)','rest','number',90,{attrs:'min="0" max="600"'})}</div><div class="form-actions"><button type="button" class="btn btn-ghost" data-action="close-modal">Cancelar</button><button class="btn btn-primary">Añadir</button></div></form>`);}
function libraryModal(){openModal('Biblioteca de ejercicios',`<input class="inline-input" id="librarySearch" placeholder="Buscar por ejercicio, músculo o material…"><div id="libraryResults" class="list" style="margin-top:13px;max-height:55vh;overflow:auto">${libraryItems(EXERCISES)}</div>`);}
function libraryItems(items){return items.map(e=>`<div class="list-row"><div class="list-main"><span class="list-icon">◉</span><div><strong>${esc(e.name)}</strong><small>${esc(e.muscle)} · ${esc(e.equipment)} · ${esc(e.type)}</small><small>${esc(e.tips)}</small></div></div><button class="btn btn-small" data-action="exercise-info" data-id="${esc(e.name)}">Ver</button></div>`).join('');}
function routineDetailModal(r){openModal(esc(r.name),`<p class="muted" style="font-size:11px">${esc(r.description||'')}</p><div class="list">${r.exercises.map(e=>`<div class="list-row"><div><strong>${esc(e.name)}</strong><small class="muted">${esc(e.muscle)} · ${e.sets} × ${e.reps} · ${e.rest||0}s</small></div></div>`).join('')}</div><div class="form-actions"><button class="btn btn-ghost" data-action="close-modal">Cerrar</button><button class="btn" data-action="add-routine-exercise" data-id="${esc(r.id)}">＋ Añadir ejercicio</button><button class="btn btn-primary" data-action="start-routine" data-id="${esc(r.id)}">Iniciar</button></div>`);}

function startSession(routine=null){if(state.activeSession){go('entrenar');toast('Ya tienes una sesión en curso.');return;}const exercises=(routine?.exercises||[]).map(e=>({name:e.name,muscle:e.muscle||'General',targetSets:number(e.sets,3),targetReps:e.reps??10,rest:number(e.rest,90),sets:Array.from({length:number(e.sets,3)},()=>({weight:suggestedWeight(e.name)||'',reps:'',done:false}))}));state.activeSession={id:uid(),routineId:routine?.id||null,name:routine?.name||'Sesión libre',date:todayISO(),startedAt:new Date().toISOString(),startedAtMs:Date.now(),exercises};persist().then(()=>{closeModal();go('entrenar');toast('Sesión iniciada.');});}
async function logSet(ei,si){const set=state.activeSession?.exercises[ei]?.sets[si];if(!set)return;const row=$(`.set-row[data-e="${ei}"][data-s="${si}"]`);const inputs=row?$$('input',row):[];const weight=number(inputs[0]?.value,0),reps=number(inputs[1]?.value,0);if(reps<=0){toast('Introduce las repeticiones realizadas.');return;}set.weight=weight;set.reps=reps;set.done=true;set.loggedAt=new Date().toISOString();await persist();render();toast('Serie guardada.');}
async function finishSession(){const s=state.activeSession;if(!s)return;const stats=calculateWorkoutStats(s);const w={id:uid(),routineId:s.routineId,name:s.name,date:s.date,startedAt:s.startedAt,endedAt:new Date().toISOString(),duration:Math.floor((Date.now()-s.startedAtMs)/1000),exercises:s.exercises.map(e=>({...e,sets:e.sets.map(x=>({...x}))})),sets:stats.sets,volume:round(stats.volume,1)};state.workouts.push(w);state.activeSession=null;await persist();stopTimer();go('entrenar');toast(`Sesión guardada: ${stats.sets} series completadas.`);}
function stopTimer(){clearInterval(timerInterval);timerInterval=null;timerRemaining=0;}
function startTimer(seconds){stopTimer();timerRemaining=number(seconds,90);updateTimerDisplay();timerInterval=setInterval(()=>{timerRemaining--;updateTimerDisplay();if(timerRemaining<=0){stopTimer();toast('Descanso terminado.');}},1000);}
function updateTimerDisplay(){const el=$('#timerDisplay');if(el)el.textContent=`${String(Math.floor(timerRemaining/60)).padStart(2,'0')}:${String(timerRemaining%60).padStart(2,'0')}`;}

// Click actions
$('#mainNav').addEventListener('click',e=>{const b=e.target.closest('[data-page]');if(b)go(b.dataset.page);});
document.addEventListener('click',async e=>{
  const page=e.target.closest('[data-page]');if(page&&!e.target.closest('#mainNav')){go(page.dataset.page);return;}
  const b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action,id=b.dataset.id;
  if(a==='close-modal'){closeModal();return;}if(a==='backdrop-close'&&e.target===b){closeModal();return;}
  if(a==='start-choose'){go('entrenar');return;}if(a==='start-free'){startSession(null);return;}if(a==='start-routine'){const r=state.routines.find(x=>x.id===id);if(r)startSession(r);return;}
  if(a==='finish-session'){if(confirm('¿Finalizar y guardar esta sesión?'))finishSession();return;}
  if(a==='log-set'){logSet(number(b.dataset.e),number(b.dataset.s));return;}
  if(a==='add-set'){const ex=state.activeSession?.exercises[number(b.dataset.e)];if(ex){ex.sets.push({weight:'',reps:'',done:false});await persist();render();}return;}
  if(a==='remove-exercise'){const idx=number(b.dataset.e);if(confirm('¿Quitar este ejercicio de la sesión?')){state.activeSession.exercises.splice(idx,1);await persist();render();}return;}
  if(a==='add-session-exercise'){addExerciseModal(null,true);return;}
  if(a==='start-timer'){startTimer(number(b.dataset.seconds,90));return;}if(a==='stop-timer'){stopTimer();updateTimerDisplay();return;}
  if(a==='new-routine'){newRoutineModal();return;}if(a==='edit-routine'){const r=state.routines.find(x=>x.id===id);if(r)newRoutineModal(r);return;}if(a==='routine-detail'){const r=state.routines.find(x=>x.id===id);if(r)routineDetailModal(r);return;}
  if(a==='delete-routine'){if(confirm('¿Eliminar esta rutina?')){state.routines=state.routines.filter(x=>x.id!==id);await persist();closeModal();go('rutinas');toast('Rutina eliminada.');}return;}
  if(a==='add-routine-exercise'){addExerciseModal(id,false);return;}
  if(a==='open-library'){go('ejercicios');return;}if(a==='new-custom-exercise'){newCustomExerciseModal();return;}if(a==='exercise-info'){const ex=EXERCISES.find(x=>x.name===id);if(ex)openModal(esc(ex.name),`<div class="list"><div class="list-row"><span class="muted">Músculo</span><strong>${esc(ex.muscle)}</strong></div><div class="list-row"><span class="muted">Material</span><strong>${esc(ex.equipment)}</strong></div><div class="list-row"><span class="muted">Tipo</span><strong>${esc(ex.type)}</strong></div></div><div class="divider"></div><strong style="font-size:12px">Indicaciones</strong><p class="muted" style="font-size:11px;line-height:1.6">${esc(ex.tips)}</p><strong style="font-size:12px">Errores frecuentes</strong><p class="muted" style="font-size:11px;line-height:1.6">${esc(ex.errors)}</p>`);return;}
  if(a==='add-weight'){addWeightModal();return;}if(a==='add-measurement'){addMeasurementModal();return;}if(a==='delete-weight'){if(confirm('¿Eliminar esta medición?')){state.weightLogs=state.weightLogs.filter(x=>x.id!==id);await persist();render();toast('Medición eliminada.');}return;}
  if(a==='add-recovery'){addRecoveryModal();return;}if(a==='add-meal'){addMealModal();return;}if(a==='nutrition-targets'){nutritionTargetsModal();return;}if(a==='add-water'){addWaterModal();return;}if(a==='delete-meal'){state.nutrition.entries=state.nutrition.entries.filter(x=>x.id!==id);await persist();render();toast('Registro eliminado.');return;}
  if(a==='add-test'){addTestModal();return;}if(a==='manage-tests'){manageTestsModal();return;}if(a==='delete-test-def'){if(confirm('¿Eliminar esta prueba y sus registros?')){state.testDefinitions=state.testDefinitions.filter(x=>x.id!==id);state.testLogs=state.testLogs.filter(x=>x.testId!==id);await persist();manageTestsModal();}return;}
  if(a==='save-profile-open'){profileModal();return;}
  if(a==='export-data'){const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=`emerito-training-backup-${todayISO()}.json`;link.click();URL.revokeObjectURL(url);toast('Copia de seguridad exportada.');return;}
  if(a==='reset-data'){if(confirm('Esto elimina los datos guardados en este navegador. Exporta una copia antes si deseas conservarlos. ¿Continuar?')){state=structuredClone(DEFAULT);await persist();go('inicio');toast('Aplicación restablecida.');}return;}
  if(a==='weekly-summary'){const thisWeek=state.workouts.filter(w=>inThisWeek(w.date));const sets=thisWeek.reduce((a,w)=>a+calculateWorkoutStats(w).sets,0);const vol=thisWeek.reduce((a,w)=>a+calculateWorkoutStats(w).volume,0);openModal('Resumen semanal',`<div class="metric-grid"><div class="metric-box"><small>Sesiones</small><strong>${thisWeek.length}</strong></div><div class="metric-box"><small>Series registradas</small><strong>${sets}</strong></div><div class="metric-box"><small>Volumen externo</small><strong>${Math.round(vol).toLocaleString('es-ES')} kg</strong></div></div><p class="muted" style="font-size:11px;line-height:1.6;margin-top:16px">El volumen es la suma de carga × repeticiones de las series completadas que tienen peso registrado. No incluye adecuadamente ejercicios de peso corporal o tiempo.</p><div class="form-actions"><button class="btn btn-primary" data-action="close-modal">Cerrar</button></div>`);return;}
  if(a==='ask-assistant'){const q=b.dataset.question;const el=$('#assistantAnswer');if(el)el.innerHTML=`<div class="assistant-message"><div class="assistant-icon">✳</div><div><strong>${esc(q)}</strong><p>${esc(buildInsights().map(x=>`${x[0]}: ${x[1]}`).join(' '))}</p></div></div>`;return;}
});

document.addEventListener('input',e=>{
  if(e.target.matches('[data-set-field]')){const {e:ei,s:si,setField}=e.target.dataset;const set=state.activeSession?.exercises[number(ei)]?.sets[number(si)];if(set){set[ e.target.dataset.setField ]=e.target.value;persist();}}
  if(e.target.id==='librarySearch'){const q=e.target.value.toLowerCase();const res=$('#libraryResults');if(res)res.innerHTML=libraryItems(EXERCISES.filter(x=>`${x.name} ${x.muscle} ${x.equipment} ${x.type}`.toLowerCase().includes(q)));}
});

document.addEventListener('submit',async e=>{
  const form=e.target.closest('form[data-form]');if(!form)return;e.preventDefault();const data=Object.fromEntries(new FormData(form).entries());const type=form.dataset.form;
  if(type==='weight'){state.weightLogs.push({id:uid(),date:data.date,weight:number(data.weight),note:data.note});state.weightLogs.sort((a,b)=>a.date.localeCompare(b.date));await persist();closeModal();go('progreso');toast('Peso registrado.');}
  if(type==='measurement'){state.measurements.push({id:uid(),date:data.date,waist:number(data.waist)||null,chest:number(data.chest)||null,arm:number(data.arm)||null,thigh:number(data.thigh)||null,bodyFat:number(data.bodyFat)||null,note:data.note});state.measurements.sort((a,b)=>a.date.localeCompare(b.date));await persist();closeModal();go('progreso');toast('Medidas guardadas.');}
  if(type==='recovery'){state.recoveryLogs.push({id:uid(),date:data.date,sleep:number(data.sleep),quality:number(data.quality),fatigue:number(data.fatigue),soreness:number(data.soreness),energy:number(data.energy),note:data.note});state.recoveryLogs.sort((a,b)=>a.date.localeCompare(b.date));await persist();closeModal();go('recuperacion');toast('Recuperación registrada.');}
  if(type==='meal'){state.nutrition.entries.push({id:uid(),date:data.date,name:data.name,calories:number(data.calories),protein:number(data.protein),carbs:number(data.carbs),fats:number(data.fats),water:number(data.water),note:data.note});await persist();closeModal();go('nutricion');toast('Comida registrada.');}
  if(type==='targets'){state.nutrition.targets={calories:number(data.calories),protein:number(data.protein),carbs:number(data.carbs),fats:number(data.fats),water:number(data.water)};await persist();closeModal();render();toast('Objetivos actualizados.');}
  if(type==='water'){state.nutrition.entries.push({id:uid(),date:data.date,name:'Agua',calories:0,protein:0,carbs:0,fats:0,water:number(data.water),note:''});await persist();closeModal();go('nutricion');toast('Agua registrada.');}
  if(type==='test'){state.testLogs.push({id:uid(),testId:data.testId,date:data.date,value:data.value,note:data.note});await persist();closeModal();go('bombero');toast('Marca registrada.');}
  if(type==='newtest'){state.testDefinitions.push({id:uid(),name:data.name,unit:data.unit,category:data.category,goal:data.goal});await persist();manageTestsModal();toast('Prueba añadida.');}
  if(type==='profile'){state.profile={...state.profile,name:data.name,age:number(data.age),height:number(data.height),currentWeight:number(data.currentWeight),daysPerWeek:number(data.daysPerWeek),workSchedule:data.workSchedule,goal:data.goal,notes:data.notes};await persist();closeModal();render();toast('Perfil actualizado.');}
  if(type==='coach-settings'){state.preferences={...state.preferences,coachAccessToken:String(data.coachAccessToken||'').trim()};await persist();render();toast('Configuración del coach guardada.');}
  if(type==='custom-exercise'){const name=String(data.name||'').trim();if(!name){toast('Escribe un nombre para el ejercicio.');return;}if(catalogExercises().some(x=>x.name.toLowerCase()===name.toLowerCase())){toast('Ya existe un ejercicio con ese nombre.');return;}state.customExercises=Array.isArray(state.customExercises)?state.customExercises:[];state.customExercises.push({id:`custom-${uid()}`,name,muscle:data.muscle,equipment:data.equipment||'No especificado',type:data.type||'Fuerza',difficulty:data.difficulty||'Principiante',tips:data.tips||'Movimiento controlado.',errors:data.errors||'Evita compensaciones.'});await persist();closeModal();go('ejercicios');toast('Ejercicio añadido a tu biblioteca.');}
  if(type==='routine'){const id=form.dataset.id;if(id){const r=state.routines.find(x=>x.id===id);if(r){r.name=data.name;r.category=data.category;r.description=data.description;}}else state.routines.push({id:uid(),name:data.name,category:data.category,description:data.description,exercises:[]});await persist();closeModal();go('rutinas');toast(id?'Rutina actualizada.':'Rutina creada. Añade ahora sus ejercicios.');}
  if(type==='addexercise'){const ex=catalogExercises().find(x=>x.name===data.name)||{name:data.name,muscle:'General'};const item={name:ex.name,muscle:ex.muscle,sets:number(data.sets,3),reps:data.reps,rest:number(data.rest,90)};if(form.dataset.session==='1'&&state.activeSession){state.activeSession.exercises.push({...item,targetSets:item.sets,targetReps:item.reps,sets:Array.from({length:item.sets},()=>({weight:'',reps:'',done:false}))});await persist();closeModal();go('entrenar');}else{const r=state.routines.find(x=>x.id===form.dataset.routine);if(r){r.exercises.push(item);await persist();closeModal();routineDetailModal(r);toast('Ejercicio añadido.');}}}
});

document.addEventListener('input',e=>{if(e.target.matches('[data-exercise-search]')){const form=e.target.closest('form');const select=form?.querySelector('select[name="name"]');if(!select)return;const q=e.target.value.toLocaleLowerCase('es');let first=null;for(const opt of select.options){const show=opt.textContent.toLocaleLowerCase('es').includes(q);opt.hidden=!show;if(show&&!first)first=opt;}if(first)select.value=first.value;}});
document.addEventListener('change',async e=>{
  if(e.target.id==='photoInput'&&e.target.files?.[0]){const file=e.target.files[0];if(!file.type.startsWith('image/')){toast('Selecciona una imagen.');return;}try{const data=await compressImage(file);state.photos.push({id:uid(),date:todayISO(),data});await persist();go('progreso');toast('Fotografía guardada en este dispositivo.');}catch(err){toast('No se pudo procesar la fotografía.');}}
  if(e.target.id==='importInput'&&e.target.files?.[0]){try{const imported=JSON.parse(await e.target.files[0].text());if(!imported||!imported.profile||!Array.isArray(imported.routines))throw new Error('Formato no válido');if(confirm('Importar sustituirá los datos actuales. ¿Continuar?')){state=mergeDefaults(imported);await persist();go('inicio');toast('Copia restaurada.');}}catch(err){toast('Archivo de copia no válido.');}e.target.value='';}
});
function compressImage(file){return new Promise((resolve,reject)=>{const img=new Image();const url=URL.createObjectURL(file);img.onload=()=>{const scale=Math.min(1,1400/Math.max(img.width,img.height));const canvas=document.createElement('canvas');canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0,canvas.width,canvas.height);URL.revokeObjectURL(url);resolve(canvas.toDataURL('image/jpeg',.72));};img.onerror=reject;img.src=url;});}

$('#mobileMenu').addEventListener('click',()=>$('#sidebar').classList.toggle('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});

(async()=>{state=await loadState();if(state.activeSession&&!state.activeSession.startedAtMs)state.activeSession.startedAtMs=Date.now();const initialPage=location.hash.replace(/^#/,'').split('?')[0];if(pageTitle(initialPage)!=='Resumen'||initialPage==='inicio')currentPage=initialPage||'inicio';render();})();
window.addEventListener('popstate',()=>{const page=location.hash.replace(/^#/,'').split('?')[0];if(pageTitle(page)!=='Resumen'||page==='inicio'){currentPage=page||'inicio';render();}});

/* v2 additions */
/* EMERITO TRAINING — Design & coaching upgrade v2 */

/* Keep existing IndexedDB/local data, adding a persistent coaching conversation. */
function mergeDefaults(saved){
  const base=structuredClone(DEFAULT);
  return {...base,...saved,
    profile:{...base.profile,...saved.profile},
    nutrition:{...base.nutrition,...saved.nutrition,targets:{...base.nutrition.targets,...(saved.nutrition?.targets||{})}},
    preferences:{...base.preferences,...saved.preferences},
    routines:Array.isArray(saved.routines)?saved.routines:base.routines,
    workouts:Array.isArray(saved.workouts)?saved.workouts:[],
    weightLogs:Array.isArray(saved.weightLogs)?saved.weightLogs:[],
    measurements:Array.isArray(saved.measurements)?saved.measurements:[],
    photos:Array.isArray(saved.photos)?saved.photos:[],
    recoveryLogs:Array.isArray(saved.recoveryLogs)?saved.recoveryLogs:[],
    testDefinitions:Array.isArray(saved.testDefinitions)?saved.testDefinitions:base.testDefinitions,
    testLogs:Array.isArray(saved.testLogs)?saved.testLogs:[],
    coachMessages:Array.isArray(saved.coachMessages)?saved.coachMessages:[],
    favorites:Array.isArray(saved.favorites)?saved.favorites:[],
    customExercises:Array.isArray(saved.customExercises)?saved.customExercises:[]
  };
}

function repBounds(value){
  const s=String(value??'8-12').replace(/\s/g,'');
  const m=s.match(/(\d+)\s*[-–]\s*(\d+)/);
  if(m)return {min:number(m[1],8),max:number(m[2],12)};
  const n=number(s,10);return {min:n,max:n};
}
function lastExerciseRecord(name){
  const list=[...state.workouts].sort((a,b)=>String(b.endedAt||b.startedAt||b.date).localeCompare(String(a.endedAt||a.startedAt||a.date)));
  for(const w of list){const ex=(w.exercises||[]).find(x=>x.name===name);if(ex){const sets=(ex.sets||[]).filter(s=>s.done);if(sets.length)return {date:w.date,sets,workout:w};}}
  return null;
}
function latestReadiness(){return [...(state.recoveryLogs||[])].sort((a,b)=>String(b.date).localeCompare(String(a.date)))[0]||null;}
function readinessLevel(){
  const r=latestReadiness();if(!r)return {level:'unknown',label:'Sin datos de recuperación',detail:'Registra sueño y fatiga para contextualizar la intensidad.'};
  if(number(r.fatigue)>=8||number(r.soreness)>=8||number(r.sleep)<5)return {level:'low',label:'Recuperación baja',detail:`Sueño ${r.sleep} h · fatiga ${r.fatigue}/10 · molestias ${r.soreness}/10. No busques récords hoy.`};
  if(number(r.fatigue)>=6||number(r.soreness)>=6||number(r.sleep)<6.5)return {level:'mid',label:'Recuperación intermedia',detail:`Sueño ${r.sleep} h · fatiga ${r.fatigue}/10. Mantén cargas y valora reducir una serie si el calentamiento se siente pesado.`};
  return {level:'good',label:'Preparación razonable',detail:`Último registro: ${r.sleep} h de sueño · fatiga ${r.fatigue}/10. Confirma con el calentamiento y la técnica.`};
}
function coachRecommendation(ex){
  const range=repBounds(ex.targetReps??ex.reps??'8-12');
  const last=lastExerciseRecord(ex.name);
  const ready=readinessLevel();
  if(!last)return {tag:'Primera referencia',title:'Encuentra una carga de trabajo',body:`Haz series de aproximación y elige un peso con el que puedas completar ${range.min}–${range.max} repeticiones dejando unas 2–3 repeticiones en reserva (RIR). No hay un peso previo registrado, así que no voy a inventarlo.`,weight:'—',action:'Calibrar carga'};
  const weights=last.sets.map(s=>number(s.weight)).filter(v=>v>0);
  const meanWeight=weights.length?weights.reduce((a,b)=>a+b,0)/weights.length:0;
  const allTop=last.sets.length>=Math.min(2,number(ex.targetSets,3))&&last.sets.every(s=>number(s.reps)>=range.max);
  const rirKnown=last.sets.every(s=>s.rir!==undefined&&s.rir!==''&&Number.isFinite(Number(s.rir)));
  const rirAvg=rirKnown?last.sets.reduce((a,s)=>a+number(s.rir),0)/last.sets.length:null;
  const below=last.sets.some(s=>number(s.reps)<range.min);
  if(ready.level==='low')return {tag:'Prioriza recuperación',title:'No subas la carga hoy',body:`La última sesión fue ${fmtDate(last.date)} con ${meanWeight?`${round(meanWeight,1)} kg de media`:'carga no registrada'}. Tu último control indica recuperación baja. Haz un calentamiento progresivo; si sigues fatigado, reduce el volumen o pospón el trabajo intenso.`,weight:meanWeight?`${round(meanWeight,1)} kg`:'—',action:'Mantener o reducir'};
  if(below)return {tag:'Consolidar técnica',title:'Mantén o reduce ligeramente',body:`En la última sesión hubo series por debajo del mínimo (${range.min} reps). Repite con técnica estable; si vuelve a ocurrir, baja aproximadamente un 2,5–5% y reconstruye desde el rango inferior.`,weight:meanWeight?`${round(meanWeight,1)} kg`:'—',action:'No aumentar'};
  if(allTop&&rirKnown&&rirAvg>=2&&ready.level==='good'){
    const increment=/pierna|sentadilla|prensa|peso muerto|hip thrust/i.test(ex.muscle+' '+ex.name)?0.05:0.025;
    const next=meanWeight?Math.round((meanWeight*(1+increment))*2)/2:0;
    return {tag:'Progresión posible',title:'Puedes probar un pequeño aumento',body:`La última vez completaste el extremo alto (${range.max} reps) en todas las series y registraste RIR medio ${round(rirAvg,1)}. Prueba un incremento pequeño (${Math.round(increment*100)}%) solo si el calentamiento y la técnica se mantienen. Si cae por debajo del rango, vuelve a la carga anterior.`,weight:next?`${next} kg aprox.`:'—',action:'Subir gradualmente'};
  }
  if(allTop&&!rirKnown)return {tag:'Falta RIR',title:'Repite la carga y registra el esfuerzo',body:`Completaste ${range.max} reps en todas las series, pero no anotaste RIR. Repite la carga una vez más y registra cuántas repeticiones te quedaban. Si fueron 2 o más y la técnica fue sólida, la próxima progresión puede ser pequeña.`,weight:meanWeight?`${round(meanWeight,1)} kg`:'—',action:'Confirmar esfuerzo'};
  return {tag:'Progresión doble',title:'Mantén el peso y suma repeticiones',body:`Tu última carga media fue ${meanWeight?`${round(meanWeight,1)} kg`: 'sin dato de carga'}. Mantén esa carga e intenta añadir 1 repetición en alguna serie sin salirte de la técnica. Cuando alcances ${range.max} en todas las series con unas 2 repeticiones en reserva, reevalúa el aumento.`,weight:meanWeight?`${round(meanWeight,1)} kg`:'—',action:'Sumar repeticiones'};
}
function sessionRecommendation(ex){
  const done=ex.sets.filter(s=>s.done);
  const plan=coachRecommendation(ex);
  if(!done.length)return plan;
  const bounds=repBounds(ex.targetReps??ex.reps??'8-12');
  const last=done.at(-1);
  if(last.rir!==undefined&&last.rir!==''&&number(last.rir)<=1)return {tag:'Esfuerzo alto',title:'No aumentes el peso en la siguiente serie',body:`Has marcado RIR ${number(last.rir)}. Mantén la carga solo si puedes conservar el recorrido y la técnica; si se deteriora, reduce peso o termina la serie.`,weight:last.weight?`${last.weight} kg`:'—',action:'Mantener / revisar'};
  if(number(last.reps)<bounds.min)return {tag:'Ajuste de serie',title:'Prioriza el rango y la técnica',body:`Has registrado ${last.reps} reps; el objetivo empieza en ${bounds.min}. No añadas peso. Descansa el tiempo previsto y, si vuelve a pasar, reduce un poco la carga.`,weight:last.weight?`${last.weight} kg`:'—',action:'No aumentar'};
  return {tag:'Sesión en curso',title:'Sigue con el objetivo previsto',body:`Llevas ${done.length} serie(s) registrada(s). Mantén el movimiento controlado y anota RIR. No hace falta forzar repeticiones si cambia la técnica.`,weight:last.weight?`${last.weight} kg`:'—',action:'Continuar'};
}
function movementType(name){
  const n=String(name).toLowerCase();
  if(/sentadilla|prensa|step|zancada/.test(n))return 'squat';
  if(/press|flexion|fondos/.test(n))return 'press';
  if(/remo|jalon|dominada|face pull/.test(n))return 'pull';
  if(/peso muerto|hip thrust|puente/.test(n))return 'hinge';
  if(/curl|extension|elevaciones/.test(n))return 'arms';
  if(/carrera|intervalo|ergometro|farmer/.test(n))return 'cardio';
  return 'general';
}
function exerciseDemo(ex){
  const type=movementType(ex.name);
  const svg={
    squat:`<svg viewBox="0 0 420 230" role="img" aria-label="Ilustración animada orientativa de sentadilla"><defs><linearGradient id="dglow" x1="0" x2="1"><stop stop-color="#ff4354"/><stop offset="1" stop-color="#ff8a65"/></linearGradient></defs><path class="demo-floor" d="M28 193H392"/><g class="demo-squat-figure"><circle class="demo-head" cx="210" cy="47" r="17"/><path class="demo-torso" d="M210 68 L210 126"/><path class="demo-arm" d="M210 81 L166 87 L142 77 M210 81 L254 87 L278 77"/><path class="demo-leg demo-leg-a" d="M210 126 L175 178 L146 185"/><path class="demo-leg demo-leg-b" d="M210 126 L245 178 L274 185"/><path class="demo-bar" d="M145 66H275"/><path class="demo-plate" d="M145 54V78 M275 54V78"/></g><path class="demo-arrow" d="M338 90V145 M327 134L338 146L349 134"/></svg>`,
    press:`<svg viewBox="0 0 420 230" role="img" aria-label="Ilustración animada orientativa de press"><path class="demo-floor" d="M28 190H392"/><path class="demo-bench" d="M105 155H315L335 184H90Z"/><path class="demo-torso" d="M120 144 Q180 116 255 145"/><circle class="demo-head" cx="104" cy="137" r="15"/><g class="demo-bar-group"><path class="demo-bar" d="M145 72H282"/><path class="demo-plate" d="M145 55V89 M282 55V89"/><path class="demo-arm" d="M165 142L166 84 M260 142L260 84"/></g><path class="demo-arrow" d="M340 143V77 M329 88L340 76L351 88"/></svg>`,
    pull:`<svg viewBox="0 0 420 230" role="img" aria-label="Ilustración animada orientativa de remo o jalón"><path class="demo-floor" d="M28 190H392"/><path class="demo-machine" d="M320 35V190 M320 35H365"/><circle class="demo-head" cx="155" cy="78" r="15"/><path class="demo-torso" d="M155 95L170 150"/><path class="demo-leg" d="M170 150L120 184 M170 150L220 184"/><path class="demo-cable" d="M320 54L235 82"/><g class="demo-handle"><path class="demo-arm" d="M160 111L225 87L245 83"/><path class="demo-bar" d="M236 72V95"/></g><path class="demo-arrow" d="M290 110L250 110 M261 99L249 110L261 121"/></svg>`,
    hinge:`<svg viewBox="0 0 420 230" role="img" aria-label="Ilustración animada orientativa de bisagra de cadera"><path class="demo-floor" d="M28 190H392"/><circle class="demo-head" cx="224" cy="52" r="16"/><g class="demo-hinge-figure"><path class="demo-torso" d="M215 72L175 124"/><path class="demo-arm" d="M205 86L175 137L155 160"/><path class="demo-leg" d="M175 124L190 185 M175 124L240 185"/><path class="demo-bar" d="M145 158H190"/><path class="demo-plate" d="M145 147V169 M190 147V169"/></g><path class="demo-arrow" d="M300 75Q348 110 300 145"/></svg>`,
    arms:`<svg viewBox="0 0 420 230" role="img" aria-label="Ilustración animada orientativa de ejercicio de brazos"><path class="demo-floor" d="M28 190H392"/><circle class="demo-head" cx="205" cy="45" r="16"/><path class="demo-torso" d="M205 64V145"/><path class="demo-leg" d="M205 145L175 187 M205 145L235 187"/><path class="demo-arm demo-arm-left" d="M205 80L165 112L150 150"/><path class="demo-arm demo-arm-right" d="M205 80L245 112L260 150"/><g class="demo-weight"><path class="demo-bar" d="M138 148H162 M248 148H272"/><circle class="demo-plate" cx="138" cy="148" r="8"/><circle class="demo-plate" cx="272" cy="148" r="8"/></g></svg>`,
    cardio:`<svg viewBox="0 0 420 230" role="img" aria-label="Ilustración animada orientativa de carrera"><path class="demo-floor" d="M28 190H392"/><g class="demo-runner"><circle class="demo-head" cx="210" cy="52" r="15"/><path class="demo-torso" d="M207 70L194 125"/><path class="demo-arm demo-arm-left" d="M203 83L165 99L152 82"/><path class="demo-arm demo-arm-right" d="M203 83L242 96L258 80"/><path class="demo-leg demo-leg-a" d="M194 125L155 160L135 183"/><path class="demo-leg demo-leg-b" d="M194 125L244 150L278 144"/></g><path class="demo-speed" d="M45 95H108 M30 125H95 M56 155H110"/></svg>`,
    general:`<svg viewBox="0 0 420 230" role="img" aria-label="Ilustración orientativa de ejercicio"><path class="demo-floor" d="M28 190H392"/><circle class="demo-head" cx="210" cy="48" r="16"/><path class="demo-torso" d="M210 66V132"/><path class="demo-arm" d="M210 83L160 115L140 145 M210 83L260 115L280 145"/><path class="demo-leg" d="M210 132L178 184 M210 132L242 184"/><circle class="demo-orbit" cx="210" cy="115" r="83"/></svg>`
  };
  const query=encodeURIComponent(`${ex.name} técnica correcta demostración ejercicio gimnasio`);
  return `<div class="exercise-demo demo-${type}"><div class="demo-topline"><span><i></i> GUÍA DE MOVIMIENTO</span><a href="https://www.youtube.com/results?search_query=${query}" target="_blank" rel="noopener">Ver vídeos ↗</a></div><div class="demo-art">${svg[type]||svg.general}<div class="demo-watermark">EMERITO <b>MOVE</b></div></div><div class="demo-footer"><span>Movimiento orientativo</span><span class="demo-motion"><b></b><b></b><b></b></span><span>Controla la fase de bajada</span></div></div>`;
}
function coachContext(){
  const weight=getLatestWeight();const sessions=sessionsThisWeek();const target=number(state.profile.daysPerWeek,4);const read=readinessLevel();
  return {weight,sessions,target,read};
}
function localCoachReply(question){
  const q=String(question||'').trim();const n=q.toLowerCase();const c=coachContext();
  const active=state.activeSession;const ex=active?.exercises?.find(x=>x.sets.some(s=>!s.done))||active?.exercises?.[0];
  if(!q)return 'Escribe una pregunta sobre entrenamiento, progresión, técnica, recuperación, nutrición o preparación física.';
  if(/(subo|aument|más peso|mas peso|carga|peso)/.test(n)&&ex){const r=sessionRecommendation(ex);return `Sobre ${ex.name}: ${r.title}. ${r.body} Referencia de carga: ${r.weight}.`}
  if(/(rir|repeticiones en reserva|al fallo|fallo)/.test(n))return 'RIR significa repeticiones en reserva: RIR 3 indica que estimas que podrías hacer 3 repeticiones más; RIR 0 es el fallo. Para progresar con control, registra el RIR de las series principales y evita llegar al fallo en todas las series.';
  if(/(estanc|no progreso|no avan|meseta)/.test(n))return 'Para revisar un estancamiento necesito comparar varias sesiones del mismo ejercicio. Comprueba primero si el peso, las repeticiones y el rango de movimiento se han mantenido durante 3 o más exposiciones. Revisa sueño, fatiga, técnica y volumen. No aumentes carga por obligación: prueba sumar una repetición, mantener la carga o hacer una descarga si hay fatiga acumulada.';
  if(/(rutina|organizar|días|dias|semana|horario)/.test(n))return `Tu disponibilidad guardada es: ${state.profile.workSchedule}. Tu objetivo configurado es de ${state.profile.daysPerWeek} sesiones semanales. La distribución debe respetar tus días disponibles y dejar recuperación suficiente entre sesiones exigentes; puedes alternar tren superior e inferior o utilizar una división que encaje con tu experiencia. Puedes crear o editar tus rutinas en “Mis rutinas”.`;
  if(/(prote[ií]na|comer|nutric|dieta|grasa|calor[ií]as)/.test(n))return `Tu peso de referencia registrado es ${round(c.weight,1)} kg. Para conservar músculo durante una pérdida de grasa, prioriza proteína suficiente, déficit moderado, entrenamiento de fuerza y sueño. Como referencia general deportiva, 1,6–2,2 g/kg/día equivale aproximadamente a ${Math.round(c.weight*1.6)}–${Math.round(c.weight*2.2)} g para ese peso; no es una prescripción médica. Registra alimentos y cantidades para calcular lo que realmente consumes.`;
  if(/(descanso|recuper|cansad|fatiga|sueño|sueno|dolor)/.test(n))return `${c.read.label}. ${c.read.detail} Si hay dolor agudo, lesión o síntomas inusuales, detén el ejercicio y busca valoración sanitaria. Si solo es fatiga general, reduce volumen/intensidad o cambia por una sesión suave según sensaciones.`;
  if(/(bombero|carrera|dominada|flexion|salto|prueba)/.test(n))return 'La sección “Preparación física” permite guardar las marcas y objetivos de tu convocatoria. Para planificar bien, introduce primero las pruebas, unidades y baremos oficiales concretos. A partir de tus marcas podremos estructurar trabajo técnico, fuerza y resistencia sin inventar requisitos.';
  if(/(t[eé]cnica|hacer|ejercicio|m[uú]sculo|mover)/.test(n)){const found=catalogExercises().find(x=>n.includes(x.name.toLowerCase()));if(found)return `${found.name}: ${found.tips} Errores frecuentes: ${found.errors} En la ficha del ejercicio tienes una guía animada y un acceso a vídeos de demostración.`;return 'Puedo orientarte sobre técnica y músculos de los ejercicios de la biblioteca. Dime el nombre exacto del ejercicio y qué parte del movimiento te cuesta.';}
  if(/(hola|buenas|hey)/.test(n))return `Soy tu coach de entrenamiento local. Tengo guardados ${state.workouts.length} entrenamientos y ${state.routines.length} rutinas. Pregúntame por cargas, repeticiones, técnica, planificación, recuperación o nutrición.`;
  return `Puedo ayudarte con entrenamiento y tus registros. Ahora mismo tengo ${state.workouts.length} sesiones guardadas, ${c.sessions}/${c.target} sesiones esta semana y un peso de referencia de ${round(c.weight,1)} kg. Para darte una respuesta concreta, dime el ejercicio, la carga, las repeticiones y cómo de cerca estuviste del fallo (RIR). Esta versión usa recomendaciones locales; no está conectada todavía a un modelo generativo, así que no debo fingir que puedo responder con conocimiento ilimitado.`;
}
function buildCoachApiContext(){
  const workouts=[...state.workouts].slice(-8).map(w=>({date:w.date,name:w.name,duration:w.duration,exercises:(w.exercises||[]).map(e=>({name:e.name,sets:(e.sets||[]).filter(s=>s.done).slice(-8).map(s=>({weight:s.weight,reps:s.reps,rir:s.rir}))}))}));
  return {profile:{age:state.profile.age,height:state.profile.height,goal:state.profile.goal,daysPerWeek:state.profile.daysPerWeek,workSchedule:state.profile.workSchedule},readiness:readinessLevel(),weight:getLatestWeight(),sessionsThisWeek:sessionsThisWeek(),weeklyTarget:state.profile.daysPerWeek,activeSession:state.activeSession?{name:state.activeSession.name,exercises:state.activeSession.exercises.map(e=>({name:e.name,targetSets:e.targetSets,targetReps:e.targetReps,sets:e.sets}))}:null,workouts,coachHistory:(state.coachMessages||[]).slice(-12).map(m=>({role:m.role==='user'?'user':'assistant',content:m.text}))};
}
async function tryGenerativeCoachReply(question){
  if(!location.protocol.startsWith('http'))return null;
  try{
    const headers={'Content-Type':'application/json'};let session=null;try{session=await window.EMERITO_CLOUD?.session();}catch{}const accessToken=session?.access_token||state.preferences?.coachAccessToken||'';if(accessToken)headers.Authorization=`Bearer ${accessToken}`;const response=await fetch('./api/coach',{method:'POST',headers,body:JSON.stringify({question,context:buildCoachApiContext()})});
    if(!response.ok)return null;
    const data=await response.json();
    return typeof data.reply==='string'&&data.reply.trim()?data.reply.trim():null;
  }catch(error){console.info('Coach IA no disponible; se usa el coach local.',error);return null;}
}
async function sendCoachQuestion(question){
  const q=String(question||'').trim();if(!q)return;
  state.coachMessages=state.coachMessages||[];state.coachMessages.push({id:uid(),role:'user',text:q,at:new Date().toISOString()});
  coachTyping=true;await persist();render();
  const box=$('#coachMessages');if(box)box.scrollTop=box.scrollHeight;
  const generated=await tryGenerativeCoachReply(q);
  const reply=generated||`[MODO LOCAL · IA GENERATIVA NO CONECTADA]
${localCoachReply(q)}`;
  coachTyping=false;state.coachMessages.push({id:uid(),role:'coach',text:reply,at:new Date().toISOString()});
  state.coachMessages=state.coachMessages.slice(-60);await persist();render();
  const updated=$('#coachMessages');if(updated)updated.scrollTop=updated.scrollHeight;
}
function coachMessagesMarkup(limit=30){
  const msgs=(state.coachMessages||[]).slice(-limit);
  const welcome=!msgs.length?`<div class="coach-welcome"><span class="coach-orb">✦</span><div><strong>Coach Emerito</strong><p>Pregunta por técnica, planificación, cargas, recuperación, nutrición o cualquier duda deportiva. El consejo de carga utiliza tu historial.</p></div></div>`:'';
  const history=msgs.map(m=>`<div class="chat-msg ${m.role==='user'?'user':'coach'}"><div class="chat-avatar">${m.role==='user'?'E':'✦'}</div><div class="chat-bubble"><div class="chat-author">${m.role==='user'?'TÚ':'COACH EMERITO'} <span>${new Date(m.at).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})}</span></div><p>${esc(m.text).replace(/\n/g,'<br>')}</p></div></div>`).join('');
  return welcome+history+(coachTyping?`<div class="chat-msg coach typing"><div class="chat-avatar">✦</div><div class="chat-bubble"><div class="chat-author">COACH EMERITO</div><p><span class="typing-dots"><i></i><i></i><i></i></span> Analizando tus registros…</p></div></div>`:'');
}
function coachPanel(){
  const r=readinessLevel();const active=state.activeSession;const current=active?.exercises?.find(x=>x.sets.some(s=>!s.done))||active?.exercises?.[0];const advice=current?sessionRecommendation(current):null;
  return `<section class="coach-panel"><div class="coach-panel-head"><div class="coach-avatar-large">✦</div><div><div class="coach-kicker">TU ENTRENADOR DIGITAL</div><h3>Coach Emerito</h3><span class="coach-status"><i></i> Disponible · análisis contextual</span></div><button class="icon-btn" data-page="asistente" title="Abrir chat completo">↗</button></div>${advice?`<div class="coach-reco"><span class="coach-tag">${esc(advice.tag)}</span><strong>${esc(advice.title)}</strong><p>${esc(advice.body)}</p>${advice.weight!=='—'?`<div class="coach-weight"><span>REFERENCIA</span><b>${esc(advice.weight)}</b></div>`:''}</div>`:`<div class="coach-reco"><span class="coach-tag">PREPARACIÓN</span><strong>${esc(r.label)}</strong><p>${esc(r.detail)}</p></div>`}<div class="coach-quick"><button type="button" data-action="coach-quick" data-question="¿Cómo sé si debo subir el peso?">¿Subo el peso?</button><button type="button" data-action="coach-quick" data-question="¿Qué hago si me estanco?">Estoy estancado</button></div><form class="coach-input" data-coach-form><input name="question" placeholder="Pregunta a tu coach…" autocomplete="off" required><button aria-label="Enviar pregunta">➤</button></form><p class="coach-disclaimer">Consejos basados en tus registros y reglas de progresión. No sustituye a un entrenador presencial ni a un profesional sanitario.</p></section>`;
}

/* Dashboard: athletic editorial style, practical first actions. */
function renderHome(){
  const latest=getLatestWeight(),week=sessionsThisWeek(),target=number(state.profile.daysPerWeek,4),pct=Math.min(100,Math.round(week/target*100));
  const rec=latestReadiness();const next=state.routines[week%Math.max(1,state.routines.length)]||state.routines[0];
  const recent=[...state.workouts].sort((a,b)=>String(b.startedAt).localeCompare(String(a.startedAt))).slice(0,3);
  const kcal=state.nutrition.entries.filter(x=>x.date===todayISO()).reduce((a,x)=>a+number(x.calories),0);
  return `<section class="home-hero"><div class="hero-copy"><div class="hero-eyebrow"><span></span> TRAINING / PERFORMANCE SYSTEM</div><h1>ENTRENA CON<br><em>INTENCIÓN.</em></h1><p>Construye fuerza, mejora tu condición física y mide cada avance. Todo tu entrenamiento, con criterio y en un solo lugar.</p><div class="hero-actions"><button class="btn btn-primary btn-hero" data-action="start-routine" data-id="${esc(next?.id||'')}">▶ Empezar ${esc(next?.name||'entrenamiento')}</button><button class="btn btn-glass" data-page="rutinas">Diseñar rutina <span>↗</span></button></div><div class="hero-micro"><span><b>${week}/${target}</b> SESIONES ESTA SEMANA</span><span class="hero-sep"></span><span><b>${state.workouts.length}</b> SESIONES REGISTRADAS</span></div></div><div class="hero-art"><div class="hero-ring ring-a"></div><div class="hero-ring ring-b"></div><div class="hero-athlete"><div class="athlete-head"></div><div class="athlete-body"></div><div class="athlete-arm arm-a"></div><div class="athlete-arm arm-b"></div><div class="athlete-leg leg-a"></div><div class="athlete-leg leg-b"></div><div class="athlete-bar"></div></div><div class="hero-art-label"><span>EST. 01</span><b>DISCIPLINA<br>EN MOVIMIENTO</b></div><div class="hero-stamp">E<span>•</span></div></div><div class="hero-index">01 <span>/</span> 04</div></section>
  <div class="section-overline"><span>01 — TU ESTADO</span><span>DATOS REGISTRADOS</span></div>
  <div class="grid stats-grid v2-stats">${stat('Peso actual',`${round(latest,1)} kg`,state.weightLogs.length?`Último registro · ${fmtDate([...state.weightLogs].sort((a,b)=>a.date.localeCompare(b.date)).at(-1).date)}`:'Peso de referencia','↘')}${stat('Sesiones semanales',`${week}/${target}`,`${pct}% del objetivo semanal`,'◉',week>=target)}${stat('Calorías anotadas',`${kcal} kcal`,'Solo alimentos registrados hoy','◒')}${stat('Sueño más reciente',rec?`${rec.sleep} h`:'—',rec?`Fatiga ${rec.fatigue}/10 · ${fmtDate(rec.date)}`:'Añade tu recuperación','◌')}</div>
  <div class="home-grid"><div class="home-main-col"><section class="feature-card today-feature"><div class="feature-head"><div><div class="eyebrow">02 — SESIÓN RECOMENDADA</div><h2>Tu siguiente entrenamiento</h2><p>Planifica en función de tu semana y cómo llegas hoy.</p></div><span class="feature-number">NEXT<br><b>01</b></span></div><div class="today-workout-row"><div class="today-visual">${exerciseDemo(next?.exercises?.[0]||EXERCISES[0])}</div><div class="today-info"><span class="pill red">${esc(next?.category||'Fuerza')}</span><h3>${esc(next?.name||'Crea una rutina')}</h3><p>${esc(next?.description||'Diseña tu primer entrenamiento personalizado.')}</p><div class="today-meta"><span>▣ ${next?.exercises?.length||0} ejercicios</span><span>◷ ${next?.exercises?.reduce((a,e)=>a+number(e.sets),0)||0} series</span></div><button class="btn btn-primary" data-action="start-routine" data-id="${esc(next?.id||'')}">Iniciar sesión <span>→</span></button></div></div></section>
  <section class="card recent-card">${cardHeader('Actividad reciente','Tus últimas sesiones',`<button class="btn btn-small btn-ghost" data-page="entrenar">Ver historial ↗</button>`)}${recent.length?`<div class="recent-list">${recent.map(w=>{const st=calculateWorkoutStats(w);return `<div class="recent-item"><div class="recent-mark">↗</div><div class="recent-copy"><strong>${esc(w.name)}</strong><small>${fmtDate(w.date)} · ${w.duration?fmtDuration(w.duration):'Duración no registrada'}</small></div><div class="recent-stat"><b>${st.sets}</b><small>series</small></div></div>`}).join('')}</div>`:empty('Tu historial empieza aquí','Completa tu primera sesión para ver tus cargas y progresos.')}</section></div>
  <div class="home-side-col"><section class="card progress-card">${cardHeader('Objetivo semanal','La constancia cuenta más que la perfección')}<div class="weekly-progress"><div class="progress-ring" style="--progress:${pct}%"><span>${pct}%</span></div><div><strong>${week} de ${target} sesiones</strong><p>${week>=target?'Objetivo semanal completado. Prioriza recuperar.':'Siguiente paso: una sesión de calidad, sin forzar por completar el contador.'}</p></div></div><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div></section>${coachPanel()}<section class="mini-schedule"><div class="eyebrow">TU DISPONIBILIDAD</div><strong>Agenda realista</strong><p>Entre semana · 21:00–22:30<br>Fin de semana · tarde flexible</p><button class="text-link" data-action="save-profile-open">Editar disponibilidad ↗</button></section></div></div>`;
}

function renderTrain(){
  if(state.activeSession)return renderActiveSession();
  const routines=state.routines;
  return `${pageHeading('TU ESPACIO DE ENTRENAMIENTO','Hoy se entrena.','Elige una rutina, registra las series y deja que el coach interprete tus progresos.',`<button class="btn btn-primary" data-action="start-free">＋ Sesión libre</button>`)}<div class="training-intro"><div><span class="eyebrow">PLANES DISPONIBLES</span><h2>Elige tu sesión</h2><p>Los pesos anteriores aparecen como referencia al empezar.</p></div><button class="btn btn-ghost" data-action="open-library">Explorar ejercicios ↗</button></div>${routines.length?`<div class="grid section-grid routine-grid-v2">${routines.map((r,i)=>{const last=lastWorkoutForRoutine(r.id);const first=EXERCISES.find(e=>e.name===r.exercises[0]?.name)||{name:r.exercises[0]?.name||'Entrenamiento'};return `<article class="routine-card-v2"><div class="routine-cover cover-${i%4}">${exerciseDemo(first)}<span class="cover-index">0${i+1}</span></div><div class="routine-card-v2-body"><div class="routine-card-v2-top"><span class="pill red">${esc(r.category||'Personalizada')}</span><span class="muted tiny">${r.exercises.length} ejercicios</span></div><h3>${esc(r.name)}</h3><p>${esc(r.description||'Rutina personalizada')}</p><div class="routine-facts"><span>▣ ${r.exercises.reduce((a,e)=>a+number(e.sets),0)} series</span><span>◷ ${Math.round(r.exercises.reduce((a,e)=>a+number(e.rest,90)*number(e.sets,3),0)/60)} min aprox.</span></div><div class="routine-card-v2-actions"><button class="btn btn-primary" data-action="start-routine" data-id="${esc(r.id)}">Entrenar →</button><button class="btn btn-icon-only" data-action="routine-detail" data-id="${esc(r.id)}" title="Ver ejercicios">⋯</button><button class="btn btn-icon-only" data-action="edit-routine" data-id="${esc(r.id)}" title="Editar rutina">✎</button></div><small class="last-trained">${last?`Última vez: ${fmtDate(last.date)}`:'Todavía no entrenada'}</small></div></article>`}).join('')}</div>`:empty('Aún no tienes rutinas','Crea tu primera rutina para organizar los ejercicios.',`<button class="btn btn-primary" data-page="rutinas">Crear rutina</button>`)}<section class="library-strip"><div class="library-strip-icon">✦</div><div><strong>Biblioteca de movimientos</strong><p>Consulta grupos musculares, indicaciones, errores frecuentes y demostraciones visuales.</p></div><button class="btn btn-ghost" data-action="open-library">Abrir biblioteca ↗</button></section>`;
}
function renderActiveSession(){
 const session=state.activeSession,done=session.exercises.reduce((n,x)=>n+x.sets.filter(t=>t.done).length,0),total=session.exercises.reduce((n,x)=>n+x.sets.length,0),elapsed=Math.max(0,Math.floor((Date.now()-session.startedAtMs)/1000));
 const volume=session.exercises.reduce((n,x)=>n+x.sets.filter(t=>t.done).reduce((v,t)=>v+number(t.weight)*number(t.reps),0),0),timer=timerRemaining?`${String(Math.floor(timerRemaining/60)).padStart(2,'0')}:${String(timerRemaining%60).padStart(2,'0')}`:'--:--';
 return `<div class="hevy-session"><header class="hevy-session-header"><div><span class="hevy-live-dot"></span><span class="hevy-kicker">ENTRENAMIENTO EN CURSO</span><h1>${esc(session.name)}</h1><small>Duración <b id="sessionElapsed">${fmtDuration(elapsed)}</b></small></div><div class="hevy-header-actions"><button class="hevy-timer-button" data-action="start-timer" data-seconds="90">◷ <span id="timerDisplay">${timer}</span></button><button class="btn btn-primary" data-action="finish-session">Terminar</button></div></header>
 <div class="hevy-stats"><div><span>Duración</span><strong>${fmtDuration(elapsed)}</strong></div><div><span>Volumen</span><strong>${Math.round(volume).toLocaleString('es-ES')} kg</strong></div><div><span>Series</span><strong>${done}</strong></div><div><span>Progreso</span><strong>${total?Math.round(done/total*100):0}%</strong></div></div><div class="hevy-progress"><i style="width:${total?done/total*100:0}%"></i></div><div class="hevy-exercise-list">${session.exercises.map((ex,ei)=>{const last=lastExerciseRecord(ex.name),info=catalogExercises().find(x=>x.name===ex.name)||{},advice=sessionRecommendation(ex);return `<article class="hevy-exercise"><div class="hevy-exercise-title"><div class="hevy-exercise-icon">${exerciseImageMarkup(info,true)}</div><div><h2>${esc(ex.name)}</h2><small>${esc(ex.muscle)} · ${ex.targetSets} series · ${esc(ex.targetReps)} reps</small></div><button class="hevy-more" data-action="remove-exercise" data-e="${ei}">⋮</button></div><div class="hevy-exercise-tools"><button class="hevy-tool" data-action="start-timer" data-seconds="${ex.rest||90}">◷ Descanso: ${ex.rest||90}s</button><button class="hevy-tool" data-action="exercise-note" data-e="${ei}">▤ Nota${ex.note?' •':''}</button></div><div class="hevy-set-head"><span>SERIE</span><span>ANTERIOR</span><span>KG</span><span>REPS</span><span>RIR</span><span>✓</span></div>${ex.sets.map((set,si)=>{const prev=last?.sets?.filter(x=>x.done)?.[si];return `<div class="hevy-set-row ${set.done?'is-done':''}" data-e="${ei}" data-s="${si}"><b>${si+1}</b><small>${prev?`${prev.weight??0} × ${prev.reps??0}`:'—'}</small><input type="number" inputmode="decimal" min="0" step="0.5" placeholder="0" value="${set.weight??''}" data-set-field="weight" data-e="${ei}" data-s="${si}" aria-label="Peso en kg"><input type="number" inputmode="numeric" min="0" step="1" placeholder="0" value="${set.reps??''}" data-set-field="reps" data-e="${ei}" data-s="${si}" aria-label="Repeticiones"><input type="number" inputmode="decimal" min="0" max="10" step="0.5" placeholder="—" value="${set.rir??''}" data-set-field="rir" data-e="${ei}" data-s="${si}" aria-label="Repeticiones en reserva (RIR)"><button class="hevy-check" data-action="log-set" data-e="${ei}" data-s="${si}">✓</button></div>`}).join('')}<button class="hevy-add-set" data-action="add-set" data-e="${ei}">＋ Añadir serie</button><div class="hevy-coach-tip"><span>✦ COACH</span><div><strong>${esc(advice.title)}</strong><p>${esc(advice.body)}</p></div></div></article>`}).join('')}</div><button class="hevy-add-exercise" data-action="add-session-exercise">＋ Añadir ejercicio</button><div class="hevy-finish-footer"><span>${done} de ${total} series completadas</span><button class="btn btn-primary" data-action="finish-session">Terminar entrenamiento</button></div></div>`;
}
function renderRoutines(){
  return `${pageHeading('PLANIFICACIÓN PERSONAL','Diseña tu entrenamiento.','Crea rutinas a tu manera: elige ejercicios, define series, repeticiones y descansos. Puedes editarlo todo después.',`<button class="btn btn-primary" data-action="new-routine">＋ Nueva rutina</button>`)}<div class="routine-builder-banner"><div><span class="eyebrow">TU PLAN · TU REGLAS</span><h2>Tu biblioteca personal</h2><p>Guarda tus divisiones favoritas y actualízalas a medida que progreses.</p></div><div class="builder-stat"><b>${state.routines.length}</b><span>RUTINAS GUARDADAS</span></div></div><div class="grid section-grid routine-grid-v2">${state.routines.map((r,i)=>`<article class="routine-card-v2"><div class="routine-cover cover-${i%4}">${exerciseDemo(EXERCISES.find(e=>e.name===r.exercises[0]?.name)||{name:r.exercises[0]?.name||'Press banca con barra'})}<span class="cover-index">0${i+1}</span></div><div class="routine-card-v2-body"><div class="routine-card-v2-top"><span class="pill red">${esc(r.category||'Personalizada')}</span><span class="muted tiny">${r.exercises.length} MOVIMIENTOS</span></div><h3>${esc(r.name)}</h3><p>${esc(r.description||'Rutina sin descripción')}</p><div class="routine-ex-preview">${r.exercises.slice(0,5).map((e,j)=>`<div><span>${String(j+1).padStart(2,'0')}</span>${esc(e.name)}<small>${number(e.sets,3)} × ${esc(e.reps)}</small></div>`).join('')}${r.exercises.length>5?`<small class="muted">+ ${r.exercises.length-5} ejercicios</small>`:''}</div><div class="routine-card-v2-actions"><button class="btn btn-primary" data-action="start-routine" data-id="${esc(r.id)}">Entrenar →</button><button class="btn btn-ghost" data-action="routine-detail" data-id="${esc(r.id)}">Editar ejercicios</button></div></div></article>`).join('')}</div><div class="routine-create-end"><span>¿Quieres una división diferente?</span><button class="btn btn-primary" data-action="new-routine">＋ Crear rutina personalizada</button></div>`;
}
function renderAssistant(){
  const c=coachContext();const quick=['¿Debo subir el peso en mi próximo entrenamiento?','¿Cómo salgo de un estancamiento?','¿Cuántas repeticiones en reserva debería dejar?','¿Cómo organizo 4 días con mi horario?'];
  return `${pageHeading('COACH DIGITAL','Tu entrenador, a tu lado.','Consulta cargas, progresión, técnica, recuperación y planificación. El coach utiliza tu historial local para contextualizar las respuestas.',`<button class="btn btn-ghost" data-action="weekly-summary">Resumen semanal ↗</button>`)}<div class="coach-layout"><section class="coach-chat-card"><div class="coach-chat-header"><div class="coach-avatar-large">✦</div><div><h2>Coach Emerito</h2><p><i></i> Activo · conoce tus registros</p></div><span class="coach-local-label">COACH PERSONAL</span></div><div class="coach-chat-context"><span>⚖ ${round(c.weight,1)} kg</span><span>▣ ${c.sessions}/${c.target} sesiones esta semana</span><span>◌ ${esc(c.read.label)}</span></div><div class="coach-messages" id="coachMessages">${coachMessagesMarkup()}</div><div class="coach-suggestions"><span>PRUEBA A PREGUNTAR</span>${quick.map(q=>`<button type="button" data-action="coach-quick" data-question="${esc(q)}">${esc(q)}</button>`).join('')}</div><form class="coach-chat-form" data-coach-form><input name="question" placeholder="Escribe tu pregunta…" autocomplete="off" required><button class="btn btn-primary" aria-label="Enviar pregunta">Enviar ↗</button></form><div class="coach-legal-note">El coach indica en cada respuesta si está usando IA generativa o el modo local. Para IA generativa, configura GEMINI_API_KEY y COACH_ACCESS_TOKEN en Vercel; introduce solo el token de acceso en Ajustes.</div></section><aside class="coach-insight-column"><section class="card coach-insight-card">${cardHeader('Lectura de tu estado','Contexto de entrenamiento')}<div class="readiness-chip ${c.read.level}"><i></i>${esc(c.read.label)}</div><p>${esc(c.read.detail)}</p><div class="divider"></div><div class="insight-stat"><span>Peso de referencia</span><b>${round(c.weight,1)} kg</b></div><div class="insight-stat"><span>Sesiones registradas</span><b>${state.workouts.length}</b></div><div class="insight-stat"><span>Rutinas guardadas</span><b>${state.routines.length}</b></div></section><section class="card">${cardHeader('Progresión por ejercicio','Criterio conservador')}<p class="muted small-copy">La app propone aumentar carga solo cuando el historial, el rango de repeticiones y el RIR lo respaldan. Si faltan datos, aconseja mantener y registrar mejor.</p><button class="btn btn-ghost full-btn" data-page="entrenar">Ver recomendaciones en sesión ↗</button></section></aside></div>`;
}

function newCustomExerciseModal(){
  openModal('Crear ejercicio personalizado',`<form data-form="custom-exercise"><div class="form-grid">${field('Nombre del ejercicio','name','text','',{attrs:'required maxlength="70"'})}${field('Grupo muscular','muscle','select','Pecho',{options:EXERCISE_CATEGORIES.filter(x=>x!=='Todos').map(x=>({value:x,label:x}))})}${field('Material','equipment','text','Peso corporal')}${field('Tipo','type','select','Fuerza',{options:['Fuerza','Aislamiento','Core','Resistencia','Funcional'].map(x=>({value:x,label:x}))})}${field('Nivel','difficulty','select','Principiante',{options:['Principiante','Intermedio','Avanzado'].map(x=>({value:x,label:x}))})}${field('Claves técnicas','tips','textarea','Mantén el control del movimiento y usa un rango cómodo.',{full:true})}${field('Errores a evitar','errors','textarea','Evita compensaciones, impulsos o dolor.',{full:true})}</div><p class="help">El ejercicio se guardará en tu biblioteca local y podrás añadirlo a tus rutinas.</p><div class="form-actions"><button type="button" class="btn btn-ghost" data-action="close-modal">Cancelar</button><button class="btn btn-primary">Guardar ejercicio</button></div></form>`);
}

function newRoutineModal(existing=null){
  openModal(existing?'Editar rutina':'Crear rutina personalizada',`<form data-form="routine" data-id="${existing?.id||''}"><div class="routine-modal-intro"><span class="eyebrow">ROUTINE BUILDER</span><p>${existing?'Actualiza los datos generales.':'Crea la rutina y después añade todos los ejercicios que necesites.'}</p></div><div class="form-grid">${field('Nombre de la rutina','name','text',existing?.name||'',{attrs:'required placeholder="Ej. Pecho + Espalda"'})}${field('Categoría / división','category','text',existing?.category||'Fuerza · Personalizada')}${field('Descripción','description','textarea',existing?.description||'',{full:true})}</div><div class="form-actions"><button type="button" class="btn btn-ghost" data-action="close-modal">Cancelar</button>${existing?`<button type="button" class="btn btn-danger" data-action="delete-routine" data-id="${esc(existing.id)}">Eliminar</button>`:''}<button class="btn btn-primary">${existing?'Guardar cambios':'Crear rutina'}</button></div></form>`);
}
function openRoutineExercisePicker(routineId,selectedName='',tab='summary',query=''){
 if(!remoteExerciseCatalog.length&&!remoteExerciseLoading){loadExtendedExerciseCatalog().then(()=>openRoutineExercisePicker(routineId,selectedName,tab,query));}
 const items=catalogExercises().filter(x=>!query||`${x.name} ${x.muscle} ${x.equipment||''}`.toLowerCase().includes(query.toLowerCase())),ex=items.find(x=>x.name===selectedName)||items[0]||catalogExercises()[0];
 const history=ex?state.workouts.flatMap(w=>(w.exercises||[]).filter(z=>z.name===ex.name).map(z=>({date:w.date,sets:(z.sets||[]).filter(t=>t.done)}))).filter(w=>w.sets.length).reverse():[],last=history.at(-1),records=history.flatMap(w=>w.sets),best=records.length?Math.max(...records.map(x=>number(x.weight))):null,oneRM=records.length?Math.max(...records.map(x=>number(x.weight)*(1+number(x.reps)/30))):null;
 const content=tab==='history'?(history.length?history.slice(-6).reverse().map(w=>`<div class="picker-history-row"><b>${fmtDate(w.date)}</b><span>${w.sets.map(t=>`${t.weight} kg × ${t.reps}`).join(' · ')}</span></div>`).join(''):'<div class="picker-empty">Aún no hay registros de este ejercicio.</div>'):tab==='instructions'?`<h3>Cómo ejecutarlo</h3><p>${esc(ex?.tips||'Controla el recorrido, mantén una postura estable y evita compensaciones.')}</p><h3>Errores a evitar</h3><p>${esc(ex?.errors||'No sacrifiques la técnica por mover más carga.')}</p>${(ex?.instructions||[]).length?`<ol>${ex.instructions.slice(0,6).map(t=>`<li>${esc(t)}</li>`).join('')}</ol>`:''}`:`<div class="picker-record-cards"><div><span>Último registro</span><b>${last?last.sets.at(-1).weight+' kg × '+last.sets.at(-1).reps+' reps':'—'}</b></div><div><span>Mayor peso</span><b>${best===null?'—':best+' kg'}</b></div><div><span>1RM estimado</span><b>${oneRM===null?'—':Math.round(oneRM*10)/10+' kg'}</b></div></div><p class="picker-summary-copy">${esc(ex?.description||ex?.tips||'Registra tus series para seguir la progresión.')}</p>`;
 openModal('Añadir ejercicio a la rutina',`<div class="routine-picker"><div class="picker-search"><input type="search" value="${esc(query)}" placeholder="Buscar ejercicio o músculo…" data-picker-search data-routine="${esc(routineId)}" data-selected="${esc(ex?.name||'')}" data-tab="${tab}"></div><div class="picker-layout"><nav class="picker-exercise-list">${items.slice(0,90).map(x=>`<button type="button" class="${x.name===ex?.name?'active':''}" data-action="picker-select-exercise" data-id="${esc(routineId)}" data-name="${esc(x.name)}" data-query="${esc(query)}"><span>${esc(x.name)}</span><small>${esc(x.muscle)}</small></button>`).join('')}</nav><section class="picker-detail">${ex?`<div class="picker-hero">${exerciseImageMarkup(ex,true)}</div><h2>${esc(ex.name)}</h2><p class="picker-muscle">Primario: ${esc(ex.muscle)}</p><div class="picker-tabs"><button class="${tab==='summary'?'active':''}" data-action="picker-tab" data-id="${esc(routineId)}" data-name="${esc(ex.name)}" data-tab="summary" data-query="${esc(query)}">Resumen</button><button class="${tab==='history'?'active':''}" data-action="picker-tab" data-id="${esc(routineId)}" data-name="${esc(ex.name)}" data-tab="history" data-query="${esc(query)}">Historial</button><button class="${tab==='instructions'?'active':''}" data-action="picker-tab" data-id="${esc(routineId)}" data-name="${esc(ex.name)}" data-tab="instructions" data-query="${esc(query)}">Indicaciones</button></div><div class="picker-tab-content">${content}</div><form data-form="picker-add" data-routine="${esc(routineId)}" data-exercise="${esc(ex.name)}"><div class="picker-config"><label>Series<input name="sets" type="number" min="1" max="10" value="3" required></label><label>Repeticiones<input name="reps" value="8-12" required></label><label>Descanso (s)<input name="rest" type="number" min="0" max="600" value="90"></label></div><button class="btn btn-primary picker-add-button">＋ Añadir a mi rutina</button></form>`:empty('Sin ejercicios','Cambia la búsqueda para ver resultados.')}</section></div></div>`);
}
function addExerciseModal(routineId=null,session=false){
 if(!session){openRoutineExercisePicker(routineId);return;}
 const options=catalogExercises().map(e=>`<option value="${esc(e.name)}">${esc(e.name)} · ${esc(e.muscle)}</option>`).join('');
 openModal('Añadir ejercicio a la sesión',`<form data-form="addexercise" data-routine="" data-session="1"><div class="form-grid"><div class="field full"><label>Buscar ejercicio</label><input type="search" data-exercise-search placeholder="Escribe el nombre o músculo…" autocomplete="off"></div><div class="field full"><label>Ejercicio</label><select name="name" size="6" required>${options}</select></div>${field('Series','sets','number',3,{attrs:'min="1" max="10" required'})}${field('Repeticiones objetivo','reps','text','8-12',{attrs:'required'})}${field('Descanso (segundos)','rest','number',90,{attrs:'min="0" max="600"'})}</div><div class="form-actions"><button type="button" class="btn btn-ghost" data-action="close-modal">Cancelar</button><button class="btn btn-primary">Añadir ejercicio</button></div></form>`);
}
function routineDetailModal(r){
  openModal(esc(r.name),`<div class="routine-detail-head"><span class="pill red">${esc(r.category||'Personalizada')}</span><p class="muted">${esc(r.description||'')}</p><div class="metric-grid"><div class="metric-box"><small>Ejercicios</small><strong>${r.exercises.length}</strong></div><div class="metric-box"><small>Series objetivo</small><strong>${r.exercises.reduce((a,e)=>a+number(e.sets,3),0)}</strong></div><div class="metric-box"><small>Descanso</small><strong>${Math.round(r.exercises.reduce((a,e)=>a+number(e.rest,90),0)/Math.max(1,r.exercises.length))}s</strong></div></div></div><div class="routine-detail-list">${r.exercises.map((e,i)=>`<div class="routine-detail-ex"><div class="routine-detail-no">${String(i+1).padStart(2,'0')}</div><div class="routine-detail-copy"><strong>${esc(e.name)}</strong><small>${esc(e.muscle||'General')} · ${number(e.sets,3)} × ${esc(e.reps)} · ${number(e.rest,90)}s</small></div><div class="routine-detail-actions"><button class="icon-btn" data-action="routine-ex-up" data-id="${esc(r.id)}" data-index="${i}" ${i===0?'disabled':''} title="Mover arriba">↑</button><button class="icon-btn" data-action="routine-ex-down" data-id="${esc(r.id)}" data-index="${i}" ${i===r.exercises.length-1?'disabled':''} title="Mover abajo">↓</button><button class="icon-btn danger" data-action="routine-ex-remove" data-id="${esc(r.id)}" data-index="${i}" title="Quitar ejercicio">×</button></div></div>`).join('')}</div><div class="form-actions"><button class="btn btn-ghost" data-action="close-modal">Cerrar</button><button class="btn" data-action="add-routine-exercise" data-id="${esc(r.id)}">＋ Añadir ejercicio</button><button class="btn btn-primary" data-action="start-routine" data-id="${esc(r.id)}">Entrenar →</button></div>`);
}
function libraryItems(items){return items.map(e=>`<article class="library-exercise-row"><div class="library-mini-demo">${exerciseDemo(e)}</div><div class="library-ex-copy"><strong>${esc(e.name)}</strong><small>${esc(e.muscle)} · ${esc(e.equipment)} · ${esc(e.type)}</small><p>${esc(e.tips)}</p></div><button class="btn btn-small" data-action="open-exercise-guide" data-id="${esc(e.name)}">Ver guía</button></article>`).join('');}
function renderLibraryModal(){openModal('Biblioteca de movimientos',`<div class="library-modal-intro">Cada ficha contiene indicaciones, errores frecuentes y un acceso a búsquedas de vídeos de demostración.</div><input class="inline-input" id="librarySearch" placeholder="Buscar ejercicio, músculo o material…"><div id="libraryResults" class="library-results">${libraryItems(EXERCISES)}</div>`);}

/* New exercise guide action: local animated guide + external video search. */
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action;
  if(a==='open-exercise-guide'){e.stopImmediatePropagation();const ex=EXERCISES.find(x=>x.name===b.dataset.id);if(!ex)return;const q=encodeURIComponent(`${ex.name} técnica correcta ejercicio gimnasio`);openModal(esc(ex.name),`${exerciseDemo(ex)}<div class="exercise-guide-detail"><div><span class="technique-kicker">MÚSCULO / PATRÓN</span><strong>${esc(ex.muscle)} · ${esc(ex.equipment)}</strong></div><div><span class="technique-kicker">EJECUCIÓN</span><p>${esc(ex.tips)}</p></div><div><span class="technique-kicker">ERRORES FRECUENTES</span><p>${esc(ex.errors)}</p></div><a class="btn btn-primary" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${q}">Ver demostraciones en vídeo ↗</a></div>`);return;}
  if(a==='routine-ex-remove'||a==='routine-ex-up'||a==='routine-ex-down'){
    e.stopImmediatePropagation();const r=state.routines.find(x=>x.id===b.dataset.id);if(!r)return;const i=number(b.dataset.index);if(a==='routine-ex-remove'){if(!confirm(`¿Quitar ${r.exercises[i]?.name||'este ejercicio'} de la rutina?`))return;r.exercises.splice(i,1);}else{const j=a==='routine-ex-up'?i-1:i+1;if(j<0||j>=r.exercises.length)return;[r.exercises[i],r.exercises[j]]=[r.exercises[j],r.exercises[i]];}await persist();routineDetailModal(r);toast(a==='routine-ex-remove'?'Ejercicio eliminado.':'Orden actualizado.');return;
  }
  if(a==='coach-quick'){e.stopImmediatePropagation();await sendCoachQuestion(b.dataset.question||'');return;}
});

document.addEventListener('submit',async e=>{
  const form=e.target.closest('form[data-coach-form]');if(!form)return;e.preventDefault();const input=form.querySelector('input[name="question"]');const q=input?.value||'';await sendCoachQuestion(q);
});

/* Biblioteca de ejercicios: filtros, detalles, ampliación de catálogo y creación de rutinas. */
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-action]');if(!b)return;
  const action=b.dataset.action;
  if(action==='load-more-exercises'){exerciseVisibleLimit+=36;refreshExerciseGrid();return;}
  if(action==='toggle-favorite'){toggleExerciseFavorite(b.dataset.name||selectedExerciseName);return;}
  if(action==='toggle-favorite-filter'){exerciseOnlyFavorites=!exerciseOnlyFavorites;render();return;}
  if(action==='select-exercise'){
    selectedExerciseName=b.dataset.name||EXERCISES[0].name;render();
    if(window.matchMedia('(max-width: 760px)').matches)document.getElementById('exerciseDetailPanel')?.scrollIntoView({behavior:'smooth',block:'start'});
    return;
  }
  if(action==='exercise-filter'){
    exerciseMuscleFilter=b.dataset.muscle||'Todos';exerciseVisibleLimit=36;render();return;
  }
  if(action==='load-exercise-catalog'){await loadExtendedExerciseCatalog();return;}
  if(action==='exercise-to-routine'){openExerciseToRoutine(b.dataset.name||selectedExerciseName);return;}
});
function refreshExerciseGrid(){let items=filteredExercises();if(exerciseSortMode==='muscle')items.sort((a,b)=>a.muscle.localeCompare(b.muscle,'es'));else if(exerciseSortMode==='favorites')items.sort((a,b)=>(state.favorites||[]).indexOf(b.name)-(state.favorites||[]).indexOf(a.name));else items.sort((a,b)=>a.name.localeCompare(b.name,'es'));const res=document.getElementById('exerciseGrid');const count=document.getElementById('exerciseCount');if(res)res.innerHTML=items.length?exerciseGridMarkup(items):empty('No hay resultados','Prueba con otro término o cambia los filtros.');if(count)count.textContent=`${items.length} movimientos disponibles`;observeExerciseVideos(res||document);}
document.addEventListener('input',e=>{
  if(e.target.id==='exerciseSearchInput'){
    exerciseQuery=e.target.value;exerciseVisibleLimit=36;refreshExerciseGrid();
  }
});
document.addEventListener('change',e=>{
  if(e.target.id==='exerciseSort'){
    exerciseSortMode=e.target.value;const items=filteredExercises();if(exerciseSortMode==='muscle')items.sort((a,b)=>a.muscle.localeCompare(b.muscle,'es'));else if(exerciseSortMode==='favorites')items.sort((a,b)=>(state.favorites||[]).indexOf(b.name)-(state.favorites||[]).indexOf(a.name));else items.sort((a,b)=>a.name.localeCompare(b.name,'es'));
    const res=document.getElementById('exerciseGrid');if(res)res.innerHTML=exerciseGridMarkup(items);observeExerciseVideos(res||document);
  }
  if(e.target.id==='exerciseEquipmentFilter'){exerciseEquipmentFilter=e.target.value;refreshExerciseGrid();}
  if(e.target.id==='exerciseDifficultyFilter'){exerciseDifficultyFilter=e.target.value;refreshExerciseGrid();}
});
document.addEventListener('submit',async e=>{
  const form=e.target.closest('form[data-form="exercise-to-routine"]');if(!form)return;e.preventDefault();
  const data=Object.fromEntries(new FormData(form).entries());const routine=state.routines.find(r=>r.id===data.routineId);if(!routine){toast('No se encontró la rutina.');return;}
  const ex=catalogExercises().find(x=>x.name===form.dataset.exercise);if(!ex){toast('No se encontró el ejercicio.');return;}
  routine.exercises.push({name:ex.name,muscle:ex.muscle,sets:number(data.sets,3),reps:data.reps||'8-12',rest:number(data.rest,90)});
  await persist();closeModal();go('rutinas');toast(`${ex.name} añadido a ${routine.name}.`);
});

/* Store a rep-in-reserve value with each set and use it in the coaching logic. */
async function logSet(ei,si){
  const set=state.activeSession?.exercises?.[ei]?.sets?.[si];if(!set)return;
  const row=$(`.hevy-set-row[data-e="${ei}"][data-s="${si}"], .set-row-v2[data-e="${ei}"][data-s="${si}"]`);
  const weight=number(row?.querySelector('[data-set-field="weight"]')?.value,0);
  const reps=number(row?.querySelector('[data-set-field="reps"]')?.value,0);
  const rirValue=row?.querySelector('[data-set-field="rir"]')?.value;
  if(reps<=0){toast('Introduce las repeticiones realizadas.');return;}
  set.weight=weight;set.reps=reps;if(rirValue!==''&&rirValue!==undefined)set.rir=number(rirValue);set.done=true;set.loggedAt=new Date().toISOString();await persist();render();toast(set.rir!==undefined&&set.rir<=1?'Serie guardada · esfuerzo alto, no aumentes carga.':'Serie guardada.');
}

/* Keep the existing routine creation submit handler, but add an initial exercise to edits only when creating. */

document.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b)return;if(b.dataset.action==='picker-select-exercise')openRoutineExercisePicker(b.dataset.id,b.dataset.name,'summary',b.dataset.query||'');if(b.dataset.action==='picker-tab')openRoutineExercisePicker(b.dataset.id,b.dataset.name,b.dataset.tab,b.dataset.query||'');});
document.addEventListener('input',e=>{if(e.target.matches('[data-picker-search]')){const v=e.target.value,id=e.target.dataset.routine,sel=e.target.dataset.selected,tab=e.target.dataset.tab;clearTimeout(window.__pickerSearchDelay);window.__pickerSearchDelay=setTimeout(()=>openRoutineExercisePicker(id,sel,tab,v),250);}});
document.addEventListener('submit',async e=>{const form=e.target.closest('form[data-form="picker-add"]');if(!form)return;e.preventDefault();const data=Object.fromEntries(new FormData(form).entries()),r=state.routines.find(x=>x.id===form.dataset.routine),ex=catalogExercises().find(x=>x.name===form.dataset.exercise);if(!r||!ex){toast('No se encontró la rutina o el ejercicio.');return;}r.exercises.push({name:ex.name,muscle:ex.muscle||'General',sets:number(data.sets,3),reps:data.reps||'8-12',rest:number(data.rest,90)});await persist();closeModal();routineDetailModal(r);toast(ex.name+' añadido a '+r.name+'.');});

document.addEventListener('click',async e=>{
  const backupButton=e.target.closest('[data-action="restore-local-backup"]');
  if(!backupButton)return;
  if(!confirm('Se sustituirán los datos actuales por la última copia local guardada antes de una descarga de nube. ¿Continuar?'))return;
  try{await restoreLatestLocalBackup();}catch(error){toast(error.message||'No se pudo restaurar la copia local.');}
});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-action="exercise-note"]');if(!b)return;const ex=state.activeSession?.exercises?.[number(b.dataset.e)];if(!ex)return;const note=prompt('Nota para '+ex.name,ex.note||'');if(note===null)return;ex.note=note.trim();await persist();render();});

document.addEventListener('click',e=>{const b=e.target.closest('[data-action="play-exercise-video"]');if(!b)return;const box=b.closest('.exercise-video-demo'),v=box?.querySelector('video');if(!v)return;v.muted=true;v.setAttribute('playsinline','');if(!v.src){v.src=v.dataset.videoSrc;v.load();}v.play().then(()=>box.classList.remove('video-tap-to-play')).catch(()=>toast('No se pudo reproducir el vídeo. Comprueba la conexión.'));});

/* RepDB WebP recovery: retry through the pinned GitHub source if CDN image fails. */
document.addEventListener('error',e=>{
 const img=e.target;if(!(img instanceof HTMLImageElement)||!img.classList.contains('repdb-pose')||img.dataset.retried)return;
 const path=img.src.match(/images\/flat\/[^?#]+\.webp(?:[?#].*)?$/)?.[0];
 if(!path)return;img.dataset.retried='1';img.src='https://raw.githubusercontent.com/RepDB/exercise-dataset/240f80216db18050f19d9cd8402ca126476d2b96/'+path.split('?')[0];
},true);

/* iOS image fallback: if jsDelivr fails, retry the pinned raw GitHub asset. */
document.addEventListener('error',e=>{
 const img=e.target;if(!(img instanceof HTMLImageElement)||!img.classList.contains('repdb-pose')||img.dataset.retriedRaw)return;
 const path=img.src.match(/images\/flat\/[^?#]+\.webp(?:[?#].*)?$/)?.[0];if(!path)return;
 img.dataset.retriedRaw='1';img.src='https://raw.githubusercontent.com/RepDB/exercise-dataset/240f80216db18050f19d9cd8402ca126476d2b96/'+path.split('?')[0];
},true);
