const listingEscape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const listingDate = value => {
  if (!value) return '—';
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? listingEscape(value) : new Intl.DateTimeFormat('ko-KR').format(date);
};
const safeFilePath = value => {
  const path=String(value||'').trim();
  return path && !/^(javascript:|data:|vbscript:)/i.test(path) ? path : '';
};
const contentSlug = item => {
  const supplied=String(item.slug||'').trim();
  if(/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(supplied)) return supplied.toLowerCase();
  return `${String(item.date||'content').trim()}-${String(item.title||'untitled').trim()}`;
};
const listingSettings = {
  activity:{source:'data/activities.json',category:'category',title:'title',search:['title','summary','body','category','author'],headers:['번호','제목','작성자','작성일','첨부'],empty:'등록된 활동 소식이 없습니다.',link:item=>`activity.html?slug=${encodeURIComponent(contentSlug(item))}`},
  post:{source:'data/posts.json',category:'category',title:'title',search:['title','body','category','author'],headers:['번호','제목','작성자','작성일','첨부'],empty:'등록된 게시글이 없습니다.',link:item=>`post.html?slug=${encodeURIComponent(contentSlug(item))}`},
  material:{source:'data/materials.json',category:null,title:'title',search:['title','description'],headers:['번호','자료명','설명','등록일','파일'],empty:'등록된 공개 자료가 없습니다.'}
};
function listingRow(kind,item,number){
  const settings=listingSettings[kind], title=listingEscape(item[settings.title]||'제목 없음');
  const category=listingEscape(item[settings.category]||'소식');
  const date=listingDate(item.date);
  if(kind==='activity'||kind==='post'){
    const attachment=safeFilePath(item.attachment);
    const description=kind==='activity'&&item.summary?`<small>${listingEscape(item.summary)}</small>`:'';
    const attachmentCell=attachment?`<a class="attachment-icon" href="${listingEscape(attachment)}" target="_blank" rel="noopener" aria-label="첨부파일 열기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.75h7l4 4v12.5H7z"/><path d="M14 3.75v4h4M9.5 12h6M9.5 15.5h6"/></svg></a>`:'<span class="attachment-none">—</span>';
    return `<tr><td data-label="번호" class="row-number">${number}</td><td data-label="제목" class="row-title"><a href="${settings.link(item)}">${title}</a>${description}</td><td data-label="작성자" class="row-author">${listingEscape(item.author||'유족회')}</td><td data-label="작성일" class="row-date"><time>${date}</time></td><td data-label="첨부" class="row-attachment">${attachmentCell}</td></tr>`;
  }
  const file=safeFilePath(item.file);
  return `<tr><td data-label="번호" class="row-number">${number}</td><td data-label="자료명" class="row-title">${file?`<a href="${listingEscape(file)}" target="_blank" rel="noopener" download>${title}</a>`:title}</td><td data-label="설명" class="row-description">${listingEscape(item.description||'')}</td><td data-label="등록일" class="row-date"><time>${date}</time></td><td data-label="파일">${file?`<a class="download-link" href="${listingEscape(file)}" target="_blank" rel="noopener" download>내려받기 <span aria-hidden="true">↓</span></a>`:'—'}</td></tr>`;
}
async function setupListing(root){
  const kind=root.dataset.kind, settings=listingSettings[kind]; if(!settings)return;
  const rows=root.querySelector('[data-list-rows]'), search=root.querySelector('[data-list-search]'), category=root.querySelector('[data-list-category]'), count=root.querySelector('[data-list-count]'), pages=root.querySelector('[data-list-pages]'), previous=root.querySelector('[data-list-prev]'), next=root.querySelector('[data-list-next]');
  let page=1, all=[];
  try{
    const response=await fetch(root.dataset.source||settings.source,{cache:'no-store'});
    if(!response.ok)throw new Error('목록을 불러오지 못했습니다.');
    const data=await response.json(); all=Array.isArray(data)?data:[];
  }catch{rows.innerHTML=`<tr><td class="list-empty" colspan="${settings.headers.length}">목록을 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.</td></tr>`;return;}
  if(category&&settings.category){
    const options=[...new Set(all.map(item=>String(item[settings.category]||'').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ko'));
    category.insertAdjacentHTML('beforeend',options.map(option=>`<option value="${listingEscape(option)}">${listingEscape(option)}</option>`).join(''));
  }else if(category){category.closest('label')?.remove();}
  const filtered=()=>{
    const term=(search?.value||'').trim().toLocaleLowerCase('ko-KR'), selected=category?.value||'';
    return all.filter(item=>{
      if(selected&&String(item[settings.category]||'')!==selected)return false;
      if(!term)return true;
      return settings.search.some(key=>String(item[key]||'').toLocaleLowerCase('ko-KR').includes(term));
    }).slice().sort((a,b)=>{
      const dateOrder=String(a.date||'').localeCompare(String(b.date||''));
      return kind==='post'?dateOrder:-dateOrder;
    });
  };
  const draw=()=>{
    const items=filtered(), pageSize=10, totalPages=Math.max(1,Math.ceil(items.length/pageSize));
    page=Math.min(page,totalPages);
    const start=(page-1)*pageSize, view=items.slice(start,start+pageSize);
    rows.innerHTML=view.length?view.map((item,index)=>listingRow(kind,item,items.length-start-index)).join(''):`<tr><td class="list-empty" colspan="${settings.headers.length}">${items.length?listingEscape(settings.empty):all.length?'검색 결과가 없습니다. 검색어와 분류를 바꿔 보세요.':listingEscape(settings.empty)}</td></tr>`;
    if(count)count.textContent=`총 ${items.length}건`;
    if(pages)pages.textContent=`${page} / ${totalPages} 페이지`;
    if(previous)previous.disabled=page<=1;
    if(next)next.disabled=page>=totalPages;
  };
  search?.addEventListener('input',()=>{page=1;draw();});
  category?.addEventListener('change',()=>{page=1;draw();});
  previous?.addEventListener('click',()=>{if(page>1){page--;draw();}});
  next?.addEventListener('click',()=>{page++;draw();});
  root.querySelector('[data-list-head]').innerHTML=settings.headers.map(header=>`<th scope="col">${listingEscape(header)}</th>`).join('');
  draw();
}
document.querySelectorAll('[data-standard-list]').forEach(setupListing);

async function renderPostArticle(){
  const root=document.querySelector('#post-article');if(!root)return;
  const slug=new URLSearchParams(location.search).get('slug');
  try{
    const response=await fetch('data/posts.json',{cache:'no-store'});if(!response.ok)throw new Error();
    const items=await response.json(),post=(Array.isArray(items)?items:[]).find(item=>contentSlug(item)===slug||String(item.slug||'')===slug);
    if(!post){root.innerHTML='<div class="empty-content"><span>記</span><strong>글을 찾을 수 없습니다.</strong><p>글이 삭제되었거나 주소를 확인해 주세요.</p></div>';return;}
    document.title=`${post.title||'게시판'} | 여순사건광양유족회`;
    document.querySelector('#post-title').textContent=post.title||'게시판';
    const file=safeFilePath(post.attachment);
    root.innerHTML=`<header class="article-header"><p class="activity-meta"><span>${listingEscape(post.category||'게시글')}</span><time>${listingDate(post.date)}</time></p><h1>${listingEscape(post.title||'')}</h1><p class="article-author">작성 ${listingEscape(post.author||'유족회')}</p></header><div class="article-content">${listingEscape(post.body||'').replace(/\n/g,'<br>')}</div>${file?`<div class="article-attachment"><span>첨부 자료</span><a href="${listingEscape(file)}" target="_blank" rel="noopener">자료 열기 <b aria-hidden="true">↗</b></a></div>`:''}`;
  }catch{root.innerHTML='<p class="loading-state">글을 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.</p>';}
}
renderPostArticle();

