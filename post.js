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
const postHref = item => `post.html?slug=${encodeURIComponent(postSlug(item))}`;
const postAttachmentPath = value => {
  const path=String(value||'').trim();
  return path&&!/^(javascript:|data:|vbscript:)/i.test(path)?path:'';
};
function postNavigation(items,index){
  const previous=items[index-1],next=items[index+1];
  const item=(entry,label)=>entry?`<a class="post-nav-item" href="${postEscape(postHref(entry))}"><span>${label}</span><strong>${postEscape(entry.title||'제목 없음')}</strong><time>${postDate(entry.date)}</time></a>`:`<span class="post-nav-item is-disabled"><span>${label}</span><strong>${label==='이전 글'?'첫 번째 게시글입니다.':'마지막 게시글입니다.'}</strong></span>`;
  return `<nav class="post-navigation" aria-label="게시글 이동">${item(previous,'이전 글')}${item(next,'다음 글')}</nav>`;
}
async function renderPostPage() {
  const root = document.querySelector('#post-article');
  if (!root) return;
  const slug = new URLSearchParams(location.search).get('slug');
  try {
    const response = await fetch('data/posts.json', {cache:'no-store'});
    if (!response.ok) throw new Error('게시글을 불러오지 못했습니다.');
    const data = await response.json();
    const items=(Array.isArray(data)?data:[]).slice().sort((a,b)=>String(a.date||'').localeCompare(String(b.date||'')));
    const index=items.findIndex(item=>postSlug(item)===slug||String(item.slug||'')===slug);
    if (index<0) {
      root.innerHTML = '<div class="empty-content"><span>記</span><strong>글을 찾을 수 없습니다.</strong><p>글이 삭제되었거나 주소를 확인해 주세요.</p></div>';
      return;
    }
    const post=items[index],title=post.title||'게시판',attachment=postAttachmentPath(post.attachment);
    document.title = `${title} | 여순사건광양유족회`;
    const attachmentName=(attachment.split('/').pop()||'첨부파일').replace(/%20/g,' ');
    root.innerHTML = `<header class="post-article-head"><h1>${postEscape(title)}</h1><div class="post-article-meta"><span>작성자 <strong>${postEscape(post.author||'유족회')}</strong></span><time>작성일 <strong>${postDate(post.date)}</strong></time>${post.category?`<span>분류 <strong>${postEscape(post.category)}</strong></span>`:''}</div></header>${attachment?`<section class="post-attachments" aria-label="첨부파일"><h2>첨부파일</h2><a href="${postEscape(attachment)}" target="_blank" rel="noopener" download><span class="post-file-mark" aria-hidden="true">↓</span><span>${postEscape(attachmentName)}</span><b>다운로드 <span aria-hidden="true">↓</span></b></a></section>`:''}<div class="article-body">${postEscape(post.body||'').replace(/\r?\n/g,'<br>')}</div>${postNavigation(items,index)}`;
  } catch {
    root.innerHTML = '<p class="loading-state">글을 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.</p>';
  }
}
renderPostPage();

