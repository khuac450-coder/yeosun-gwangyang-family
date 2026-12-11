const postEscape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const postDate = value => {
  if (!value) return '—';
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? postEscape(value) : new Intl.DateTimeFormat('ko-KR').format(date);
};
const postSlug = item => {
  const supplied = String(item.slug || '').trim();
  if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(supplied)) return supplied.toLowerCase();
  return `${String(item.date || 'post').trim()}-${String(item.title || 'untitled').trim()}`;
};
async function renderPostPage() {
  const root = document.querySelector('#post-article');
  if (!root) return;
  const slug = new URLSearchParams(location.search).get('slug');
  try {
    const response = await fetch('data/posts.json', {cache:'no-store'});
    if (!response.ok) throw new Error('게시글을 불러오지 못했습니다.');
    const data = await response.json();
    const post = (Array.isArray(data) ? data : []).find(item => postSlug(item) === slug || String(item.slug || '') === slug);
    if (!post) {
      root.innerHTML = '<div class="empty-content"><span>記</span><strong>글을 찾을 수 없습니다.</strong><p>글이 삭제되었거나 주소를 확인해 주세요.</p></div>';
      return;
    }
    const title = post.title || '게시판';
    const attachment = String(post.attachment || '').trim();
    document.title = `${title} | 여순사건광양유족회`;
    document.querySelector('#post-title').textContent = title;
    root.innerHTML = `<header class="article-header"><p class="activity-meta"><span>${postEscape(post.category || '게시글')}</span><time>${postDate(post.date)}</time></p><h1>${postEscape(title)}</h1><p class="article-author">작성 ${postEscape(post.author || '유족회')}</p></header><div class="article-content">${postEscape(post.body || '').replace(/\n/g,'<br>')}</div>${attachment && !/^(javascript:|data:|vbscript:)/i.test(attachment) ? `<div class="article-attachment"><span>첨부 자료</span><a href="${postEscape(attachment)}" target="_blank" rel="noopener">자료 열기 <b aria-hidden="true">↗</b></a></div>` : ''}`;
  } catch {
    root.innerHTML = '<p class="loading-state">글을 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.</p>';
  }
}
renderPostPage();

