import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {labels,ageOf} from './meta.js';
import {art,stampIds} from './art/shapes.js';
import {coloring,collage} from './art/collections.js';
import {lessons} from './art/lessons.js';
import {mosaics,pixelColors} from './art/mosaics.js';
import {flood,newSurface,backgrounds} from './surface.js';
import {blank,matches} from './mosaic.js';
import {achievements} from './storage.js';
import {descriptions,pageCount,pdfPath} from './print.js';
import {coloringPng} from './coloring-png.js';

test('contains the full Workshop catalog with valid age bands and asset references',()=>{
 assert.deepEqual(Object.values(labels).map(entries=>entries.length),[32,24,24,24,32]);
 for(const [kind,entries] of Object.entries(labels)){
  assert.equal(new Set(entries).size,entries.length);
  assert.deepEqual([...new Set(entries.map((_,i)=>ageOf(kind,i)))],[0,1,2,3]);
 }
 assert.deepEqual([coloring.length,mosaics.length,collage.length,lessons.length,descriptions.length],[32,24,24,24,32]);
 assert.equal(stampIds.length,24);assert.equal(backgrounds.length,8);
 for(const object of coloring.flat())assert.ok(art[object.id]?.length,object.id);
 for(const id of collage.flat())assert.ok(art[id]?.length,id);
 assert.equal(lessons.flat().length,139);
 assert.ok(lessons.flat().every(step=>step.label&&(step.paths.length||step.paint)));
});
test('all mosaics have exact solvable coordinates and reject a wrong color',()=>{
 for(const matrix of mosaics){
  assert.ok(matrix.every(line=>line.length===matrix.length&&line.every(c=>!c||pixelColors[c])));
  assert.ok(matches(matrix,structuredClone(matrix)));
  assert.equal(matches(matrix,blank(matrix.length)),false);
  const wrong=structuredClone(matrix);wrong[0][0]=wrong[0][0]==='R'?'B':'R';
  assert.equal(matches(matrix,wrong),false);
 }
});
test('flood uses connected regions and cannot cross a closed boundary',()=>{
 const w=17,h=13,data=new Uint8ClampedArray(w*h*4).fill(255);
 for(let y=3;y<=9;y++)for(let x=3;x<=13;x++){
  if(y!==3&&y!==9&&x!==3&&x!==13)continue;
  data.set([30,34,41,255],(y*w+x)*4);
 }
 const pic={data};flood(pic,w,h,7,5,[225,51,109,255]);
 const pixel=(x,y)=>[...data.slice((y*w+x)*4,(y*w+x)*4+4)];
 assert.deepEqual(pixel(7,5),[225,51,109,255]);
 assert.deepEqual(pixel(7,2),[255,255,255,255]);
 assert.deepEqual(pixel(3,5),[30,34,41,255]);
 flood(pic,w,h,0,0,[110,90,160,255]);
 assert.deepEqual(pixel(7,5),[225,51,109,255]);
});
test('editable pages have independent state, and eight award rules use correct thresholds',()=>{
 const page=newSurface([{id:'lumi',x:200,y:200,s:130}]);
 const copy=newSurface(page.pages[0].objects);
 copy.pages[0].objects[0].x=0;assert.equal(page.pages[0].objects[0].x,200);
 const checks=new Map(achievements.map(([key,,check])=>[key,check])),state={visited:[],done:[],saved:{},badges:{}};
 assert.ok([...checks.values()].every(testRule=>!testRule(state)));
 state.firstSave=123;assert.ok(checks.get('first')(state));
 for(const section of ['color','mosaic','collage','steps','draw','print'])state.visited.push(section);
 for(const [key,n] of [['color',5],['mosaic',5],['collage',5],['steps',5],['draw',10]]){
  for(let i=0;i<n;i++)state.saved[key+i]=key;
  if(key!=='draw')for(let i=0;i<n;i++)state.done.push(key+i);
 }
 assert.ok([...checks.values()].every(testRule=>testRule(state)));
});
test('all production PDF paths are available and the page counts sum to 78',()=>{
 for(const i of labels.print.keys()){
  const data=readFileSync(new URL('../'+pdfPath(i),import.meta.url));
  assert.equal(data.subarray(0,5).toString(),'%PDF-');
  assert.equal((data.toString('latin1').match(/\/Type\s*\/Page\b/g)??[]).length,pageCount(i));
 }
 assert.equal(labels.print.reduce((sum,_,i)=>sum+pageCount(i),0),78);
});

test('all clean coloring originals are individual 1280 × 860 PNGs',()=>{
 for(const index of labels.color.keys()){
  const png=readFileSync(new URL('../'+coloringPng(index),import.meta.url));
  assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1280,860]);
 }
});
