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
    const item=items.find(entry=>activitySlug(entry)===slug||String(entry.slug||'')===slug);
    if(!item){root.innerHTML='<div class="empty-content"><span>記</span><strong>글을 찾을 수 없습니다.</strong><p>글이 삭제되었거나 주소를 확인해 주세요.</p></div>';return;}
    document.title=`${item.title || '활동 소식'} | 여순사건광양유족회`;
    document.querySelector('#activity-title').textContent=item.title || '활동 소식';
    const attachment=attachmentLink(item.attachment);
    root.innerHTML=`<header class="article-header"><p class="activity-meta"><span>${htmlSafe(item.category || '활동 소식')}</span><time>${activityDate(item.date)}</time></p><h1>${htmlSafe(item.title || '')}</h1>${item.author?`<p class="article-author">작성 ${htmlSafe(item.author)}</p>`:''}</header><div class="article-content">${htmlSafe(item.body || '').replace(/\n/g,'<br>')}</div>${attachment?`<div class="article-attachment"><span>첨부 자료</span><a href="${htmlSafe(attachment)}" target="_blank" rel="noopener">자료 열기 <b aria-hidden="true">↗</b></a></div>`:''}`;
  } catch { root.innerHTML='<p class="loading-state">글을 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.</p>'; }
}
renderActivityList();
renderActivityArticle();

