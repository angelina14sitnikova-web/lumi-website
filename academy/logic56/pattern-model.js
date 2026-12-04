export const repeated=(block,length)=>Array.from({length},(_,index)=>block[index%block.length]);
export const signature=block=>{const values=[...new Set(block)];return block.map(id=>values.indexOf(id)).join('');};

export function patternCandidates(visible,bank,period,positions){
  if(period<1||period>4||!bank.length||bank.length>8)return [];
  const found=new Map();
  function visit(block){
    if(block.length<period){
      for(const token of bank)visit([...block,token]);
      return;
    }
    if(!visible.every((value,index)=>positions.includes(index)||value===block[index%period]))return;
    const answer=positions.map(index=>block[index%period]);
    found.set(answer.join(','),answer);
  }
  visit([]);
  return [...found.values()];
}
export function patternAnswers(round){
  const target=round.positions.map(index=>round.block[index%round.block.length]);
  return round.showBlock ? [target] : patternCandidates(round.visible,round.objects.map((_,i)=>i),round.block.length,round.positions);
}
export function patternReady(round){
  if(round.mode!=='pattern')return true;
  const answers=patternAnswers(round);
  const target=round.positions.map(i=>round.block[i%round.block.length]);
  if(answers.length!==1||!answers[0].every((id,i)=>id===target[i]))return false;
  if(round.correction)return round.positions.every(i=>round.visible[i]!==round.block[i%round.block.length]);
  if(round.showBlock)return true;
  const copies=Array.from({length:Math.floor(round.visible.length/round.block.length)},(_,i)=>i)
    .filter(i=>round.visible.slice(i*round.block.length,(i+1)*round.block.length).every(value=>value!==null));
  return copies.length>=2;
}
export function patternBuildAnswer(r,value){
  const {block,row}=value??{};
  if(!Array.isArray(block)||!Array.isArray(row)||!block.length||block.length>4||row.length>28||
    !block.concat(row).every(i=>Number.isInteger(i)&&i>=0&&i<r.objects.length))return false;
  if(!r.signatures.includes(signature(block))||row.length<block.length*2||row.length%block.length!==0)return false;
  if(r.twoTraits){
    const cards=block.map(index=>r.objects[index]);
    if(new Set(cards.map(card=>card.color)).size<2||new Set(cards.map(card=>card.shape)).size<2)return false;
  }
  return row.every((id,i)=>id===block[i%block.length])&&(!r.named||value.saved===true);
}
