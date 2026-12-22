'use strict';
const byId = id => document.getElementById(id);
const menu = byId('menu');
function openMenu(visible) {
  menu.setAttribute('aria-expanded', String(visible));
  byId('links').classList.toggle('open',visible);
}
menu.onclick=()=>openMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click',e=>{if (!menu.contains(e.target)) openMenu(false)});
document.addEventListener('keydown',e=>{if (e.key==='Escape') openMenu(false)});
if (byId('board')) {
  const tr = document.documentElement.lang==='tr';
  const t = (a,b)=> tr ? b : a;
  const nums = Array.from({length:9}, (_,n)=>n+1);
  const indices = Array.from({length:81}, (_,i)=>i);
  const row = i=>Math.floor(i/9);
  const col = i=>i%9;
  const box = i=>Math.floor(row(i)/3)*3+Math.floor(col(i)/3);
  const peers = indices.map(i=>indices.filter(j=>j!==i && (row(i)===row(j)||col(i)===col(j)||box(i)===box(j))));
  const key='sudoku.demo.v1';
  const answer=Array.from('534678912672195348198342567859761423426853791713924856961537284287419635345286179', Number);
  const blanks=[2,23,44,55,78];
  const start=answer.map((n,i)=>blanks.includes(i)?0:n);
  const values=start.slice();
  let hintUsed=false;
  function restore(){
    try{
      const saved=JSON.parse(localStorage.getItem(key));
      if (!saved || !Array.isArray(saved.entries) || saved.entries.length!==blanks.length ||
          !saved.entries.every(v=>Number.isInteger(v) && v>=0 && v<=9)) return;
      blanks.forEach((i,k)=>values[i]=saved.entries[k]);
      hintUsed=hintUsed || saved.hintUsed===true;
    }catch{ /* Storage may be unavailable in private browsing. */ }
  }
  function save(){
    try{localStorage.setItem(key,JSON.stringify({entries:blanks.map(i=>values[i]),hintUsed}))}
    catch{ /* The current page still enforces one hint. */ }
  }
  const unfinished=()=>blanks.filter(i=>values[i]!==answer[i]);
  restore();
  let selected=unfinished()[0]??blanks[0], won=false;
  const cells = indices.map(i=>{
    const button=document.createElement('button');
    if (start[i]) button.disabled=true;
    else button.onclick=()=>{if(!won){selected=i;render()}};
    byId('board').append(button);
    return button;
  });
  for(const n of nums) {
    const button=document.createElement('button');
    button.textContent=n;
    button.onclick=()=>enter(n);
    byId('numbers').append(button);
  }
  function render(){
    won=answer.every((n,i)=>values[i]===n);
    for(const [i,button] of cells.entries()){
      const v=values[i];
      button.textContent=v||'';
      const conflict = !!v && peers[i].some(j=>values[j]===v);
      button.classList.toggle('error',conflict);
      button.classList.toggle('given',!!start[i]);
      button.classList.toggle('peer',peers[selected].includes(i));
      button.classList.toggle('same',!!v && values[selected]===v);
      button.classList.toggle('selected',!won && selected===i);
      if(!start[i]) button.setAttribute('aria-pressed',String(!won && i===selected));
      const name=[t('Row ','Satır ')+(row(i)+1),t('column ','sütun ')+(col(i)+1),v||t('empty','boş')];
      if (start[i]) name.push(t('given','sabit'));
      if (conflict) name.push(t('duplicate','tekrar'));
      button.setAttribute('aria-label',name.join(', '));
      button.tabIndex=start[i]||won?-1:0;
      if(!start[i]) button.disabled=won;
    }
    const left=blanks.filter(i=>!values[i]).length;
    byId('status').textContent=won?t('5 of 5','5 / 5'):!left?t('Check entries','Kontrol et'):
      t(left+(left===1?' cell left':' cells left'),left+' boş hücre');
    byId('hint').disabled=hintUsed||won;
    byId('quota').textContent=hintUsed?t('Hint used','Yardım kullanıldı'):t('Hint · 1 left','Yardım · 1 hak');
    byId('numbers').hidden=won;
    byId('erase').parentElement.hidden=won;
    byId('success').hidden=!won;
  }
  function enter(n){
    if(won || start[selected]) return;
    values[selected]=n;
    if(n===answer[selected]) selected=unfinished()[0]??selected;
    save();
    render();
    if(won) byId('success').focus();
  }
  byId('erase').onclick=()=>enter(0);
  byId('hint').onclick=()=>{
    if(won||hintUsed) return;
    if(values[selected]===answer[selected]) selected=unfinished()[0];
    hintUsed=true;
    enter(answer[selected]);
  };
  byId('practice').addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey) return;
    if (won) return;
    const arrows={ArrowRight:1,ArrowLeft:-1,ArrowDown:1,ArrowUp:-1};
    if (Object.hasOwn(arrows,e.key)){
      selected=blanks[(blanks.indexOf(selected)+arrows[e.key]+blanks.length)%blanks.length];
      render(); cells[selected].focus();
    } else if (/^[1-9]$/.test(e.key)) enter(Number(e.key));
    else if(['Backspace','Delete','0'].includes(e.key)) enter(0);
    else return;
    e.preventDefault();
  });
  globalThis.addEventListener('storage',event=>{
    if(event.key!==key || !event.newValue) return;
    restore();
    selected=unfinished()[0]??blanks[0];
    render();
  });
  byId('board').addEventListener('focusin',event=>{
    const i=cells.indexOf(event.target);
    if(!won && blanks.includes(i)){selected=i;render()}
  });
  render();
}
