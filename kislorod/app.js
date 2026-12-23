'use strict';

const menu = document.querySelector('#menu');
const toggle = document.querySelector('.menu-button');
function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('open', open);
}
toggle.addEventListener('click', () => {
  setMenu(!menu.classList.contains('open'));
  if (menu.classList.contains('open')) menu.querySelector('a').focus();
});
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) setMenu(false);
});
matchMedia('(max-width: 920px)').addEventListener('change', () => setMenu(false));

const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
function selectTab(active) {
  tabs.forEach(tab => {
    const selected = tab === active;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
  });
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', event => {
    const targets = {
      ArrowRight: (i + 1) % tabs.length,
      ArrowLeft: (i + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    };
    const next = tabs[targets[event.key]];
    if (next) {
      event.preventDefault();
      selectTab(next);
      next.focus();
    }
  });
});

document.querySelectorAll('.group').forEach(group => {
  const link = group.querySelector('.ask');
  function updateQuestion() {
    const service = group.querySelector('input:checked').value;
    const message = 'Здравствуйте, Валерия! Меня интересует услуга „' + service +
      '“. Подскажите, пожалуйста, итоговую стоимость и ближайшее свободное время';
    link.href = 'https://wa.me/79993614353?text=' + encodeURIComponent(message);
    link.setAttribute('aria-label', 'Задать вопрос об услуге «' + service + '»');
  }
  group.addEventListener('change', updateQuestion);
  updateQuestion();
});

const works = Array.from(document.querySelectorAll('.work'));
const viewer = document.querySelector('dialog');
const photo = viewer.querySelector('img');
const caption = viewer.querySelector('figcaption');
const prev = viewer.querySelector('.prev');
const next = viewer.querySelector('.next');
let current = 0;
function showWork(index) {
  if (index < 0 || index >= works.length) return;
  current = index;
  const source = works[current].querySelector('img');
  photo.src = source.src;
  photo.alt = source.alt;
  caption.textContent = (current + 1) + ' / ' + works.length + ' · ' + source.alt;
  prev.disabled = current === 0;
  next.disabled = current === works.length - 1;
}
works.forEach((button, index) => {
  button.addEventListener('click', () => {
    showWork(index);
    viewer.showModal();
  });
});
viewer.querySelector('.close').addEventListener('click', () => viewer.close());
prev.addEventListener('click', () => showWork(current - 1));
next.addEventListener('click', () => showWork(current + 1));
viewer.addEventListener('click', event => {
  if (event.target.classList.contains('lightbox')) viewer.close();
});
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showWork(current - 1);
  if (event.key === 'ArrowRight') showWork(current + 1);
});
let start;
viewer.addEventListener('touchstart', event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
}, {passive: true});
viewer.addEventListener('touchend', event => {
  if (!start) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - start.clientX;
  if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(end.clientY - start.clientY)) {
    showWork(current + (dx > 0 ? -1 : 1));
  }
  start = null;
});
