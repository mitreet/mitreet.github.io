// The home page sky: big loose stars that react to the mouse, tiny background stars, and shooting stars.

// Where the big stars go: [left, top, size in px], with left and top in % of the star layer.
const HOME = [[24, 8, 28], [33, 14, 18], [77, 7, 23], [85, 18, 28], [91, 13, 18], [3, 30, 23], [11, 29, 28], [97, 22, 18], [6, 73, 23], [16, 84, 28], [8, 92, 18], [27, 89, 23], [36, 86, 28], [44, 93, 18], [82, 90, 23], [90, 78, 28], [95, 93, 18]];
const TOP_STRIP = [[8, 20, 28], [41, 16, 18], [22, 86, 23], [40, 80, 28], [71, 18, 18]];

const REACH = 120; // how close the mouse must be for sparkles to react, in px
const CLICK_REACH = 40;
const SPARKS = 9;
const DUST_SPACING = 58; // average gap between the tiny background stars, in px; lower means more of them
const DUST_DRIFT = 14; // furthest the tiny stars shift as the mouse moves, in px
const SHOOTING_STAR_GAP = [6000, 13000]; // shortest and longest wait between shooting stars, in ms
const STAR_SHAPE = 'M14 1l3.1 9.5h10l-8.1 5.9 3.1 9.6-8.1-5.9-8.1 5.9 3.1-9.6L.9 10.5h10z';

const hasSideRoom = matchMedia('(min-width: 1200px)');
const calm = matchMedia('(prefers-reduced-motion: reduce)');

const layer = document.createElement('div');
layer.setAttribute('aria-hidden', 'true');
document.body.append(layer);
let dust; // the <g> of tiny background stars
let stars = []; // { element, x, y }, x and y being the centre in px

function svg(tag, attributes = {}, children = []) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  element.append(...children);
  return element;
}

// Same "random" numbers every time, so the sky doesn't change between visits.
function seededRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

function makeSparkle(className, x, y, size) {
  const element = svg('svg', { class: className, viewBox: '0 0 28 28' }, [svg('path', { d: STAR_SHAPE })]);
  element.style.cssText = `left: ${x - size / 2}px; top: ${y - size / 2}px; width: ${size}px; height: ${size}px`;
  return element;
}

// Parts of the layer that hold text or the photo, where tiny stars would get in the way of reading.
function contentAreas(box) {
  const areas = [...document.querySelectorAll('.portrait, .intro')].map((element) => element.getBoundingClientRect());
  return areas.map(({ left, right, top, bottom }) => ({
    left: left - box.left - 16,
    right: right - box.left + 16,
    top: top - box.top - 16,
    bottom: bottom - box.top + 16,
  }));
}

