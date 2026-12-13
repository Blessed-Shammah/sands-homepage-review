const selected = new Set();
const addButtons = [...document.querySelectorAll('[data-range]')];
const labels = new Map(addButtons.map(button => [button.dataset.range, button.closest('article').querySelector('h3').textContent]));
const form = document.querySelector('#brief-form');
const count = document.querySelector('#count');
const chosen = document.querySelector('#chosen');
const list = document.querySelector('#chosen-list');
const review = document.querySelector('#review');
const values = document.querySelector('#values');
const status = document.querySelector('#status');
const details = form.elements.details;
const service = form.elements.service;

function showForm() {
  review.hidden = true;
  form.hidden = false;
}

function syncRanges() {
  count.hidden = chosen.hidden = !selected.size;
  count.textContent = selected.size;
  count.setAttribute('aria-label', selected.size + ' selected ranges');
  for (const button of addButtons) {
    const key = button.dataset.range;
    const active = selected.has(key);
    button.setAttribute('aria-pressed', String(active));
    button.setAttribute('aria-label', active ? 'Remove ' + labels.get(key) + ' from brief' : 'Add ' + labels.get(key) + ' to brief');
    button.firstChild.textContent = active ? 'In your brief ' : 'Add to brief ';
    button.lastElementChild.textContent = active ? '✓' : '＋';
  }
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

for (const button of addButtons) {
  button.addEventListener('click', () => {
    const key = button.dataset.range;
    const removed = selected.delete(key);
    if (!removed) selected.add(key);
    syncRanges();
    showForm();
    status.textContent = labels.get(key) + (removed ? ' removed from your brief.' : ' added to your brief.');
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
    ['Ranges', [...selected].map(key => labels.get(key)).join(', ')],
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

const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const rail = document.querySelector('.range-track');
const previous = document.querySelector('#rail-prev');
const next = document.querySelector('#rail-next');

function updateControls() {
  previous.disabled = rail.scrollLeft < 3;
  next.disabled = rail.scrollWidth - rail.clientWidth - rail.scrollLeft < 3;
}

function scrollRange(direction) {
  const children = rail.children;
  const distance = children[1].offsetLeft - children[0].offsetLeft;
  rail.scrollBy({ left: distance * direction, behavior: motion.matches ? 'smooth' : 'instant' });
}

previous.addEventListener('click', () => scrollRange(-1));
next.addEventListener('click', () => scrollRange(1));
rail.addEventListener('scroll', updateControls, { passive: true });
window.addEventListener('resize', updateControls);
updateControls();

for (const link of document.querySelectorAll('.opening-spread a')) {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const article = document.querySelector(link.hash);
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    article.scrollIntoView({ block: 'start', inline: 'start', behavior: motion.matches ? 'smooth' : 'instant' });
    article.querySelector('button').focus({ preventScroll: true });
  });
}

const journey = document.querySelector('.journey');
const steps = [...journey.querySelectorAll('.stages li')];
const photos = [...journey.querySelectorAll('.stage-photos img')];
const stageCurrent = journey.querySelector('#stage-current');
const stageMeter = journey.querySelector('.stage-meter');
const sticky = matchMedia('(min-width:900px) and (prefers-reduced-motion:no-preference)');
let frame = 0;
let current = -1;

function updateStage() {
  frame = 0;
  const viewpoint = innerHeight * .52;
  const distances = steps.map(step => {
    const box = step.getBoundingClientRect();
    return Math.abs(box.top + box.height / 2 - viewpoint);
  });
  const index = distances.indexOf(Math.min(...distances));
  if (index === current) return;
  current = index;
  steps.forEach((step, position) => step.classList.toggle('is-active', position === index));
  photos.forEach((photo, position) => photo.classList.toggle('is-active', position === index));
  stageCurrent.textContent = (index + 1) + ' / ' + steps.length;
  stageMeter.style.setProperty('--step', (index + 1) / steps.length);
}

function scheduleStage() {
  if (sticky.matches && !frame) frame = requestAnimationFrame(updateStage);
}

journey.classList.add('enhanced');
scheduleStage();
window.addEventListener('scroll', scheduleStage, { passive: true });
window.addEventListener('resize', scheduleStage);
sticky.addEventListener('change', scheduleStage);
