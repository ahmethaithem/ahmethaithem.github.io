'use strict';
const $ = id => document.getElementById(id);
const root = document.documentElement;
const shots = [...document.querySelectorAll('.shot')];
const viewer = $('viewer'), rail = $('rail'), nav = $('nav');
let en=false, current=0, dragStart=null;
const text=(ar,english)=>en?english:ar;
function menu(show) {
  nav.classList.toggle('open', show);
  $('toggle').setAttribute('aria-expanded',String(show));
  $('toggle').querySelector('use').setAttribute('href',show?'#close':'#menu');
}
$('toggle').onclick=()=>menu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#toggle'))menu(false)});
const translations = [...document.querySelectorAll('[data-en],[data-alt],[data-label]')].map(el=>{
  const attr=el.hasAttribute('data-en')?'textContent':el.hasAttribute('data-alt')?'alt':'ariaLabel';
  const value=attr==='ariaLabel'?el.getAttribute('aria-label'):el[attr];
  const english=el.dataset.en||el.dataset.alt||el.dataset.label;
  return ()=>{if(attr==='ariaLabel')el.setAttribute('aria-label',text(value,english));else el[attr]=text(value,english)};
});
function language(english){
  const first=position();
  en=english;root.lang=en?'en':'ar';root.dir=en?'ltr':'rtl';
  translations.forEach(apply=>apply());
  document.title=text('Battle of Crowns | معركة التيجان','Battle of Crowns | Strategy game');
  $('privacy').href='https://battle-of-crowns-privacy.ahmethaithem.chatgpt.site/'+(en?'':'ar.html');
  draw();dots();slide(first,false);
}
$('lang').onclick=()=>{
  language(!en);
  try{localStorage.setItem('crown-site-language',root.lang)}catch{}
};
function step(){return shots[1].offsetLeft-shots[0].offsetLeft}
function max(){return Math.max(0,shots.length-Number(getComputedStyle(rail).getPropertyValue('--count')))}
function position(){return Math.min(max(),Math.max(0,Math.round(rail.scrollLeft/step())||0))}
function slide(i,smooth=true){
  const j=i<0?max():i>max()?0:i;
  rail.scrollTo({left:step()*j,behavior:smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'});
}
function highlight(){[...$('dots').children].forEach((d,i)=>d.setAttribute('aria-current',String(i===position())))}
function dots(){
  $('dots').replaceChildren();
  for(let i=0;i<=max();i++){
    const d=document.createElement('button');
    d.setAttribute('aria-label',text('عرض المجموعة ','Show group ')+(i+1));d.onclick=()=>slide(i);$('dots').appendChild(d);
  }highlight();
}
$('back').onclick=()=>slide(position()-1);
$('forward').onclick=()=>slide(position()+1);
rail.addEventListener('scroll',highlight,{passive:true});
window.addEventListener('resize',()=>{dots();if(innerWidth>900)menu(false)});
function view(i){
  current=(i+shots.length)%shots.length;
  const shot=shots[current], img=shot.querySelector('img');
  $('large').src=img.src;$('large').alt=img.alt;
  $('caption').textContent=img.alt+' · '+shot.querySelector('small').textContent+'  ('+(current+1)+' / 8)';
  if(!viewer.open)viewer.showModal();
}
document.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>view(Number(b.dataset.index)));
$('exit').onclick=()=>viewer.close();
viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
$('previous').onclick=()=>view(current-1);
$('next').onclick=()=>view(current+1);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')menu(false);
  if(!viewer.open)return;
  if(e.key==='ArrowRight')view(current+(en?1:-1));
  if(e.key==='ArrowLeft')view(current+(en?-1:1));
});
$('large').addEventListener('touchstart',e=>{dragStart=e.touches.length===1?e.touches[0].clientX:null},{passive:true});
$('large').addEventListener('touchend',e=>{
  if(dragStart===null)return;
  const dx=e.changedTouches[0].clientX-dragStart;
  if(Math.abs(dx)>45)view(current+Math.sign(dx)*(en?-1:1));
  dragStart=null;
},{passive:true});
const lands=[...document.querySelectorAll('.land')], roads=[...document.querySelectorAll('.route')];
const prompts=[
 ['اسحب من التاج الأزرق إلى الدرع، أو اضغط عليهما بالترتيب.','Drag from the blue crown to the shield, or tap them in order.'],
 ['أرسلت 21 جندياً وتغلّبت على 5. اسحب من التاج الأوسط إلى الأحمر.','You sent 21 troops and defeated 5. Drag from the middle crown to the red one.'],
 ['فزت! هزم 11 جندياً الحامية الحمراء وبقي جنديان لحراسة الأرض.','Victory! Your 11 troops defeated 9 defenders. Two remain to guard the new land.']
];
const shield=lands[1].querySelector('svg').cloneNode(true);
let phase=0,selected=false,pointer=null;
function draw(){
  const nums=[[30,5,9],[9,16,9],[9,5,2]][phase];
  lands.forEach((b,i)=>{
    const blue=i<=phase;
    b.className='land '+(blue?'blue':i===1?'neutral':'red')+(phase===i&&phase<2?' active':'');
    b.querySelector('strong').textContent=nums[i];
    if(i===1)b.firstElementChild.replaceWith((blue?lands[0].querySelector('img'):shield).cloneNode(true));
    b.setAttribute('aria-label',text(blue?'تاج أزرق':i===1?'درع محايد':'تاج أحمر',blue?'Blue crown':i===1?'Neutral shield':'Red crown')+' '+nums[i]);
    b.setAttribute('aria-pressed',String(selected&&i===phase));
  });
  roads.forEach((r,i)=>r.classList.toggle('go',phase===i));
  $('hint').textContent=prompts[phase][en?1:0];
}
function choose(n){
  if(phase===2)return;
  if(n===phase){
    selected=true;draw();
    $('hint').textContent=phase===0?text('اضغط على الدرع لإرسال 21 جندياً.','Tap the shield to send 21 troops.'):text('اضغط على التاج الأحمر لإرسال 11 جندياً.','Tap the red crown to send 11 troops.');
  }else if(n===phase+1&&selected){phase++;selected=false;draw()}
  else $('hint').textContent=selected?text('اختر الأرض المجاورة باتجاه السهم.','Follow the arrow to the neighboring land.'):text('ابدأ بالتاج المحاط باللون الذهبي.','Start at the crown with the golden outline.');
}
lands.forEach((b,i)=>{
 b.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;pointer=i;b.setPointerCapture(e.pointerId);if(i===phase)choose(i)});
 b.addEventListener('pointerup',e=>{
   if(pointer===null||!e.isPrimary)return;
   const t=document.elementFromPoint(e.clientX,e.clientY)?.closest('.land');pointer=null;
   if(t)choose(Number(t.dataset.land));
 });
 b.addEventListener('pointercancel',()=>{pointer=null});
 b.addEventListener('click',e=>{if(e.detail===0)choose(i)});
});
$('reset').onclick=()=>{phase=0;selected=false;draw()};
let preferred='ar';
try{preferred=localStorage.getItem('crown-site-language')||'ar'}catch{}
language(preferred==='en');
