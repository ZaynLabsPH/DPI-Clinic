'use strict';

const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#main-nav');
const navLinks = Array.from(nav.querySelectorAll('a'));
const sections = navLinks.map(link => document.querySelector(link.hash));
const header = document.querySelector('.header');

function setNavigation(open) {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  nav.classList.toggle('is-open', open);
}

toggle.addEventListener('click', event => {
  setNavigation(!nav.classList.contains('is-open'));
  if (event.detail === 0 && nav.classList.contains('is-open')) navLinks[0].focus();
});
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setNavigation(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('is-open')) {
    setNavigation(false);
    toggle.focus();
  }
});
header.addEventListener('focusout', event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) setNavigation(false);
});

function currentSection() {
  const sectionLine = header.offsetHeight + 55;
  let active = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= sectionLine) active = i;
  });
  if (Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight - 2) {
    active = location.hash === '#faqs' && sections.at(-2).getBoundingClientRect().top >= header.offsetHeight - 2
      ? sections.length - 2 : sections.length - 1;
  }
  navLinks.forEach((link, i) => {
    if (i === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

window.addEventListener('scroll', currentSection, {passive:true});
window.addEventListener('hashchange', currentSection);
window.addEventListener('resize', currentSection);
currentSection();

const dialog = document.querySelector('#consultation');
const form = document.querySelector('#request-form');
const service = document.querySelector('#service');
const date = document.querySelector('#date');
const draft = document.querySelector('#draft');
const note = document.querySelector('#copy-note');
const fallback = document.querySelector('.fallback');
const instruction = note.textContent;

function updateDraft() {
  const specialty = service.value ? ' for ' + service.value : '';
  const day = date.valueAsDate
    ? ' on ' + date.valueAsDate.toLocaleDateString('en-PH', {dateStyle:'long', timeZone:'UTC'})
    : '';
  draft.value = 'Hello, DPI Clinics! I’d like to request a consultation' + specialty + day + '. What times are available, and what should I bring?';
  note.textContent = instruction;
  fallback.hidden = true;
}

if (typeof dialog.showModal === 'function') {
  document.querySelectorAll('[data-request]').forEach(link => {
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      // Dates refer to the clinic’s local calendar, even for visitors abroad.
      date.min = new Date().toLocaleDateString('sv-SE', {timeZone: 'Asia/Manila'});
      if (date.value < date.min) date.value = '';
      updateDraft();
      dialog.showModal();
      service.focus({preventScroll:true});
    });
  });
}

dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});
form.addEventListener('input', updateDraft);

form.addEventListener('submit', async event => {
  event.preventDefault();
  try {
    await navigator.clipboard.writeText(draft.value);
  } catch {
    draft.focus();
    draft.select();
    note.textContent = 'Copy the selected message, then open Messenger to paste and send it.';
    fallback.hidden = false;
    return;
  }
  note.textContent = 'Copied. Paste your message in Messenger and send it to request a time.';
  fallback.hidden = false;
  window.open(fallback.href, '_blank', 'noopener,noreferrer');
});

