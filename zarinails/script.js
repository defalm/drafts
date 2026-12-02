const menuButton=document.querySelector('.menu-toggle');
const mobileNav=document.querySelector('.mobile-nav');
function closeMenu(){mobileNav.hidden=true;menuButton.setAttribute('aria-expanded','false');menuButton.setAttribute('aria-label','Открыть меню');}
menuButton.addEventListener('click',()=>{const open=menuButton.getAttribute('aria-expanded')!=='true';mobileNav.hidden=!open;menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');});
mobileNav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('click',e=>{if(!e.target.closest('.header'))closeMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
window.matchMedia('(min-width: 801px)').addEventListener('change',closeMenu);
const filters=[...document.querySelectorAll('[data-filter]')];
const cards=[...document.querySelectorAll('.work-card')];
filters.forEach(button=>button.addEventListener('click',()=>{filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));cards.forEach(card=>card.hidden=button.dataset.filter!=='all'&&card.dataset.category!==button.dataset.filter);}));
const dialog=document.querySelector('#lightbox');
const photoButtons=[...document.querySelectorAll('.work-image')];
let activePhotos=[],currentPhoto=0;
function showPhoto(){const data=activePhotos[currentPhoto].dataset;document.querySelector('#lightbox-image').src=data.image;document.querySelector('#lightbox-image').alt=data.description;document.querySelector('#lightbox-title').textContent=data.title;document.querySelector('#lightbox-description').textContent=data.description;document.querySelector('#lightbox-source').href=data.source;document.querySelector('#lightbox-book').href='https://t.me/abd_zar?text='+encodeURIComponent('Привет! Хочу обсудить похожий дизайн: '+data.source);document.querySelector('#photo-counter').textContent=`${currentPhoto+1} / ${activePhotos.length}`;}
photoButtons.forEach(button=>button.addEventListener('click',()=>{activePhotos=photoButtons.filter(b=>!b.closest('figure').hidden);currentPhoto=activePhotos.indexOf(button);showPhoto();dialog.showModal();document.body.classList.add('modal-open');}));
document.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const rect=dialog.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dialog.close();}});
dialog.addEventListener('close',()=>document.body.classList.remove('modal-open'));
function navigatePhoto(direction){currentPhoto=(currentPhoto+direction+activePhotos.length)%activePhotos.length;showPhoto();}
document.querySelector('#previous-photo').addEventListener('click',()=>navigatePhoto(-1));
document.querySelector('#next-photo').addEventListener('click',()=>navigatePhoto(1));
dialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight')navigatePhoto(1);if(e.key==='ArrowLeft')navigatePhoto(-1);});
