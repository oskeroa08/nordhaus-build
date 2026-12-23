const $=s=>document.querySelector(s);
const homes=[
 {name:'Дом в соснах',photo:'pine',area:96,rate:79000,rooms:2,
 text:'Гостиная выходит на террасу. Две спальни расположены в тихой части дома, окна кухни смотрят на вход.',
 floors:[['Кухня-гостиная','Спальня','Спальня','Холл','Санузел']]},
 {name:'На берегу',photo:'lake',area:124,rate:85000,rooms:2,
 text:'Панорамное остекление вдоль берега объединяет кухню и гостиную. У кабинета отдельный выход в сад.',
 floors:[['Гостиная','Спальня','Спальня','Кухня','Кабинет']]},
 {name:'Белая роща',photo:'snow',area:158,rate:82000,rooms:3,
 text:'Первый этаж отведён для общих встреч и гостей. Наверху две спальни с видом на лес.',
 floors:[['Кухня-гостиная','Спальня','Холл','Лестница','Санузел'],['Спальня','Спальня','Холл','Лестница','Ванная']]}
];
const money=n=>n.toLocaleString('ru-RU')+' ₽';
const dialog=$('dialog'),model=$('#model'),level=$('#level'),deck=$('#deck');
let slide=0,chosen=0;
function scene(selector,index){
 const el=$(selector);
 el.className='scene '+homes[index].photo;
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
  el.animate([{opacity:.5,transform:'scale(1.035)'},{opacity:1,transform:'scale(1)'}],{duration:600,easing:'ease-out'});
}
function show(index){
 slide=(index+homes.length)%homes.length;
 scene('.hero .scene',slide);
 $('#title').textContent=homes[slide].name;
 $('#count').textContent='0'+(slide+1)+' / 03';
}
$('#next').onclick=()=>show(slide+1);
$('#prev').onclick=()=>show(slide-1);
$('#title').onclick=()=>openHome(slide);
const filters=[...document.querySelectorAll('.filters button')];
function list(filter){
 filters.forEach((b,i)=>b.setAttribute('aria-pressed',i===filter));
 $('#grid').replaceChildren();
 homes.forEach((h,i)=>{
  if(filter===1&&h.area>=100||filter===2&&h.area<100)return;
  const b=document.createElement('button');b.className='home';
  b.innerHTML=`<span class="landscape"><span class="scene ${h.photo}"></span></span>
   <span class="caption"><strong>${h.name}</strong><span>Планировка →</span></span>
   <span class="meta">${h.area} м²　/　${h.rooms} спальни　/　от ${money(h.area*h.rate)}</span>`;
  b.onclick=()=>openHome(i);$('#grid').append(b);
 });
}
filters.forEach((b,i)=>b.onclick=()=>list(i));
function openHome(i){
 chosen=i;
 const h=homes[i];
 $('#name').textContent=h.name;
 $('#spec').textContent=h.area+' м² · '+h.rooms+' спальни · '+(h.floors.length===1?'1 этаж':'2 этажа');
 $('#desc').textContent=h.text+' Схема условная, без масштаба.';
 $('#floors').replaceChildren();
 function plan(k){
  $('#plan').innerHTML=h.floors[k].map((room,j)=>'<span style="grid-column:span '+(j?1:2)+'">'+room+'</span>').join('');
  [...$('#floors').children].forEach((b,n)=>b.setAttribute('aria-pressed',n===k));
 }
 if(h.floors.length>1)h.floors.forEach((_,n)=>{
  const b=document.createElement('button');b.textContent=(n+1)+' этаж';b.onclick=()=>plan(n);
  $('#floors').append(b);
 });
 plan(0);
 dialog.showModal();
}
$('#close').onclick=()=>dialog.close();
$('#pick').onclick=()=>{
 dialog.close();model.value=chosen;calculate();$('#estimate').scrollIntoView();
};
homes.forEach((h,i)=>model.add(new Option(h.name+' · '+h.area+' м²',i)));
function calculate(){
 const h=homes[model.value];
 const total=h.area*(h.rate+Number(level.value))+(deck.checked?450000:0);
 $('output').textContent=money(total);
 if(!$('#estimate .scene').classList.contains(h.photo))scene('#estimate .scene',model.value);
}
$('#estimate').onchange=calculate;
$('#download').onclick=()=>{
 const h=homes[model.value];
 const estimate=['NORDHAUS · Демонстрационный расчёт',model.selectedOptions[0].text,
 level.selectedOptions[0].text+' · '+money(h.rate+Number(level.value))+'/м²',
 deck.checked?'Терраса 18 м² · '+money(450000):'Без террасы',
 'Итого: '+$('output').textContent,$('#estimate p').textContent].join('\n');
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob(['\ufeff',estimate],{type:'text/plain;charset=utf-8'}));
 a.download='Nordhaus-'+h.area+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
};
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'));
$('nav').onclick=()=>{if($('nav').classList.contains('open'))$('#menu').click()};
show(0);list(0);calculate();
