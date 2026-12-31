// Display controls only. All published numbers are typeset in the articles.
const one = (q, root = document) => root.querySelector(q);
const all = (q, root = document) => [...root.querySelectorAll(q)];
const menu = one('.menu');
const nav = one('nav');
const lang = one('.lang');
const alternate = lang.getAttribute('href');
const groups = all('.picks, .chart');

function toggleMenu(show) {
  nav.classList.toggle('open', show);
  menu.setAttribute('aria-expanded', String(show));
}
menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});

function select(group, value) {
  const id = group.id;
  const buttons = all('button', group);
  const picked = buttons.find(btn => btn.value === value) ||
    buttons.find(btn => btn.getAttribute('aria-pressed') === 'true');
  buttons.forEach(btn => btn.setAttribute('aria-pressed', String(btn === picked)));
  if (id === 'filters') {
    all('tbody tr').forEach(row => {
      row.hidden = picked.value !== '0' && !row.classList.contains('group' + picked.value);
    });
  } else if (group.classList.contains('chart')) {
    buttons.forEach(btn => { document.getElementById(id + '-' + btn.value).hidden = btn !== picked; });
  } else {
    all('[data-panel^="' + id + '-"]').forEach(el => {
      el.hidden = el.dataset.panel !== id + '-' + picked.value;
    });
  }
}

function synchronize() {
  lang.href = alternate + location.search + location.hash;
}
const params = new URLSearchParams(location.search);
groups.forEach(group => {
  select(group, params.get(group.id));
  group.addEventListener('click', event => {
    const btn = event.target.closest('button');
    if (!btn) return;
    select(group, btn.value);
    params.set(group.id, btn.value);
    const target = group.closest('section').id;
    history.replaceState(null, '', '?' + params + '#' + target);
    synchronize();
  });
});
window.addEventListener('hashchange', synchronize);
synchronize();

const links = all('nav a');
const sections = links.map(a => one(a.hash));
function markSection() {
  const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
  const active = bottom ? sections.at(-1) : sections.filter(s => s.getBoundingClientRect().top <= 130).at(-1);
  links.forEach((a,i) => {
    if (sections[i] === active) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', markSection, {passive:true});
markSection();
