const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const normalizePath = (value = '') => {
  const path = String(value).trim();
  if (!path || /^(javascript:|data:|vbscript:)/i.test(path)) return '';
  return path;
};
const dateText = value => {
  if (!value) return '';
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? escapeHtml(value) : new Intl.DateTimeFormat('ko-KR').format(date);
};
async function loadCollection(file) {
  const response = await fetch(file, {cache: 'no-store'});
  if (!response.ok) throw new Error('자료를 불러오지 못했습니다.');
  const rows = await response.json();
  return Array.isArray(rows) ? rows : [];
}
function renderBoard(rows) {
  const root = document.querySelector('#board-list');
  if (!root) return;
  if (!rows.length) { root.innerHTML = '<div class="empty-content"><span>記</span><strong>등록된 게시글이 없습니다.</strong><p>새 소식은 운영자가 관리 화면에서 등록합니다.</p></div>'; return; }
  root.innerHTML = rows.slice().sort((a,b) => String(b.date||'').localeCompare(String(a.date||''))).map((row, i) => {
    const attachment = normalizePath(row.attachment);
    return `<article class="content-card"><div class="content-meta"><span>${escapeHtml(row.category || '소식')}</span><time>${dateText(row.date)}</time></div><h2>${escapeHtml(row.title || '제목 없음')}</h2><p class="content-body">${escapeHtml(row.body || '').replace(/\n/g,'<br>')}</p>${row.author ? `<p class="content-author">작성 ${escapeHtml(row.author)}</p>` : ''}${attachment ? `<a class="text-link" href="${escapeHtml(attachment)}" target="_blank" rel="noopener">첨부파일 보기 <span aria-hidden="true">↗</span></a>` : ''}</article>`;
  }).join('');
}
function renderMaterials(rows) {
  const root = document.querySelector('#materials-list');
  if (!root) return;
  if (!rows.length) { root.innerHTML = '<div class="empty-content"><span>記</span><strong>등록된 공개 자료가 없습니다.</strong><p>자료가 준비되면 이곳에서 확인하실 수 있습니다.</p></div>'; return; }
  root.innerHTML = rows.slice().sort((a,b) => String(b.date||'').localeCompare(String(a.date||''))).map(row => {
    const file = normalizePath(row.file);
    return `<article class="content-card material-card"><div class="content-meta"><span>공개 자료</span><time>${dateText(row.date)}</time></div><h2>${escapeHtml(row.title || '자료')}</h2><p class="content-body">${escapeHtml(row.description || '')}</p>${file ? `<a class="button button-dark" href="${escapeHtml(file)}" target="_blank" rel="noopener" download>자료 내려받기 <span aria-hidden="true">↓</span></a>` : '<p class="small-note">파일을 준비 중입니다.</p>'}</article>`;
  }).join('');
}
const boardRoot = document.querySelector('#board-list');
const materialsRoot = document.querySelector('#materials-list');
if (boardRoot) loadCollection('data/posts.json').then(renderBoard).catch(() => { boardRoot.innerHTML = '<p class="loading-state">게시글을 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.</p>'; });
if (materialsRoot) loadCollection('data/materials.json').then(renderMaterials).catch(() => { materialsRoot.innerHTML = '<p class="loading-state">자료를 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.</p>'; });

