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
  { master: 'first', service: 'length', photo: 'assets/7440132.jpg', alt: 'Длинные волосы пшеничного оттенка с мягкими волнами' },
  { master: 'second', service: 'cut', photo: 'assets/4123782.jpg', alt: 'Медное каре с ровным срезом' },
  { master: 'second', service: 'length', photo: 'assets/27604284.jpg', alt: 'Длинные каштановые локоны с карамельными прядями' },
  { master: 'first', service: 'cut', photo: 'assets/16317571.jpg', alt: 'Текстурное каре на тёмных волосах' }
];

const courses = [
  { name: '', level: '', topics: [], practice: '', duration: '', dates: '', price: '' }
];
