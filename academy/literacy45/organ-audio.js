export const organFile='./media/organ.mp3';
export const organNotes=['До','Ре','Ми','Фа','Соль','Ля'].map((name,index)=>({
 id:'organ-note-'+(index+1),file:organFile,text:name,type:'instrument',duration:.60,offset:index*.7+.03,
 source:'Оригинальный синтез Академии Луми',rights:'Оригинальные музыкальные сигналы',
 review:'Частота задана при синтезе. Проверены воспроизведение и воспроизводимый порядок нот.',
}));
