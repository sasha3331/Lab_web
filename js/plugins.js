/* ЛР №10: ініціалізація Vanilla JS бібліотек, підключених через CDN (Swiper, Fancybox, Typed.js) */
document.addEventListener('DOMContentLoaded', () => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- Swiper: слайдер відгуків --- */
  if (window.Swiper) {
    new Swiper('.reviews-swiper', {
      loop: true,
      speed: 600,                          /* тривалість анімації переходу, мс */
      spaceBetween: 24,
      autoplay: reduceMotion ? false : {
        delay: 4000,                       /* пауза між автоперемиканнями, мс */
        disableOnInteraction: false,
        pauseOnMouseEnter: true
      },
      pagination: { el: '.reviews-swiper .swiper-pagination', clickable: true },
      navigation: {
        nextEl: '.reviews-swiper .swiper-button-next',
        prevEl: '.reviews-swiper .swiper-button-prev'
      },
      a11y: {
        prevSlideMessage: 'Попередній відгук',
        nextSlideMessage: 'Наступний відгук',
        paginationBulletMessage: 'Перейти до відгуку {{index}}'
      },
      /* Адаптивність: ключ — мінімальна ширина вікна (px) */
      slidesPerView: 1,
      breakpoints: {
        640:  { slidesPerView: 2 },
        1024: { slidesPerView: 3 }
      }
    });
  }

  /* --- Fancybox: галерея напрямків (група data-fancybox="directions") --- */
  if (window.Fancybox) {
    Fancybox.bind('[data-fancybox="directions"]', {
      Thumbs: { type: 'classic' },
      Images: { zoom: true },
      Toolbar: {
        display: {
          left: ['infobar'],
          middle: [],
          right: ['zoomIn', 'zoomOut', 'slideshow', 'fullscreen', 'close']
        }
      }
    });
  }

  /* --- Typed.js: ефект друку в Hero --- */
  const typedEl = document.getElementById('typed');
  if (window.Typed && typedEl && !reduceMotion) {
    typedEl.textContent = '';
    new Typed('#typed', {
      strings: ['математики', 'англійської мови', 'програмування', 'підготовки до НМТ'],
      typeSpeed: 60,
      backSpeed: 35,
      backDelay: 1600,
      loop: true
    });
  }
});
