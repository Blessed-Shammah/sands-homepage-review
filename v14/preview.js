const ranges = {
  textiles: {
    title: 'Home textiles',
    examples: 'Floor coverings, bedding, throws and cushions.',
    main: ['rug.webp', 'Geometric woven floor covering in a living room'],
    swatch: ['yarn.webp', 'Coloured yarn cones photographed from above', 'Panipat yarn reference']
  },
  decor: {
    title: 'Furniture & décor',
    examples: 'Furniture, lighting, pottery and decorative brass pieces.',
    main: ['home.webp', 'Furnished living room with a sofa and patterned rug'],
    swatch: ['brass.webp', 'Gold-toned brass decorations with a leaf motif', 'Moradabad brassware']
  },
  seasonal: {
    title: 'Seasonal ranges',
    examples: 'Decorative cushions, stockings, string lights and festive gifts.',
    main: ['seasonal.webp', 'Wrapped gift and autumn decorations'],
    swatch: ['pottery.webp', 'Decorative vessels with different glaze colours', 'Decorative ceramic reference']
  },
  lifestyle: {
    title: 'Lifestyle & outdoor',
    examples: 'Casual apparel, accessories, tote bags and outdoor textiles.',
    main: ['outdoor.webp', 'Outdoor seating with striped cushions and a low table'],
    swatch: ['apparel.webp', 'Red garment with a draped printed scarf', 'Apparel reference']
  }
};

const assetUrl = file => 'assets/' + file;
const selected = new Set();
const rangeDialog = document.querySelector('#range-dialog');
const addButton = document.querySelector('#toggle-range');
const briefCount = document.querySelector('#brief-count');
const status = document.querySelector('#selection-status');
const plates = document.querySelectorAll('[data-range]');
let rangeTrigger;

function syncSelection() {
  briefCount.hidden = !selected.size;
  briefCount.textContent = selected.size;
  briefCount.setAttribute('aria-label', selected.size + ' selected collections');
  if (rangeTrigger) {
    const added = selected.has(rangeTrigger.dataset.range);
    addButton.textContent = added ? 'Remove from brief' : 'Add to brief +';
  }
  for (const plate of plates) {
    const added = selected.has(plate.dataset.range);
    const title = ranges[plate.dataset.range].title;
    plate.setAttribute('aria-label', title + (added ? ', in your brief' : ''));
    plate.querySelector('.plate-label span').textContent = added ? '✓' : '↗';
  }
}

for (const plate of plates) {
  plate.addEventListener('click', () => {
    rangeTrigger = plate;
    const range = ranges[plate.dataset.range];
    const photo = document.querySelector('#range-photo');
    const material = document.querySelector('#range-material');
    photo.src = assetUrl(range.main[0]);
    photo.alt = range.main[1];
    material.src = assetUrl(range.swatch[0]);
    material.alt = range.swatch[1];
    document.querySelector('#range-title').textContent = range.title;
    document.querySelector('#range-text').textContent = range.examples;
    document.querySelector('#range-caption').textContent = range.swatch[2];
    syncSelection();
    rangeDialog.showModal();
  });
}
addButton.addEventListener('click', () => {
  const key = rangeTrigger.dataset.range;
  const removed = selected.delete(key);
  if (!removed) selected.add(key);
  syncSelection();
  rangeDialog.close();
  status.textContent = ranges[key].title + (removed ? ' removed from your brief.' : ' added to your brief.');
});
rangeDialog.addEventListener('close', () => rangeTrigger.focus({ preventScroll: true }));

const journey = document.querySelector('.journey');
const journeyMedia = matchMedia('(min-width:900px) and (prefers-reduced-motion:no-preference)');
const steps = [...journey.querySelectorAll('.journey-steps li')];
const photos = [...journey.querySelectorAll('.journey-frame img')];
let scheduled = false;

function showVisibleStage() {
  scheduled = false;
  if (!journeyMedia.matches) return;
  const point = innerHeight * .54;
  const distances = steps.map(step => {
    const bounds = step.getBoundingClientRect();
    return Math.abs((bounds.top + bounds.bottom) / 2 - point);
  });
  const active = distances.indexOf(Math.min(...distances));
  steps.forEach((step, index) => step.classList.toggle('is-active', index === active));
  photos.forEach((photo, index) => photo.classList.toggle('is-active', index === active));
}

function queueStageUpdate() {
  if (!scheduled && journeyMedia.matches) {
    scheduled = true;
    requestAnimationFrame(showVisibleStage);
  }
}

journey.classList.add('has-scroll');
showVisibleStage();
window.addEventListener('scroll', queueStageUpdate, { passive: true });
window.addEventListener('resize', queueStageUpdate);
journeyMedia.addEventListener('change', queueStageUpdate);

const brief = document.querySelector('#brief-dialog');
const briefForm = document.querySelector('#brief-form');
const briefRanges = document.querySelector('#brief-ranges');
const selectedRanges = document.querySelector('#selected-ranges');
const briefReview = document.querySelector('#brief-review');
const reviewValues = document.querySelector('#review-values');
const details = briefForm.elements.details;
let briefTrigger;

function renderBriefRanges() {
  briefRanges.hidden = selected.size === 0;
  selectedRanges.replaceChildren();
  for (const key of selected) {
    const item = document.createElement('li');
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = ranges[key].title + ' ×';
    remove.setAttribute('aria-label', 'Remove ' + ranges[key].title);
    remove.addEventListener('click', () => {
      selected.delete(key);
      syncSelection();
      renderBriefRanges();
      (selectedRanges.querySelector('button') ?? details).focus();
    });
    item.append(remove);
    selectedRanges.append(item);
  }
}

for (const button of document.querySelectorAll('[data-open-brief]')) {
  button.addEventListener('click', () => {
    briefTrigger = button;
    renderBriefRanges();
    briefForm.hidden = false;
    briefReview.hidden = true;
    brief.showModal();
    details.focus();
  });
}
brief.addEventListener('close', () => briefTrigger?.focus({ preventScroll: true }));

details.addEventListener('input', () => details.setCustomValidity(''));
briefForm.addEventListener('submit', event => {
  event.preventDefault();
  const values = new FormData(briefForm);
  const product = values.get('details').trim();
  if (!product) {
    details.setCustomValidity('Describe the product you want to source.');
    details.reportValidity();
    return;
  }
  const fields = [
    ['Ranges', [...selected].map(key => ranges[key].title).join(', ')],
    ['Product', product],
    ['Quantity', values.get('quantity').trim()],
    ['Destination', values.get('destination').trim()]
  ];
  reviewValues.replaceChildren();
  for (const [label, value] of fields) {
    if (!value) continue;
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = label;
    description.textContent = value;
    reviewValues.append(term, description);
  }
  briefForm.hidden = true;
  briefReview.hidden = false;
  briefReview.focus();
});
document.querySelector('#edit-brief').addEventListener('click', () => {
  briefReview.hidden = true;
  briefForm.hidden = false;
  details.focus();
});
document.querySelector('#download-brief').addEventListener('click', () => {
  const rows = [...reviewValues.querySelectorAll('dt')].map(term => term.textContent + ': ' + term.nextElementSibling.textContent);
  const file = new Blob(['Sourcing brief for S&S Merchandising\n\n', rows.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'sourcing-brief.txt';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
