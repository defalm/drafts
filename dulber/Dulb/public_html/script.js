const lightbox=document.querySelector('#lightbox');
document.querySelectorAll('.gallery-item').forEach(button=>button.addEventListener('click',()=>{const image=button.querySelector('img');lightbox.querySelector('img').src=image.src;lightbox.querySelector('img').alt=image.alt;lightbox.querySelector('p').textContent=image.alt;lightbox.showModal()}));
lightbox.querySelector('.close').addEventListener('click',()=>lightbox.close());
lightbox.addEventListener('click',event=>{if(event.target===lightbox)lightbox.close()});
const rub=p=>typeof p==='number'?p.toLocaleString('ru-RU')+' ₽':p+' ₽';
const cat=document.querySelector('#category'), service=document.querySelector('#service'), date=document.querySelector('#date'), time=document.querySelector('#time'), summary=document.querySelector('#booking-summary');
const list=document.querySelector('#price-list');
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
const records=catalog.map(c=>c.groups.flatMap(([name,duration,desc,items])=>items.map(([label,price])=>({name,label,price,duration}))));
function priceSummary(title, info, kind){
 const head=el('summary',kind==='category'?'price-category-summary':'price-group-summary');
 const label=el('span','price-summary-title',title);
 head.append(label);
 if(info)head.append(el('span','price-summary-meta',info));
 const chevron=el('span','price-chevron');chevron.setAttribute('aria-hidden','true');head.append(chevron);
 return head;
}
function showPrices(){
 list.replaceChildren();
 catalog.forEach((c,ci)=>{
  const block=el('details','price-category');
  const count=records[ci].length;
  const positions=count===1?'позиция':count>=2&&count<=4?'позиции':'позиций';
  block.append(priceSummary(c.title,count+' '+positions,'category'));
  const body=el('div','price-category-body');
  let ri=0;
  c.groups.forEach(([name,duration,desc,items])=>{
   const grouped=c.groups.length>1;
   const group=el(grouped?'details':'div',grouped?'price-group price-subgroup':'price-group price-group-single');
   if(grouped)group.append(priceSummary(name,duration,'group'));
   else {
    const heading=el('div','price-group-heading');
    if(name!==c.title)heading.append(el('h4','',name));
    if(duration)heading.append(el('span','duration',duration));
    if(heading.childElementCount)group.append(heading);
   }
   const content=el('div','price-group-body');
   if(desc)content.append(el('p','service-description',desc));
   items.forEach(([label,price])=>{
    const idx=ri++;
    const row=el('div','price-row');
    row.append(el('span','',label),el('strong','',rub(price)));
    const b=el('button','price-book','Записаться');
    b.type='button';b.setAttribute('aria-label','Записаться: '+name+' — '+label);
    b.onclick=()=>{cat.value=String(ci);updateServices();service.value=String(idx);updateSummary();document.querySelector('#booking').scrollIntoView();service.focus({preventScroll:true});};
    row.append(b);content.append(row);
   });
   group.append(content);body.append(group);
  });
  block.append(body);list.append(block);
 });
}
document.querySelector('#expand-prices').addEventListener('click',()=>list.querySelectorAll('details').forEach(section=>section.open=true));
document.querySelector('#collapse-prices').addEventListener('click',()=>list.querySelectorAll('details').forEach(section=>section.open=false));
catalog.forEach((c,i)=>cat.add(new Option(c.title,i)));
function updateServices(){service.replaceChildren();records[Number(cat.value)].forEach((r,i)=>service.add(new Option(r.name===r.label?r.name:r.name+' — '+r.label,i)));updateSummary()}
function updateSummary(){const r=records[Number(cat.value)]?.[Number(service.value)];if(r)summary.textContent='Стоимость: '+rub(r.price)+(r.duration?' · '+r.duration:' · Продолжительность уточнит мастер')}
cat.addEventListener('change',updateServices);service.addEventListener('change',updateSummary);
const localDate=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'}).format(new Date());date.min=localDate;date.value=localDate;
for(let h=9;h<18;h++)for(const m of ['00','30']){const t=String(h).padStart(2,'0')+':'+m;time.add(new Option(t,t))}
const bookingForm=document.querySelector('#booking-form'), submitButton=document.querySelector('#booking-submit'), bookingNote=document.querySelector('#booking-note'), bookingResult=document.querySelector('#booking-result');
let telegramReady=false, sending=false;
function setMode(ready){
 telegramReady=ready;
 submitButton.textContent=ready?'Отправить заявку':'Отправить заявку в WhatsApp';
 bookingNote.textContent=ready?'Заявка поступит мастеру. Желаемое время не бронируется автоматически — дождитесь подтверждения по телефону.':'Желаемое время не бронируется автоматически. При отправке откроется WhatsApp с текстом заявки.';
}
function feedback(message,type){
 bookingResult.hidden=false;bookingResult.textContent=message;bookingResult.dataset.type=type;
}
async function refreshBooking(){
 submitButton.disabled=true;
 try{
  const response=await fetch('booking-api.php',{cache:'no-store',signal:AbortSignal.timeout(7000)});
  const result=await response.json();
  setMode(response.ok&&result.ready===true);
 }catch{setMode(false)}
 finally{submitButton.disabled=false}
}
bookingForm.addEventListener('submit',async e=>{
 e.preventDefault();if(sending)return;
 const name=document.querySelector('#client-name').value.trim(),phone=document.querySelector('#client-phone').value.trim(),consent=document.querySelector('#booking-consent').checked;
 if(!/^[+0-9 ()–.-]{7,30}$/.test(phone)||phone.replace(/\D/g,'').length<7||phone.replace(/\D/g,'').length>15){feedback('Введите корректный номер телефона.','error');document.querySelector('#client-phone').focus();return;}
 if(name.length<2||!consent){feedback('Укажите имя и подтвердите согласие на передачу заявки.','error');return;}
 const r=records[Number(cat.value)][Number(service.value)];
 const payload={category:Number(cat.value),service:Number(service.value),date:date.value,time:time.value,name,phone,consent,website:document.querySelector('#website').value};
 if(!telegramReady){
  const formatted=date.value.split('-').reverse().join('.');
  const message=['Здравствуйте! Хочу записаться в салон «Дюльбер».','Услуга: '+r.name+(r.name===r.label?'':' — '+r.label),'Стоимость по прайсу: '+rub(r.price),'Желаемая дата: '+formatted,'Желаемое время: '+time.value,'Имя: '+name,'Телефон: '+phone,'Подтвердите, пожалуйста, возможность записи.'].join('\n');
  window.location.href='https://wa.me/79780647282?text='+encodeURIComponent(message);return;
 }
 sending=true;submitButton.disabled=true;submitButton.textContent='Отправляем…';
 feedback('Отправляем заявку мастеру…','pending');
 try{
  const response=await fetch('booking-api.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(20000)});
  const result=await response.json();
  if(!response.ok||result.ok!==true){feedback(result.message||'Не удалось отправить заявку. Попробуйте ещё раз или позвоните в салон.','error');return;}
  feedback('Заявка отправлена! Мастер свяжется с вами для подтверждения даты и времени. Номер: '+result.requestId+'.','success');
  document.querySelector('#client-name').value='';document.querySelector('#client-phone').value='';document.querySelector('#booking-consent').checked=false;
 }catch{feedback('Не удалось подтвердить отправку. Позвоните в салон, чтобы уточнить, получена ли заявка.','error')}
 finally{sending=false;submitButton.disabled=false;submitButton.textContent='Отправить заявку'}
});
updateServices();showPrices();refreshBooking();
