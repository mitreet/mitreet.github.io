// Makes four of the bookshelf ornaments clickable: each switches between two states.
// Without this file they are still there, as plain drawings.
const TRINKETS = {
  lamp: { label: 'lamp', isOn: true },
  candles: { label: 'candles', isOn: true },
  microscope: { label: 'look through the microscope', isOn: false },
  cactus: { label: 'make the cactus bloom', isOn: false },
};

async function bringToLife(item, name) {
  const { label, isOn } = TRINKETS[name];
  const response = await fetch(`files/books/${name}.svg`);
  if (!response.ok) throw new Error(`${name}.svg: ${response.status}`);

  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', label);
  button.setAttribute('aria-pressed', isOn);
  button.innerHTML = await response.text();

  button.addEventListener('click', () => {
    button.classList.remove('played');
    void button.offsetWidth; // lets the animation start again
    button.classList.add('played');
    button.setAttribute('aria-pressed', button.getAttribute('aria-pressed') !== 'true');
  });

  item.style.backgroundImage = 'none';
  item.removeAttribute('aria-hidden');
  item.append(button);
}

for (const name of Object.keys(TRINKETS)) {
  for (const item of document.querySelectorAll(`.shelf li.${name}`)) {
    bringToLife(item, name).catch((error) => console.warn('Trinket stays a plain drawing:', error));
  }
}
