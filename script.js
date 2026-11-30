/* =====================================================
   Umm Duba’a: behaviour
   1 Mobile menu  2 Letter explorer  3 Course tabs  4 Trial form  5 Footer year
   ===================================================== */
'use strict';

/* ---------- 1. MOBILE MENU: open and close the navigation ---------- */
const nav = document.getElementById('nav');
const menuBtn = document.getElementById('menuBtn');

menuBtn.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open); // keeps screen readers informed
});
// Close the menu after a link is tapped
nav.addEventListener('click', e => {
  if (e.target.tagName === 'A') { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
});

/* ---------- 2. LETTER EXPLORER: tap a letter to see its name and hear it ---------- */
const LETTERS = [
  ['ا', 'Alif'], ['ب', 'Baa'], ['ت', 'Taa'], ['ث', 'Thaa'], ['ج', 'Jeem'], ['ح', 'Haa'],
  ['خ', 'Khaa'], ['د', 'Daal'], ['ذ', 'Thaal'], ['ر', 'Raa'], ['ز', 'Zaay'], ['س', 'Seen'],
  ['ش', 'Sheen'], ['ص', 'Saad'], ['ض', 'Daad'], ['ط', 'Taa (heavy)'], ['ع', '‘Ayn'], ['غ', 'Ghayn'],
  ['ف', 'Faa'], ['ق', 'Qaaf'], ['ك', 'Kaaf'], ['ل', 'Laam'], ['م', 'Meem'], ['ن', 'Noon'],
  ['ه', 'Haa (light)'], ['و', 'Waaw'], ['ي', 'Yaa']
];
const lettersBox = document.getElementById('letters');
const bigLetter = document.getElementById('letterBig');
const letterName = document.getElementById('letterName');

// Say the letter aloud if the browser supports speech synthesis
function speak(text) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ar-SA';
  u.rate = 0.7; // slow, so learners can hear clearly
  window.speechSynthesis.speak(u);
}

// Build one button per letter
LETTERS.forEach(([char, name], i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = char;
  b.lang = 'ar';
  b.setAttribute('aria-label', name);
  b.setAttribute('aria-pressed', i === 1); // "Baa" is shown first
  b.addEventListener('click', () => {
    bigLetter.textContent = char;
    letterName.textContent = name;
    lettersBox.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', 'false'));
    b.setAttribute('aria-pressed', 'true');
    speak(char);
  });
  lettersBox.appendChild(b);
});

/* ---------- 3. COURSE TABS: switch between Children and Adults ---------- */
const tabs = document.querySelectorAll('.tab');
tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => {
      const active = t === tab;
      t.setAttribute('aria-selected', active);
      // Show only the panel that matches the selected tab
      document.getElementById('panel-' + t.dataset.tab).hidden = !active;
    });
  });
});

/* ---------- 4. TRIAL FORM: validate, then show a confirmation ---------- */
const form = document.getElementById('trialForm');
const formMsg = document.getElementById('formMsg');

// Rules: each returns an error message, or '' when the value is fine
const RULES = {
  name:     v => v.trim().length < 2 ? 'Please enter your full name.' : '',
  email:    v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Please enter a valid email address.',
  phone:    v => /^\+?[\d\s-]{8,16}$/.test(v.trim()) ? '' : 'Enter a number with country code, e.g. +234 800 000 0000.',
  learner:  v => v ? '' : 'Please choose who is learning.',
  interest: v => v ? '' : 'Please choose your main interest.'
};

form.addEventListener('submit', e => {
  e.preventDefault();
  let valid = true;

  Object.keys(RULES).forEach(field => {
    const input = form.elements[field];
    const msg = RULES[field](input.value);
    form.querySelector(`.err[data-for="${field}"]`).textContent = msg;
    input.classList.toggle('invalid', !!msg);
    if (msg) valid = false;
  });

  if (!valid) { formMsg.style.color = '#c0392b'; formMsg.textContent = 'Please fix the highlighted fields.'; return; }

  /* TODO (go-live): send this data to your backend, e.g.
     fetch('/api/trial', { method: 'POST', body: new FormData(form) })
     or a form service such as Formspree. */
  const data = Object.fromEntries(new FormData(form));
  formMsg.style.color = '#1e7d4f';
  formMsg.textContent = `Thank you, ${data.name.split(' ')[0]}. We will contact you within 24 hours.`;
  form.reset();
});

/* ---------- 5. FOOTER: keep the copyright year current ---------- */
document.getElementById('year').textContent = new Date().getFullYear();
