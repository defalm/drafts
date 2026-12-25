const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const whatsapp = message => 'https://wa.me/79374157788?text=' + encodeURIComponent(message);

function inquiry(service, master, result = false) {
  const who = master && !master.demo ? ' Мастер — ' + master.name + '.' : '';
  const wish = result ? ' Хочу такой результат, как на фото. Могу прислать пример.' : '';
  return whatsapp('Здравствуйте! Интересует ' + services[service].subject + '.' + who + wish +
    ' Подскажите, пожалуйста, стоимость и ближайшее время для записи.');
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
  $('.steps').setAttribute('aria-label', 'Фото ' + (current+1) + ' из ' + slides.length);
}
showSlide(0);
$('.prev').onclick = () => showSlide(current-1);
$('.next').onclick = () => showSlide(current+1);
let start;
$('.showcase').addEventListener('touchstart', e => { start = e.touches[0]; }, {passive:true});
$('.showcase').addEventListener('touchend', e => {
  const end = e.changedTouches[0];
  const dx = start.clientX - end.clientX;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(start.clientY - end.clientY)) showSlide(current + Math.sign(dx));
});

const viewer = $('#viewer');
function showWork(work) {
  const master = masters[work.master];
  $('#viewer-title').textContent = services[work.service].name;
  $('#stylist').textContent = master.name + (master.demo ? ' · Демо' : '');
  $('#want').href = inquiry(work.service, master, true);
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
  viewer.showModal();
}

function filter(kind) {
  $$('.filters button').forEach(button => button.setAttribute('aria-pressed', button.dataset.filter === kind));
  $('.grid').replaceChildren();
  for (const work of works) {
    if (kind !== 'all' && work.service !== kind) continue;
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

// На первом экране уже есть обе основные кнопки.
new IntersectionObserver(([entry]) => { $('.dock').hidden = entry.isIntersecting; }).observe($('.actions'));
