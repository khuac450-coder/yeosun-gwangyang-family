const homeEscape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const homeSlug = item => {
  const supplied=String(item.slug||'').trim();
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(supplied) ? supplied.toLowerCase() : `${String(item.date||'content').trim()}-${String(item.title||'untitled').trim()}`;
};
const homeDate = value => {
  const match=String(value||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return match ? `${match[1]}.${match[2]}.${match[3]}` : homeEscape(value||'');
};
const homeSources = {
  activity:{url:'data/activities.json',href:item=>`activity.html?slug=${encodeURIComponent(homeSlug(item))}`,empty:'등록된 활동 소식이 아직 없습니다.'},
  post:{url:'data/posts.json',href:item=>`post.html?slug=${encodeURIComponent(homeSlug(item))}`,empty:'등록된 게시글이 아직 없습니다.'},
  material:{url:'data/materials.json',href:item=>item.file||'',empty:'공개된 자료가 아직 없습니다.'}
};
async function renderHomeFeed(root){
  const kind=root.dataset.homeFeed, config=homeSources[kind];
  try{
    const response=await fetch(config.url,{cache:'no-store'});
    if(!response.ok) throw new Error('불러오지 못했습니다.');
    const rows=await response.json();
    const items=(Array.isArray(rows)?rows:[]).slice().sort((a,b)=>{
      const order=String(a.date||'').localeCompare(String(b.date||''));
      return kind==='post'?order:-order;
    }).slice(0,5);
    if(!items.length){root.innerHTML=`<p class="feed-empty">${config.empty}</p>`;return;}
    root.innerHTML=items.map(item=>{
      const title=homeEscape(item.title||'제목 없음');
      const href=config.href(item);
      const titleHtml=href?`<a href="${homeEscape(href)}">${title}</a>`:`<span>${title}</span>`;
      const meta=kind==='material'?(item.description||'자료'):((item.category|| (kind==='post'?'게시글':'활동 소식')));
      return `<article class="home-feed-row"><div class="home-feed-copy"><small>${homeEscape(meta)}</small><strong>${titleHtml}</strong></div><time>${homeDate(item.date)}</time></article>`;
    }).join('');
  }catch{root.innerHTML='<p class="feed-empty">목록을 불러오지 못했습니다. 해당 메뉴에서 다시 확인해 주세요.</p>';}
}
document.querySelectorAll('[data-home-feed]').forEach(renderHomeFeed);

