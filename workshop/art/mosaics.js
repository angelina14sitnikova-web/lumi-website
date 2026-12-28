export const pixelColors={R:'#de7194',Y:'#f1c66d',G:'#90bd88',B:'#79aadf',P:'#af93df',O:'#e9a079',N:'#7b5e66',C:'#f1d4ae',W:'#f9f2d5',K:'#58416c'};
const drafts=[
 'R.R./RRRR/RRRR/.RR.','..Y../.YYY./YYYYY/.YYY./..Y..','..P../.PYP./..P../..G../.GGG.','..G../.RRR./RRRRR/RRRRR/.RRR.','..Y../Y.Y.Y/.YYY./.YYY./Y...Y','B..B/.YY./.YY./B..B',
 'P...P/PP.PP/.PKP./.PKP./B...B','..R../.RRR./RRRRR/.YBY./.YNY.','..BBB./.BBKBR/BBBBRR/BBBBBR/.BBB.R/......','.PPP../PPPPP./PPPPP./.PPP../..P.../..N...','..Y../..G../.GGG./GGGGG/..N..','..RR../.RRRR./RRWRRR/RRWWRR/..CC../..CC..',
 '.CCCCC./CCCCCCC/CBCCCB C/CKCCCKC/.CCNCC./..BBB../...B...', 'P.....P/PP...PP/PPPPPPP/PKPPPKP/PPPNPPP/.PPPPP./..PPP..',
 '..RRRR../.ROOOOR./ROY Y Y YOR/ROY GG YOR/ROYG GYOR/ROY..YOR/RO....OR/R......R',
 '...R.../..RWR../..WWW../..WBW../.PWWWP./PPWW WPP/..OOO../...O...',
 '..P.P../...P.../.RRPRR./YYYYYYY/.RRP RR./.RRPRR./.RRPRR.',
 '...P.../..PPP../.P Y YP./PPYYYPP/.PYYYP./..PGP../..GGG..',
 '.......... /........../..P....P../.PPP..PPP./.NPN..NPN./.NPNPPNPN./.NPNNPNNN./.NNBNBNNN./.NNNBNNNN./..........',
 '........../.N......N./.NN....NN./.NCCCCCCN./NNCKCCKCNN/NNCCCCCCNN/.NNNCYNNN./.NPNNNNPN./..NNNNNN../...Y..Y...',
 '........../...WWWW.../..WWWWWW../..WBBBBW../..WBBBBW../...WWWW.../..WWPWWW../.WWWWW WW W./..WWWWWW../..OO..OO..',
 'BBBBBBBBBBBB/BBBBBBBBBBBB/BBYYYBBBBBRR/ BYYKYYBBBRRR/BBYYYYRRBBBB/BBBYYBBBBBBB/BBBBBBBBBBBB/BBBG BBBBBGBB/BBBG BGBBGGBB/BBGGGGGGGGGB/CCGGCGGCCGCC/CCCCCCCCCCCC',
 {sym:['P.....','PP....','PPP...','PYYP..','PPYYP.','.PPPPK','..PPPK','.PPBBK','PBBPP.','PPPP..','.PP...','......']},
 {sym:['..O...','..P...','OYBYO.','.BYB..','OYBGR.','..YRRB','..YRRB','OYBGR.','.BYB..','OYBYO.','..P...','..O...']}
];
export const mosaics=drafts.map((pattern,i)=>{
 const n=[4,5,5,5,5,4,5,5,6,6,5,6,7,7,8,8,7,7,10,10,10,12,12,12][i];
 const rows=typeof pattern==='string'?pattern.replaceAll(' ','').split('/'):pattern.sym.map(row=>row+[...row].reverse().join(''));
 if(rows.length!==n||rows.some(row=>row.length>n||[...row].some(k=>k!=='.'&&!pixelColors[k])))throw new Error('Invalid mosaic '+(i+1)+' '+rows.map(row=>row.length));
 return rows.map(row=>[...row.padEnd(n,'.')].map(c=>c==='.'?'':c));
});
