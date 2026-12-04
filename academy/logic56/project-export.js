async function raster(art) {
  const format=art.getAttribute('viewBox').split(/\s+/).map(Number);
  const height=Math.round(960*format[3]/format[2]);
  const source=art.cloneNode(true);
  source.setAttribute('width','960');source.setAttribute('height',height);
  const image=new Image();
  image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(source));
  await image.decode();
  const canvas=Object.assign(document.createElement('canvas'),{width:960,height});
  canvas.getContext('2d').drawImage(image,0,0);
  return canvas;
}
export async function exportArtwork(art,filename) {
  const canvas=await raster(art), blob=await new Promise(resolve=>canvas.toBlob(resolve));
  if(!blob)throw Error('PNG unavailable');
  const link=document.createElement('a'),url=URL.createObjectURL(blob);
  link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
export async function printArtwork(art) {
  const canvas=await raster(art), node=document.createElement('div'),image=new Image();
  node.className='relic-print';node.append(image);image.src=canvas.toDataURL();await image.decode();
  document.body.append(node);
  try{window.print();}finally{node.remove();}
}
