let db;
function open(){
 return db??=new Promise((resolve,reject)=>{
  const request=indexedDB.open('lumi.workshop.v1',1);
  request.onupgradeneeded=()=>{request.result.createObjectStore('works',{keyPath:'id'});request.result.createObjectStore('drafts');request.result.createObjectStore('rewards');};
  request.onsuccess=()=>resolve(request.result);request.onerror=()=>{db=null;reject(request.error);};
 });
}
async function request(store,mode,fn){
 const base=await open();
 return new Promise((resolve,reject)=>{
  const tx=base.transaction(store,mode),op=fn(tx.objectStore(store));
  tx.oncomplete=()=>resolve(op.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
 });
}
function previewForBrowser(work){
 if(!work||work.preview instanceof Blob)return work;
 return {...work,preview:new Blob([work.preview],{type:work.previewType??'image/png'})};
}
export const listWorks=async()=> (await request('works','readonly',s=>s.getAll())).map(previewForBrowser);
export const getWork=async id=>previewForBrowser(await request('works','readonly',s=>s.get(id)));
export async function putWork(work){
 // Keep the preview as bytes; WebKit can reject Blob values in IndexedDB.
 const preview=await work.preview.arrayBuffer();
 return request('works','readwrite',s=>s.put({...work,preview,previewType:work.preview.type}));
}
export const removeWork=id=>request('works','readwrite',s=>s.delete(id));
export const getDraft=key=>request('drafts','readonly',s=>s.get(key));
export const putDraft=(key,state)=>request('drafts','readwrite',s=>s.put(state,key));
export const removeDraft=key=>request('drafts','readwrite',s=>s.delete(key));
export const readAwards=()=>request('rewards','readonly',s=>s.get('progress'));
export async function reward(update){
 const base=await open();
 return new Promise((resolve,reject)=>{
  const tx=base.transaction('rewards','readwrite'),store=tx.objectStore('rewards'),get=store.get('progress');
  let state;
  get.onsuccess=()=>{
   state=get.result??{visited:[],done:[],saved:{},badges:{}};
   update(state);
   for(const [id,,check] of achievements)if(!state.badges[id]&&check(state))state.badges[id]=new Date().toISOString();
   store.put(state,'progress');
  };
  tx.oncomplete=()=>resolve(state);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
 });
}
const count=(state,kind)=>Object.values(state.saved).filter(k=>k===kind).length;
export const achievements=[
 ['first','Первая картина',s=>Boolean(s.firstSave)||Object.keys(s.saved).length>=1,'Первая сохранённая работа'],
 ['colors','Волшебные краски',s=>count(s,'color')>=5,'Пять завершённых раскрасок'],
 ['tiles','Мастер мозаики',s=>count(s,'mosaic')>=5,'Пять завершённых мозаик'],
 ['designer','Юный дизайнер',s=>count(s,'collage')>=5,'Пять творческих композиций'],
 ['pencil','Мастер карандаша',s=>count(s,'steps')>=5,'Пять завершённых пошаговых уроков'],
 ['artist','Сказочный художник',s=>count(s,'draw')>=10,'Десять свободных рисунков'],
 ['visit','Творческий исследователь',s=>s.visited.length>=6,'Посети шесть направлений'],
 ['master','Великий мастер Луми',s=>s.done.length>=20,'Заверши двадцать разных занятий']
];
export function recordSave(work){
 return reward(state=>{
  state.firstSave??=work.created;
  if(!work.finished)return;
  if(!work.copy)state.saved[work.id]=work.kind;
  if(work.kind!=='draw'&&work.item>=0){
   const key=work.kind+'/'+work.item;
   if(!state.done.includes(key))state.done.push(key);
  }
  if(work.kind==='draw'&&work.challenge){
   const key='draw/'+work.challenge;
   if(!state.done.includes(key))state.done.push(key);
  }
 });
}
