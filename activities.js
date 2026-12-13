const htmlSafe = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const activityDate = value => {
  const date = new Date(`${value || ''}T00:00:00`);
  return Number.isNaN(date.getTime()) ? htmlSafe(value || '') : new Intl.DateTimeFormat('ko-KR').format(date);
};
const attachmentLink = path => {
  const value = String(path || '').trim();
  return value && !/^(javascript:|data:|vbscript:)/i.test(value) ? value : '';
};
const activitySlug = item => {
  const supplied=String(item.slug||'').trim();
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(supplied) ? supplied.toLowerCase() : `${String(item.date||'activity').trim()}-${String(item.title||'untitled').trim()}`;
};
async function getActivities() {
  const response = await fetch('data/activities.json', {cache:'no-store'});
  if (!response.ok) throw new Error('활동 소식을 불러오지 못했습니다.');
  const items = await response.json();
  return Array.isArray(items) ? items.slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))) : [];
}
function activityCard(item) {
  const slug = activitySlug(item);
  const href = `activity.html?slug=${encodeURIComponent(slug)}`;
  return `<article class="activity-card"><a class="activity-card-link" href="${href}"><span class="activity-meta"><span>${htmlSafe(item.category || '활동 소식')}</span><time>${activityDate(item.date)}</time></span><h2>${htmlSafe(item.title || '제목 없음')}</h2><p>${htmlSafe(item.summary || item.body || '').slice(0,180)}</p><span class="activity-read">자세히 읽기 <b aria-hidden="true">→</b></span></a></article>`;
}
function activityNavigation(items,index){
  const previous=items[index+1],next=items[index-1];
  const link=(item,label)=>item?`<a class="post-nav-item" href="activity.html?slug=${encodeURIComponent(activitySlug(item))}"><span>${label}</span><strong>${htmlSafe(item.title||'제목 없음')}</strong><time>${activityDate(item.date)}</time></a>`:`<span class="post-nav-item is-disabled"><span>${label}</span><strong>${label==='이전 글'?'첫 번째 게시글입니다.':'마지막 게시글입니다.'}</strong></span>`;
  return `<nav class="post-navigation" aria-label="활동 소식 이동">${link(previous,'이전 글')}${link(next,'다음 글')}</nav>`;
}
async function renderActivityList() {
  const root=document.querySelector('#activity-list'); if(!root)return;
  try {
    const items=await getActivities();
    root.innerHTML=items.length ? items.map(activityCard).join('') : '<div class="empty-content"><span>記</span><strong>아직 등록된 활동 소식이 없습니다.</strong><p>유족회 소식이 등록되면 이곳에서 읽으실 수 있습니다.</p></div>';
  } catch { root.innerHTML='<p class="loading-state">활동 소식을 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.</p>'; }
}
async function renderActivityArticle() {
  const root=document.querySelector('#activity-article'); if(!root)return;
  const slug=new URLSearchParams(location.search).get('slug');
  try {
    const items=await getActivities();
    const index=items.findIndex(entry=>activitySlug(entry)===slug||String(entry.slug||'')===slug),item=items[index];
    if(!item){root.innerHTML='<div class="empty-content"><span>記</span><strong>글을 찾을 수 없습니다.</strong><p>글이 삭제되었거나 주소를 확인해 주세요.</p></div>';return;}
    document.title=`${item.title || '활동 소식'} | 여순사건광양유족회`;
    const attachment=attachmentLink(item.attachment);
    const attachmentName=attachment?(attachment.split('/').pop()||'첨부파일').replace(/%20/g,' '):'';
    root.innerHTML=`<header class="post-article-head"><h1>${htmlSafe(item.title || '')}</h1><div class="post-article-meta"><span>작성자 <strong>${htmlSafe(item.author||'유족회')}</strong></span><time>작성일 <strong>${activityDate(item.date)}</strong></time>${item.category?`<span>분류 <strong>${htmlSafe(item.category)}</strong></span>`:''}</div></header>${attachment?`<section class="post-attachments" aria-label="첨부파일"><h2>첨부파일</h2><a href="${htmlSafe(attachment)}" target="_blank" rel="noopener" download><span class="post-file-mark" aria-hidden="true">↓</span><span>${htmlSafe(attachmentName)}</span><b>다운로드 <span aria-hidden="true">↓</span></b></a></section>`:''}<div class="article-body">${htmlSafe(item.body || '').replace(/\r?\n/g,'<br>')}</div>${activityNavigation(items,index)}`;
  } catch { root.innerHTML='<p class="loading-state">글을 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.</p>'; }
}
renderActivityList();
renderActivityArticle();

