// Catalog: search box and category chips filter the cards together.
const grid = document.getElementById('grid');
if (grid) {
  const search = document.getElementById('search');
  const empty = document.getElementById('empty');
  const chips = [...document.querySelectorAll('.chip')];
  let category = 'All';

  const apply = () => {
    const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const card of grid.children) {
      const match = (category === 'All' || card.dataset.category === category)
        && words.every((w) => card.dataset.search.includes(w));
      card.hidden = !match;
      if (match) shown++;
    }
    empty.hidden = shown > 0;
  };

  search.addEventListener('input', apply);
  for (const chip of chips) {
    chip.addEventListener('click', () => {
      category = chip.dataset.filter;
      chips.forEach((c) => c.classList.toggle('on', c === chip));
      apply();
    });
  }
}

// Skill page: copy the SKILL.md text.
for (const button of document.querySelectorAll('.copy')) {
  button.addEventListener('click', async () => {
    await navigator.clipboard.writeText(document.getElementById(button.dataset.copy).textContent);
    button.textContent = 'Copied';
    setTimeout(() => { button.textContent = 'Copy'; }, 1500);
  });
}

// Light / dark switch. The choice is remembered; until one is made the site follows the device setting.
const themeButton = document.getElementById('theme');
const showTheme = () => { themeButton.textContent = document.documentElement.dataset.theme === 'dark' ? 'Light mode' : 'Dark mode'; };
themeButton.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  localStorage.setItem('theme', next);
  showTheme();
});
showTheme();
