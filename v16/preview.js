const assetUrl = file => 'assets/' + file;
const samples = {
  rug: { name: 'Geometric floor covering', category: 'Home textiles', file: 'geometric.webp', alt: 'Geometric rug with curved sage and terracotta shapes', focus: '59% 60%' },
  fouta: { name: 'Striped fouta textiles', category: 'Home textiles · Panipat reference', file: 'fouta.webp', alt: 'Striped and rolled fouta textiles on display', focus: '26% 46%' },
  garden: { name: 'Outdoor cushions', category: 'Lifestyle and outdoor', file: 'garden.webp', alt: 'Outdoor seating with striped cushions and a woven screen', focus: '60% 72%' },
  festive: { name: 'Festive tabletop décor', category: 'Seasonal ranges', file: 'festive.webp', alt: 'Small winter and holiday decorations arranged on a tabletop', focus: '55% 58%' }
};
const stages = {
  development: { file: 'sample.webp', alt: 'Two people reviewing an apparel sample' },
  suppliers: { file: 'factory.webp', alt: 'Visitors walking through a factory aisle' },
  shipping: { file: 'dispatch.webp', alt: 'A warehouse worker checking stock' }
};
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const selected = new Set();
const labels = new Map(Object.entries(samples).map(([key, sample]) => [key, sample.name]));
const form = document.querySelector('#brief-form');
const count = document.querySelector('#count');
const chosen = document.querySelector('#chosen');
const list = document.querySelector('#chosen-list');
const review = document.querySelector('#review');
const values = document.querySelector('#values');
const status = document.querySelector('#status');
const details = form.elements.details;
const service = form.elements.service;
const pin = document.querySelector('#pin');
const photo = document.querySelector('#sample-photo');
const lens = document.querySelector('#sample-detail');
const buttons = [...document.querySelectorAll('[data-sample]')];
let active = 'rug';
let imageChange = 0;

async function presentImage(image, file, alt, tilt = false) {
  const frame = new Image();
  frame.src = assetUrl(file);
  const request = String(++imageChange);
  image.dataset.request = request;
  try {
    await frame.decode();
  } catch {
    return false;
  }
  if (image.dataset.request !== request) return false;
  image.alt = alt;
  image.src = frame.src;
  if (motion.matches) {
    image.getAnimations().forEach(animation => animation.cancel());
    image.animate([
      { opacity: .26, transform: tilt ? 'scale(1.06) translateX(9px)' : 'scale(1.04)' },
      { opacity: 1, transform: 'none' }
    ], { duration: 530, easing: 'cubic-bezier(.2,.72,.2,1)' });
  }
  return true;
}

function showForm() {
  review.hidden = true;
  form.hidden = false;
}

function renderPin() {
  const isPinned = selected.has(active);
  pin.firstChild.textContent = isPinned ? 'Remove sample ' : 'Add sample to brief ';
  pin.lastElementChild.textContent = isPinned ? '✓' : '＋';
  pin.setAttribute('aria-pressed', String(isPinned));
}

function syncRanges() {
  count.hidden = chosen.hidden = !selected.size;
  count.textContent = selected.size;
  count.setAttribute('aria-label', selected.size + ' selected samples');
  renderPin();
  list.replaceChildren();
  for (const key of selected) {
    const item = document.createElement('li');
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = labels.get(key) + ' ×';
    remove.setAttribute('aria-label', 'Remove ' + labels.get(key));
    remove.addEventListener('click', () => {
      selected.delete(key);
      syncRanges();
      (list.querySelector('button') ?? service).focus();
    });
    item.append(remove);
    list.append(item);
  }
}

for (const button of buttons) {
  button.addEventListener('click', async () => {
    const key = button.dataset.sample;
    const sample = samples[key];
    if (!await presentImage(photo, sample.file, sample.alt, true)) return;
    active = key;
    for (const tab of buttons) tab.setAttribute('aria-pressed', String(button === tab));
    lens.style.backgroundImage = 'url(' + assetUrl(sample.file) + ')';
    lens.style.backgroundPosition = sample.focus;
    document.querySelector('#sample-name').textContent = sample.name;
    document.querySelector('#sample-category').textContent = sample.category;
    status.textContent = sample.name;
    renderPin();
  });
}

pin.addEventListener('click', () => {
  const removed = selected.delete(active);
  if (!removed) selected.add(active);
  syncRanges();
  showForm();
  status.textContent = labels.get(active) + (removed ? ' removed from your brief.' : ' added to your brief.');
});

const processPhoto = document.querySelector('#process-photo');
for (const detail of document.querySelectorAll('[data-stage]')) {
  detail.addEventListener('toggle', () => {
    if (!detail.open) return;
    const stage = stages[detail.dataset.stage];
    presentImage(processPhoto, stage.file, stage.alt);
  });
}

for (const link of document.querySelectorAll('[data-service]')) {
  link.addEventListener('click', () => {
    service.value = link.dataset.service;
    showForm();
    service.focus({ preventScroll: true });
  });
}

details.addEventListener('input', () => details.setCustomValidity(''));
form.addEventListener('submit', event => {
  event.preventDefault();
  const product = details.value.trim();
  if (!product) {
    details.setCustomValidity('Describe what you are sourcing.');
    details.reportValidity();
    return;
  }
  const fields = [
    ['Service', service.value ? service.selectedOptions[0].textContent : ''],
    ['Sample references', [...selected].map(key => labels.get(key)).join(', ')],
    ['Product', product],
    ['Quantity', form.elements.quantity.value.trim()],
    ['Destination', form.elements.destination.value.trim()]
  ];
  values.replaceChildren();
  for (const [label, value] of fields) {
    if (!value) continue;
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = label;
    description.textContent = value;
    values.append(term, description);
  }
  form.hidden = true;
  review.hidden = false;
  review.focus();
});

document.querySelector('#edit').addEventListener('click', () => {
  showForm();
  details.focus();
});

document.querySelector('#save').addEventListener('click', () => {
  const rows = [...values.querySelectorAll('dt')].map(term => term.textContent + ': ' + term.nextElementSibling.textContent);
  const url = URL.createObjectURL(new Blob(['Sourcing brief for S&S Merchandising\n\n', rows.join('\n')], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'sourcing-brief.txt';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

