const photoEscape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const photoPath=value=>{const path=String(value||'').trim();return /^uploads\/[A-Za-z0-9._/-]+\.(?:jpe?g|png|webp)$/i.test(path)&&!path.includes('..')?path:'';};
const photoDate=value=>{const m=String(value||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?`${m[1]}.${m[2]}.${m[3]}`:photoEscape(value||'');};
let photoItems=[],photoPage=1;const photoPageSize=12;
function drawPhotos(){
  const root=document.querySelector('[data-photo-gallery]'),pager=document.querySelector('[data-photo-pagination]');
  if(!photoItems.length){root.innerHTML='<div class="empty-content photo-empty"><span>記</span><strong>아직 등록된 사진자료가 없습니다.</strong><p>관리자가 사진을 등록하면 이곳에 사진과 설명이 표시됩니다.</p><a class="button button-dark" href="admin.html">관리자 사진 등록 안내 <span aria-hidden="true">↗</span></a></div>';pager.hidden=true;return;}
  const pages=Math.max(1,Math.ceil(photoItems.length/photoPageSize));photoPage=Math.min(photoPage,pages);const items=photoItems.slice((photoPage-1)*photoPageSize,photoPage*photoPageSize);
  root.innerHTML=items.map(item=>{const image=photoPath(item.image);return `<article class="photo-card"><a class="photo-image" href="${photoEscape(image)}" target="_blank" rel="noopener"><img src="${photoEscape(image)}" alt="${photoEscape(item.title||item.caption||'여순사건광양유족회 사진자료')}" loading="lazy"><span aria-hidden="true">원본 보기 ↗</span></a><div class="photo-caption"><time>${photoDate(item.date)}</time><h2>${photoEscape(item.title||'사진자료')}</h2>${item.description?`<p>${photoEscape(item.description)}</p>`:''}</div></article>`;}).join('');
  pager.hidden=pages<=1;document.querySelector('[data-photo-page]').textContent=`${photoPage} / ${pages} 페이지`;document.querySelector('[data-photo-prev]').disabled=photoPage<=1;document.querySelector('[data-photo-next]').disabled=photoPage>=pages;
}
async function loadPhotos(){
  try{const response=await fetch('data/photos.json',{cache:'no-store'});if(!response.ok)throw new Error();const items=await response.json();photoItems=(Array.isArray(items)?items:[]).filter(item=>photoPath(item.image)).slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));drawPhotos();}
  catch{document.querySelector('[data-photo-gallery]').innerHTML='<div class="empty-content"><strong>사진자료를 불러오지 못했습니다.</strong><p>잠시 후 다시 확인해 주세요.</p></div>';}
}
document.querySelector('[data-photo-prev]')?.addEventListener('click',()=>{if(photoPage>1){photoPage--;drawPhotos();}});
document.querySelector('[data-photo-next]')?.addEventListener('click',()=>{photoPage++;drawPhotos();});
loadPhotos();

