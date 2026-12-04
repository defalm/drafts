const lightbox=document.querySelector('#lightbox');
document.querySelectorAll('.gallery-item').forEach(button=>button.addEventListener('click',()=>{const image=button.querySelector('img');lightbox.querySelector('img').src=image.src;lightbox.querySelector('img').alt=image.alt;lightbox.querySelector('p').textContent=image.alt;lightbox.showModal()}));
lightbox.querySelector('.close').addEventListener('click',()=>lightbox.close());
lightbox.addEventListener('click',event=>{if(event.target===lightbox)lightbox.close()});

const appointment=document.querySelector('#appointment');
const dateInput=appointment.elements.date;
const now=new Date();const localDate=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);dateInput.min=localDate;dateInput.value=localDate;
['09:00','10:00','11:30','13:00','14:30','16:00'].forEach(time=>{const label=document.createElement('label');const input=document.createElement('input');input.type='radio';input.name='time';input.value=time;input.required=true;const span=document.createElement('span');span.textContent=time;label.append(input,span);appointment.querySelector('.time-slots').append(label)});
appointment.elements.phone.addEventListener('input',()=>appointment.elements.phone.setCustomValidity(''));
appointment.addEventListener('submit',event=>{event.preventDefault();const data=new FormData(appointment);if(String(data.get('phone')).replace(/\D/g,'').length<10){appointment.elements.phone.setCustomValidity('Введите телефон: минимум 10 цифр');appointment.elements.phone.reportValidity();return;}const date=new Date(data.get('date')+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'long'});document.querySelector('#booking-summary').textContent=data.get('client')+', '+data.get('service')+' · '+date+' в '+data.get('time')+'.';appointment.hidden=true;const result=document.querySelector('#booking-result');result.hidden=false;result.focus();});
document.querySelector('#booking-again').addEventListener('click',()=>{document.querySelector('#booking-result').hidden=true;appointment.hidden=false;appointment.elements.service.focus()});
