// Progressive enhancement for the two native, fully readable publication lists.
function installIndex(root) {
  if (root.querySelector('.fp-find')) return;
  const normal = s => s.normalize('NFKC').toLowerCase().replace(/[\s\p{P}]+/gu, ' ').trim();
  const groups = [...root.querySelectorAll('details.output-group')].map(group => {
    const rows = [...group.querySelectorAll('.output-item')].map(row => ({
      row,
      text: normal([...row.querySelectorAll('h3, time, .output-authors, .output-citation, .output-rail>span, .badge')]
        .map(el => el.textContent).join(' ')),
      primary: /^(第一|通讯)作者$/.test(row.querySelector('.badge-role')?.textContent.trim())
    }));
    const label = group.querySelector('summary span:last-child');
    return {group, rows, label, original: label.textContent};
  });
  if (!groups.length) return;
  const search = document.createElement('div');
  search.className = 'fp-find';
  search.setAttribute('role', 'search');
  search.setAttribute('aria-label', '检索已发表论文');
  search.innerHTML = `
    <label class="fp-field">
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
        <circle cx="10.5" cy="10.5" r="7.25"/><path d="m16 16 5 5"/>
      </svg>
      <input type="search" placeholder="搜索论文题名、作者或刊物" aria-label="输入论文题名、作者或刊物"
        autocomplete="off" spellcheck="false" enterkeyhint="search">
    </label>
    <div class="fp-options">
      <button type="button" class="fp-primary" aria-pressed="false">
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
          <rect x="1" y="1" width="14" height="14" rx="3"/><path d="m4 8 2.6 2.6L12 5.2" stroke-width="1.6"/>
        </svg>仅第一或通讯作者
      </button>
      <button type="button" class="fp-reset" hidden>重置</button>
      <span class="fp-count" role="status" aria-atomic="true"></span>
    </div>`;
  const input = search.querySelector('input');
  const primary = search.querySelector('.fp-primary');
  const reset = search.querySelector('.fp-reset');
  const count = search.querySelector('.fp-count');
  const empty = document.createElement('p');
  empty.className = 'fp-empty';
  empty.textContent = '没有匹配的论文，请更换关键词或重置筛选。';
  empty.hidden = true;
  groups[0].group.before(search, empty);

  let filtering = false;
  function refresh() {
    const terms = normal(input.value).split(' ').filter(Boolean);
    const principalOnly = primary.getAttribute('aria-pressed') === 'true';
    const active = terms.length > 0 || principalOnly;
    let found = 0;
    for (const item of groups) {
      const {group, label, rows} = item;
      if (active && !filtering) item.wasOpen = group.open;
      let matches = 0;
      for (const {row, primary, text} of rows) {
        const show = (!principalOnly || primary) && terms.every(term => text.includes(term));
        if (row.hidden === show) row.hidden = !show;
        if (show) matches++;
      }
      const caption = active ? matches + ' 篇' : item.original;
      if (label.textContent !== caption) label.textContent = caption;
      group.hidden = matches === 0;
      if (active && matches) group.open = true;
      else if (!active && filtering) group.open = item.wasOpen;
      found += matches;
    }
    filtering = active;
    reset.hidden = !(input.value || principalOnly);
    count.textContent = (active ? '找到 ' : '共 ') + found + ' 篇';
    empty.hidden = found > 0;
  }
  input.addEventListener('input', ev => { if (!ev.isComposing) refresh(); });
  input.addEventListener('compositionend', refresh);
  primary.addEventListener('click', () => {
    primary.setAttribute('aria-pressed', String(primary.getAttribute('aria-pressed') !== 'true'));
    refresh();
  });
  reset.addEventListener('click', () => {
    input.value = '';
    primary.setAttribute('aria-pressed', 'false');
    refresh();
    input.focus({preventScroll: true});
  });
  refresh();
}

// In this static React export, wait for the last publication to hydrate before
// inserting the optional toolbar. Without the runtime, the original lists stand.
function ready() {
  const deadline = performance.now() + 15000;
  function mount() {
    const root = document.getElementById('publications');
    const last = root?.querySelector('details:last-of-type .output-item:last-child .output-link');
    if (last && Object.keys(last).some(key => key.startsWith('__reactFiber$'))) {
      requestAnimationFrame(() => requestAnimationFrame(() => installIndex(root)));
    } else if (performance.now() < deadline) setTimeout(mount, 80);
  }
  mount();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready, {once: true});
else ready();