function makeDust(box, wide) {
  const random = seededRandom(20);
  const avoid = wide ? contentAreas(box) : [];
  const count = Math.round((box.width * box.height) / DUST_SPACING ** 2 * (wide ? 2 : 3));
  const dots = [];
  for (let i = 0; i < count; i += 1) {
    const [x, y, size, bright, keep] = [random() * box.width, random() * box.height, random(), random(), random()];
    // Thicker along a slanting band, like the Milky Way.
    const fromBand = (x / box.width + y / box.height - 1) / 0.35;
    const inTheWay = avoid.some(({ left, right, top, bottom }) => x > left && x < right && y > top && y < bottom);
    if (inTheWay || keep > 0.4 + 0.6 * Math.exp(-(fromBand ** 2))) continue;
    const dot = svg('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: (0.5 + 1.2 * size ** 3).toFixed(2), opacity: (0.3 + 0.6 * bright).toFixed(2) });
    if (i % 4 === 0) {
      dot.setAttribute('class', 'twinkles');
      dot.style.setProperty('--delay', `${(-bright * 5).toFixed(1)}s`);
    }
    dots.push(dot);
  }
  return svg('g', { class: 'dust' }, dots);
}

function drawSky() {
  const wide = hasSideRoom.matches;
  const sky = wide ? HOME : TOP_STRIP;
  layer.className = wide ? 'stars' : 'stars stars-strip';
  const box = layer.getBoundingClientRect();
  stars = sky.map(([left, top, size], index) => {
    const [x, y] = [(left / 100) * box.width, (top / 100) * box.height];
    const element = makeSparkle('sparkle', x, y, size);
    element.style.setProperty('--delay', `${-(index * 1.3) % 5}s`); // so they don't twinkle in unison
    return { element, x, y };
  });
  dust = makeDust(box, wide);
  layer.replaceChildren(svg('svg', { class: 'sky' }, [dust]), ...stars.map(({ element }) => element));
}

function mousePosition(event) {
  const box = layer.getBoundingClientRect();
  return [event.clientX - box.left, event.clientY - box.top];
}

function settle({ element }) {
  element.style.translate = element.style.rotate = element.style.scale = '';
}

function burst(star) {
  star.element.animate({ scale: [1, 2, 0, 1] }, { duration: 1300, easing: 'ease-in-out' });
  for (let i = 0; i < SPARKS; i += 1) {
    const angle = (i / SPARKS) * 2 * Math.PI;
    const distance = i % 2 ? 38 : 66;
    const spark = makeSparkle('spark', star.x, star.y, i % 2 ? 7 : 12);
    layer.append(spark);
    spark.animate(
      { translate: ['0 0', `${Math.cos(angle) * distance}px ${Math.sin(angle) * distance}px`], scale: [1.2, 0.2], opacity: [1, 0] },
      { duration: 1000, easing: 'cubic-bezier(0.1, 0.7, 0.3, 1)' },
    ).onfinish = () => spark.remove();
  }
}

function shootingStar() {
  if (!calm.matches && !document.hidden) {
    const meteor = document.createElement('div');
    meteor.className = 'meteor';
    meteor.style.left = `${5 + Math.random() * 60}%`;
    meteor.style.top = `${Math.random() * 35}%`;
    layer.append(meteor);
    meteor.animate(
      { transform: ['rotate(25deg) translateX(0) scaleX(0.2)', 'rotate(25deg) translateX(420px) scaleX(1)'], opacity: [0, 1, 0] },
      { duration: 1000, easing: 'ease-out' },
    ).onfinish = () => meteor.remove();
  }
  const [shortest, longest] = SHOOTING_STAR_GAP;
  setTimeout(shootingStar, shortest + Math.random() * (longest - shortest));
}

document.addEventListener('pointermove', (event) => {
  if (calm.matches || event.pointerType === 'touch') return;
  const mouse = mousePosition(event);
  dust.style.translate = `${(0.5 - event.clientX / innerWidth) * 2 * DUST_DRIFT}px ${(0.5 - event.clientY / innerHeight) * 2 * DUST_DRIFT}px`;
  let clickable = false;
  for (const star of stars) {
    const [dx, dy] = [mouse[0] - star.x, mouse[1] - star.y];
    const distance = Math.hypot(dx, dy);
    clickable ||= distance < CLICK_REACH;
    if (distance > REACH) { settle(star); continue; }
    const pull = 1 - distance / REACH;
    star.element.style.translate = `${dx * 0.2}px ${dy * 0.2}px`;
    star.element.style.rotate = `${pull * 90}deg`;
    star.element.style.scale = 1 + pull * 0.7;
  }
  document.body.classList.toggle('near-star', clickable);
});

document.documentElement.addEventListener('pointerleave', () => stars.forEach(settle));

document.addEventListener('click', (event) => {
  if (calm.matches || event.target.closest('a, button')) return;
  const [x, y] = mousePosition(event);
  const distanceTo = (star) => Math.hypot(x - star.x, y - star.y);
  const nearest = stars.reduce((best, star) => (distanceTo(star) < distanceTo(best) ? star : best));
  if (distanceTo(nearest) < CLICK_REACH) burst(nearest);
});

addEventListener('resize', drawSky);
drawSky();
document.fonts.ready.then(drawSky); // the text can change size once its font arrives
setTimeout(shootingStar, 2500);
