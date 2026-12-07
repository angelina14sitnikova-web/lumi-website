const database='lumi-memory56-projects';
const store='projects';
function open(){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open(database,1);
  request.onupgradeneeded=()=>request.result.createObjectStore(store,{keyPath:'id'});
  request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
  request.onblocked=()=>reject(new Error('Хранилище занято в другой вкладке.'));
 });
}
async function run(mode,command){
 const db=await open();
 try{
  return await new Promise((resolve,reject)=>{
   const transaction=db.transaction(store,mode),request=command(transaction.objectStore(store));
   transaction.oncomplete=()=>resolve(request.result);
   transaction.onerror=()=>reject(transaction.error);
   transaction.onabort=()=>reject(transaction.error);
  });
 }finally{db.close();}
}
export const listProjects=()=>run('readonly',projects=>projects.getAll());
export const saveProject=project=>run('readwrite',projects=>projects.put(structuredClone(project)));
export const deleteProject=id=>run('readwrite',projects=>projects.delete(id));
