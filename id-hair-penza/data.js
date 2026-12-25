const services = {
  length: { name: 'Наращивание волос', subject: 'наращивание волос' },
  cut: { name: 'Стрижка', subject: 'стрижка' }
};

const masters = {
  first: { name: 'Мастер 01', demo: true },
  second: { name: 'Мастер 02', demo: true }
};

// Для пары одной работы добавьте before с путём к фото до, а photo используйте для результата.
const works = [
  { master: 'first', service: 'length', photo: 'assets/images/bronde.webp', alt: 'Гладкие длинные волосы с мягким переходом от каштанового к золотистому' },
  { master: 'second', service: 'cut', photo: 'assets/images/bob.webp', alt: 'Медное каре с ровным срезом' },
  { master: 'second', service: 'length', photo: 'assets/images/blonde.webp', alt: 'Длинные золотистые локоны' },
  { master: 'first', service: 'cut', photo: 'assets/images/layers.webp', alt: 'Текстурное каре на каштановых волосах' }
];

const courses = [
  { name: '', level: '', topics: [], practice: '', duration: '', dates: '', price: '' }
];
