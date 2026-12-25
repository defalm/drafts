const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const whatsapp = message => 'https://wa.me/79374157788?text=' + encodeURIComponent(message);

function inquiry(service, master, photo) {
  const who = master && !master.demo ? ' Мастер — ' + master.name + '.' : '';
  const wish = photo ? ' Хочу такой результат, как на фото.' : '';
  const example = photo && location.protocol === 'https:' ? ' Пример: ' + new URL(photo, location.href).href : '';
  return whatsapp('Здравствуйте! Интересует ' + services[service].subject + '.' + who + wish +
    ' Подскажите, пожалуйста, стоимость и ближайшее время для записи.' + example);
}

function node(tag, value, className) {
  const el = document.createElement(tag);
  if (value) el.textContent = value;
  if (className) el.className = className;
  return el;
}

function chat(label, url, style) {
  const a = node('a', label, style);
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener';
  return a;
}

const menu = $('#menu');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', open);
  $('#nav').classList.toggle('open', open);
}
menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#nav').classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});

const slides = $$('.showcase img');
let current = 0;
function showSlide(index) {
  current = (index + slides.length) % slides.length;
  slides.forEach((s,i) => { s.hidden = i !== current; });
  $('.steps').replaceChildren(...slides.map((_,i) => node('span', '', i === current ? 'active' : '')));
  $('#current').textContent = String(current + 1).padStart(2, '0');
}
showSlide(0);
$('.showcase .prev').onclick = () => showSlide(current-1);
$('.showcase .next').onclick = () => showSlide(current+1);
function swipe(element, move) {
  let start;
  element.addEventListener('touchstart', e => { start = e.touches.length === 1 && !e.target.matches('input') ? e.touches[0] : null; }, {passive:true});
  element.addEventListener('touchend', e => {
    if (!start) return;
    const end = e.changedTouches[0];
    const dx = start.clientX - end.clientX;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(start.clientY - end.clientY)) move(Math.sign(dx));
  });
}
swipe($('.showcase'), delta => showSlide(current + delta));

const viewer = $('#viewer');
let visibleWorks = [];
let selectedWork;
function moveWork(delta) {
  const pos = visibleWorks.indexOf(selectedWork);
  showWork(visibleWorks[(pos + delta + visibleWorks.length) % visibleWorks.length]);
}
$('#viewer .prev').onclick = () => moveWork(-1);
$('#viewer .next').onclick = () => moveWork(1);
viewer.addEventListener('keydown', e => {
  if (e.target.matches('input')) return;
  if (e.key === 'ArrowLeft') moveWork(-1);
  if (e.key === 'ArrowRight') moveWork(1);
});
swipe($('.viewer-photo'), moveWork);

function showWork(work) {
  selectedWork = work;
  const master = masters[work.master];
  $('#viewer-title').textContent = services[work.service].name;
  $('#stylist').textContent = master.name + (master.demo ? ' · Демо' : '');
  $('#want').href = inquiry(work.service, master, work.photo);
  const area = $('#images');
  const after = new Image();
  after.src = work.photo;
  after.alt = work.alt;
  area.replaceChildren(after);
  if (work.before) {
    const before = new Image();
    before.src = work.before;
    before.alt = 'До процедуры';
    before.className = 'before';
    const slider = node('input');
    slider.type = 'range';
    slider.value = 50;
    slider.setAttribute('aria-label', 'Сравнить до и после');
    slider.oninput = () => area.style.setProperty('--split', slider.value + '%');
    slider.oninput();
    area.append(before, node('span','До'),node('span','После'),slider);
  }
  if (!viewer.open) viewer.showModal();
}

function filter(kind) {
  $$('.filters button').forEach(button => button.setAttribute('aria-pressed', button.dataset.filter === kind));
  $('.grid').replaceChildren();
  visibleWorks = works.filter(work => kind === 'all' || work.service === kind);
  $$('.viewer-photo button').forEach(button => button.hidden = visibleWorks.length < 2);
  for (const work of visibleWorks) {
    const master = masters[work.master];
    const card = node('article');
    const button = node('button', '', 'work');
    const frame = node('span','','frame');
    const img = new Image();
    img.src = work.photo;
    img.alt = work.alt;
    frame.innerHTML = '<svg aria-hidden="true"><use href="#zoom"/></svg>';
    frame.prepend(img);
    button.append(frame, node('span',services[work.service].name,'service'), node('span', master.name + (master.demo ? ' · Демо' : ''),'author'));
    button.onclick = () => showWork(work);
    card.append(button);
    if (!master.demo) card.append(chat('Записаться', inquiry(work.service,master),'link'));
    $('.grid').append(card);
  }
}
$$('.filters button').forEach(b => b.onclick = () => filter(b.dataset.filter));
filter('all');

for (const [key, service] of Object.entries(services)) {
  const row = node('div');
  row.append(node('h3', service.name),chat('Уточнить стоимость',inquiry(key),'btn outline'));
  $('#prices').append(row);
  $('#choices').append(chat(service.name,inquiry(key),'btn outline'));
}

for (const course of courses) {
  const block = node('article');
  if (course.name) block.append(node('h3',course.name));
  const fields = {level:'Уровень',topics:'Программа',practice:'Практика',duration:'Длительность',dates:'Даты',price:'Стоимость'};
  for (const [key,label] of Object.entries(fields)) {
    const value = Array.isArray(course[key]) ? course[key].join(' · ') : course[key];
    if (value) block.append(node('p',label + ' — ' + value));
  }
  if (block.childElementCount) $('#courses').append(block);
}
$('#study').href = whatsapp('Здравствуйте! Интересует обучение в ID H.A.I.R. Пришлите, пожалуйста, программу, стоимость и ближайшие даты. Подскажите, какой уровень подготовки нужен?');

$$('[data-book]').forEach(button => button.onclick = () => $('#booking').showModal());
$$('dialog').forEach(dialog => {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.onclick = e => {
    const {left,right,top,bottom} = dialog.getBoundingClientRect();
    if (e.target === dialog && (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom)) dialog.close();
  };
});

$('#whatsapp').href = whatsapp('Здравствуйте! Хочу записаться в ID H.A.I.R. Подскажите, пожалуйста, ближайшее свободное время.');
