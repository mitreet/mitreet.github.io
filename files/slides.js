// Tapping, arrow keys and the "1 / 11" count for a slide viewer. Swiping works without this.
const SETTLE_TIME = 120; // how long a swipe must pause before it counts as finished, in ms
const BACK_AREA = 1 / 3; // tapping this much of a slide, from its left edge, goes back

for (const viewer of document.querySelectorAll('.slides')) {
  const strip = viewer.querySelector('ol');
  const count = viewer.querySelector('.slides-controls span');
  const total = strip.children.length;
  let slide = 0;
  let settling;

  const show = (number) => {
    slide = number;
    count.textContent = `${slide + 1} / ${total}`;
  };
  const goTo = (number, behavior) => {
    show(number);
    strip.scrollTo({ left: slide * strip.clientWidth, behavior });
  };
  const move = (step) => {
    const next = slide + step;
    if (next < 0) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (next === total) goTo(0, 'instant'); // after the last slide, start again
    else goTo(next, calm ? 'instant' : 'smooth');
  };

  strip.addEventListener('click', (event) => {
    const { left, width } = strip.getBoundingClientRect();
    move(event.clientX - left < width * BACK_AREA ? -1 : 1);
  });
  strip.addEventListener('keydown', (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    move(step);
  });
  strip.addEventListener('scroll', () => {
    clearTimeout(settling);
    settling = setTimeout(() => show(Math.round(strip.scrollLeft / strip.clientWidth)), SETTLE_TIME);
  });
  show(0);
  // Stay on the same slide when the page changes width, such as when a phone is turned.
  new ResizeObserver(() => goTo(slide, 'instant')).observe(strip);
}
