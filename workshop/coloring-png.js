export const coloringPng=(index)=>'workshop/art/coloring/lumi-'+String(index+1).padStart(2,'0')+'.png';

export function loadColoringPng(index){
 return new Promise((resolve,reject)=>{
  const image=new Image();
  image.decoding='async';
  image.onload=()=>resolve(image);
  image.onerror=()=>reject(new Error('Could not load coloring PNG '+(index+1)));
  image.src=coloringPng(index);
 });
}
