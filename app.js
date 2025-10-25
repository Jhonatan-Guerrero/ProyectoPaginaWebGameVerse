
const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobileMenu');
if(burger){
  burger.addEventListener('click', ()=>{
    mobileMenu.classList.toggle('hidden');
  });
}

const catBtn = document.getElementById('btnCategorias');
const mega = document.getElementById('megaMenu');
if(catBtn && mega){
  catBtn.addEventListener('mouseenter', ()=> mega.classList.remove('hidden'));
  catBtn.addEventListener('focus', ()=> mega.classList.remove('hidden'));
  mega.addEventListener('mouseleave', ()=> mega.classList.add('hidden'));
}

const themeToggle = document.getElementById('themeToggle');
if(themeToggle){
  const cls = document.documentElement.classList;
  if(localStorage.theme === 'dark'){ cls.add('dark'); }
  themeToggle.addEventListener('click', ()=>{
    cls.toggle('dark');
    localStorage.theme = cls.contains('dark') ? 'dark' : 'light';
  });
}

const toTop = document.getElementById('toTop');
window.addEventListener('scroll', ()=>{
  if(!toTop) return;
  toTop.style.display = window.scrollY>300 ? 'block' : 'none';
});

const inputSearch = document.getElementById('inputSearch');
if(inputSearch){
  inputSearch.addEventListener('input', (e)=>{
    const q = e.target.value.toLowerCase();
    document.querySelectorAll('[data-game]').forEach(card=>{
      const hay = (card.dataset.game + ' ' + card.dataset.genre + ' ' + card.dataset.year).toLowerCase();
      card.style.display = hay.includes(q) ? '' : 'none';
    });
  });
}

const modal = document.getElementById('gameModal');
const modalTitle = document.getElementById('modalTitle');
const modalBody = document.getElementById('modalBody');
const closeModal = ()=>{ modal?.classList.add('hidden'); document.body.classList.remove('modal-open'); }
document.querySelectorAll('[data-more]').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    const info = JSON.parse(btn.dataset.more);
    modalTitle.textContent = info.title;
    modalBody.innerHTML = `
      <img src="${info.img}" alt="${info.title}" class="w-full rounded-lg mb-4">
      <p class="mb-3">${info.long}</p>
      <ul class="text-sm grid grid-cols-2 gap-y-1">
        <li><strong>Género:</strong> ${info.genre}</li>
        <li><strong>Año:</strong> ${info.year}</li>
        <li><strong>Plataformas:</strong> ${info.platforms}</li>
        <li><strong>Duración aprox.:</strong> ${info.length}</li>
      </ul>`;
    modal.classList.remove('hidden');
    document.body.classList.add('modal-open');
  });
});
document.querySelectorAll('[data-close]').forEach(b=> b.addEventListener('click', closeModal));
window.addEventListener('keydown', (e)=>{ if(e.key==='Escape') closeModal(); });

(function () {
  const grid = document.getElementById('cardsGrid') || document.querySelector('#galeria .grid');
  const input = document.getElementById('inputSearch');
  const yearSel = document.getElementById('yearFilter');
  const sortSel = document.getElementById('sortSelect');
  const clearBtn = document.getElementById('clearFilters');
  const results = document.getElementById('resultsCount');
  const chips = Array.from(document.querySelectorAll('[data-genre-chip]'));
  if (!grid) return; // si no hay grid, no hacemos nada

  const cards = Array.from(grid.querySelectorAll('article[data-game]'));
  const activeGenres = new Set();

  const parseYear = (y) => {
    const m = (y || '').match(/\d{4}/);
    return m ? parseInt(m[0], 10) : 0;
  };

  function applyFilters() {
    const q = (input?.value || '').trim().toLowerCase();
    const yearRule = yearSel ? yearSel.value : '';
    let visibles = [];

    cards.forEach(card => {
      const title = (card.dataset.game || '').toLowerCase();
      const genre = (card.dataset.genre || '').toLowerCase();
      const yearStr = card.dataset.year || '';
      const year = parseYear(yearStr);

      const matchText = !q || (title + ' ' + genre + ' ' + yearStr).includes(q);
      const matchGenre = activeGenres.size === 0 || [...activeGenres].some(k => genre.includes(k));
      let matchYear = true;
      if (yearRule === '<=2005') matchYear = (year > 0 && year <= 2005);
      else if (yearRule === '2006-2015') matchYear = (year >= 2006 && year <= 2015);
      else if (yearRule === '2016-2020') matchYear = (year >= 2016 && year <= 2020);
      else if (yearRule === '>=2021') matchYear = (year >= 2021);

      const show = matchText && matchGenre && matchYear;
      card.style.display = show ? '' : 'none';
      if (show) visibles.push(card);
    });

    const mode = sortSel ? sortSel.value : 'default';
    if (mode !== 'default') {
      visibles.sort((a, b) => {
        if (mode === 'title-asc') {
          return (a.dataset.game || '').localeCompare(b.dataset.game || '');
        }
        const ya = parseYear(a.dataset.year), yb = parseYear(b.dataset.year);
        if (mode === 'year-desc') return yb - ya;
        if (mode === 'year-asc')  return ya - yb;
        return 0;
      });
      visibles.forEach(card => grid.appendChild(card));
    }

    if (results) results.textContent = `${visibles.length} resultado${visibles.length !== 1 ? 's' : ''}`;
  }

  input && input.addEventListener('input', applyFilters);
  yearSel && yearSel.addEventListener('change', applyFilters);
  sortSel && sortSel.addEventListener('change', applyFilters);

  chips.forEach(btn => {
    btn.addEventListener('click', () => {
      const key = (btn.dataset.key || '').toLowerCase();
      if (activeGenres.has(key)) {
        activeGenres.delete(key);
        btn.classList.remove('bg-[var(--purple)]','text-white');
        btn.classList.add('text-[var(--purple)]');
      } else {
        activeGenres.add(key);
        btn.classList.add('bg-[var(--purple)]','text-white');
      }
      applyFilters();
    });
  });

  clearBtn && clearBtn.addEventListener('click', () => {
    if (input) input.value = '';
    if (yearSel) yearSel.value = '';
    if (sortSel) sortSel.value = 'default';
    activeGenres.clear();
    chips.forEach(b => b.classList.remove('bg-[var(--purple)]','text-white'));
    applyFilters();
  });

  applyFilters();
})();

