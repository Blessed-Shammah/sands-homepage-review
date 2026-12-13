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

const services = {
  find: {
    image: ['factory.webp', 'Visitors walking through a factory aisle'],
    note: 'Share your target price, quantity and delivery window. We use the brief to compare suppliers and material options.'
  },
  develop: {
    image: ['sample.webp', 'Two people reviewing an apparel sample'],
    note: 'Review samples, finishes and packaging with our merchandising team. Agree what to inspect against the approved sample.'
  },
  ship: {
    image: ['dispatch.webp', 'A worker checking stock in a warehouse'],
    note: 'Coordinate export paperwork and collection. When several suppliers are involved, we can plan consolidation.'
  }
};

const assetUrl = file => 'assets/' + file;
const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');

function updateImage(image, [file, alt]) {
  image.getAnimations().forEach(animation => animation.cancel());
  image.src = assetUrl(file);
  image.alt = alt;
  if (motion.matches) image.animate([{ opacity: .35, transform: 'scale(1.035)' }, { opacity: 1, transform: 'scale(1)' }], {
    duration: 350,
    easing: 'ease-out'
  });
}

function setSelection(buttons, active) {
  for (const button of buttons) button.setAttribute('aria-pressed', String(button === active));
}

const rangeButtons = [...document.querySelectorAll('[data-range]')];
const rangeImages = document.querySelector('.range-images');
const rangeImage = document.querySelector('#range-image');
const rangeSwatch = document.querySelector('#range-swatch');
const swatchCaption = document.querySelector('#swatch-caption');
const rangeTitle = document.querySelector('#range-title');
const rangeExamples = document.querySelector('#range-examples');
const addRange = document.querySelector('#range-add');
const selectionMessage = document.querySelector('#selection-message');
const briefCount = document.querySelector('.brief-count');
const selected = new Set();
let activeRange = 'textiles';

function updateBriefCount() {
  briefCount.hidden = selected.size === 0;
  briefCount.textContent = selected.size;
  const added = selected.has(activeRange);
  addRange.textContent = added ? 'Remove from brief' : 'Add to brief';
  addRange.dataset.added = String(added);
}

for (const button of rangeButtons) {
  button.addEventListener('click', () => {
    const key = button.dataset.range;
    if (key === activeRange) return;
    activeRange = key;
    const range = ranges[key];
    setSelection(rangeButtons, button);
    rangeImages.dataset.active = key;
    updateImage(rangeImage, range.main);
    updateImage(rangeSwatch, range.swatch);
    swatchCaption.textContent = range.swatch[2];
    rangeTitle.textContent = range.title;
    rangeExamples.textContent = range.examples;
    updateBriefCount();
  });
}

addRange.addEventListener('click', () => {
  const removed = selected.delete(activeRange);
  if (!removed) selected.add(activeRange);
  selectionMessage.textContent = ranges[activeRange].title + (removed ? ' removed from the brief.' : ' added to the brief.');
  updateBriefCount();
});
updateBriefCount();

const serviceButtons = [...document.querySelectorAll('[data-service]')];
const servicePhoto = document.querySelector('#service-photo');
const serviceNote = document.querySelector('#service-note');
for (const button of serviceButtons) {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    const service = services[button.dataset.service];
    setSelection(serviceButtons, button);
    updateImage(servicePhoto, service.image);
    serviceNote.textContent = service.note;
  });
}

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
      updateBriefCount();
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
