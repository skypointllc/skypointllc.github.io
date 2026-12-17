'use strict';
const $ = selector => document.querySelector(selector);
const menu = $('#toggle');
const nav = $('#links');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  menu.querySelector('use').setAttribute('href', open ? '#close' : '#menu');
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target) && nav.classList.contains('open')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
matchMedia('(max-width:800px)').addEventListener('change', () => setMenu(false));

document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
});

const docs = {
  coaches: ['coaches.jpg', 'coaches.pdf', 'Head Coaches Are Heroes benefits and voucher'],
  products: ['products.jpg', 'products.pdf', 'Product examples for parents, including prints, magnets, posters and trading cards'],
  pricing: ['pricing.png', 'skypoint-picture-day-pricing.pdf', 'SkyPoint picture day package prices, promotions and order codes']
};
const flyers = $('#flyers');
const sheet = $('.sheet');
const preview = $('#page-image');
const zoomIn = $('#zoom-in');
const zoomOut = $('#zoom-out');
const fitPage = $('#fit-page');
const choices = [...document.querySelectorAll('[data-select]')];
let zoomLevel = 0;
function setZoom(level, point) {
  const region = sheet.getBoundingClientRect();
  const before = preview.getBoundingClientRect();
  const wasZoomed = zoomLevel > 0;
  zoomLevel = level;
  if (level) sheet.dataset.zoom = level;
  else delete sheet.dataset.zoom;
  zoomOut.disabled = fitPage.disabled = level === 0;
  zoomIn.disabled = level === 2;

  // Open at the top. For a tap or a further zoom, keep the selected area in view.
  if (!level || (!point && !wasZoomed) || !before.width || !before.height) {
    sheet.scrollTo(0, 0);
    return;
  }
  const x = ((point?.clientX ?? region.left + region.width / 2) - before.left) / before.width;
  const y = ((point?.clientY ?? region.top + region.height / 2) - before.top) / before.height;
  const after = preview.getBoundingClientRect();
  sheet.scrollBy(after.left + x * after.width - region.left - sheet.clientWidth / 2,
                 after.top + y * after.height - region.top - sheet.clientHeight / 2);
}
function selectFlyer(name) {
  const [image, pdf, label] = docs[name];
  preview.alt = label;
  preview.src = 'assets/youth-sports/' + image;
  $('#save').href = 'assets/youth-sports/' + pdf;
  choices.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.select === name)));
  setZoom(0);
}
document.querySelectorAll('[data-flyer]').forEach(link => {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || !flyers.showModal) return;
    event.preventDefault();
    selectFlyer(link.dataset.flyer);
    flyers.showModal();
    flyers.querySelector('[aria-pressed=true]').focus({preventScroll:true});
    sheet.scrollTo(0, 0);
  });
});
choices.forEach(btn => btn.addEventListener('click', () => selectFlyer(btn.dataset.select)));
function adjustZoom(level) {
  setZoom(level);
  // Let the arrow and page keys scroll the preview immediately after zooming.
  sheet.focus({preventScroll:true});
}
zoomIn.addEventListener('click', () => adjustZoom(zoomLevel + 1));
zoomOut.addEventListener('click', () => adjustZoom(zoomLevel - 1));
fitPage.addEventListener('click', () => adjustZoom(0));
preview.addEventListener('click', event => setZoom(zoomLevel ? 0 : 2, event));

// Draft the message locally. Only the visitor's own email app can send it.
const request = $('#request');
const form = $('#inquiry');
const review = $('#review');
const draft = $('#draft');
const notice = $('#notice');
function reviewMode(active) {
  form.hidden = active;
  review.hidden = !active;
  notice.textContent = '';
  request.scrollTop = 0;
  (active ? $('#email') : form.elements.namedItem('name')).focus({preventScroll:true});
}
document.querySelectorAll('[data-inquire]').forEach(button => {
  button.addEventListener('click', () => {
    request.showModal();
    reviewMode(false);
  });
});
form.querySelectorAll('input[required]').forEach(input => {
  input.addEventListener('input', () => input.setCustomValidity(input.value.trim() ? '' : 'Please fill in this field.'));
});
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const value = name => data.get(name).trim();
  const body = [
    'Hi Will,', '',
    'I’d like to plan picture day for ' + value('league') + '.',
    'Sport: ' + value('sport'),
    ...(value('teams') ? ['Approximate number of teams: ' + value('teams')] : []),
    ...(value('notes') ? ['', value('notes')] : []),
    '', 'Could you let me know your availability and next steps?', '', 'Thanks,', value('name')
  ].join('\n');
  draft.value = body;
  const subject = 'Picture day request for ' + value('league');
  $('#email').href = 'mailto:will@skypointimages.com?subject=' + encodeURIComponent(subject)
    + '&body=' + encodeURIComponent(body.replaceAll('\n', '\r\n'));
  reviewMode(true);
});
$('#edit').addEventListener('click', () => reviewMode(false));
$('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(draft.value);
    notice.textContent = 'Message copied.';
  } catch {
    draft.focus();
    draft.select();
    notice.textContent = 'Your message is selected. Choose Copy to use it in your email app.';
  }
});
