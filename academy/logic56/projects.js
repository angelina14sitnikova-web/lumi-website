const dbName='lumi.academy.logic56.workshop';
function database(){
  return new Promise((resolve,reject)=>{
    const call=indexedDB.open(dbName,1);
    call.onupgradeneeded=()=>call.result.createObjectStore('projects',{keyPath:'id'});
    call.onsuccess=()=>resolve(call.result);
    call.onerror=()=>reject(call.error);
    call.onblocked=()=>reject(Error('Мастерская открыта в другой вкладке.'));
  });
}
async function transaction(mode,action){
  const db=await database();
  try{
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction('projects',mode);
      const request=action(tx.objectStore('projects'));
      tx.oncomplete=()=>resolve(request.result);
      tx.onerror=()=>reject(tx.error);
      tx.onabort=()=>reject(tx.error??Error('Операция отменена.'));
    });
  }finally{db.close();}
}
export const saveProject=project=>transaction('readwrite',store=>store.put(project));
export const listProjects=()=>transaction('readonly',store=>store.getAll());
export const removeProject=id=>transaction('readwrite',store=>store.delete(id));
