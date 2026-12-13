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
const homeData={activity:[],post:[],material:[]};
const homeSort=(kind,items)=>items.slice().sort((a,b)=>{
  const order=String(a.date||'').localeCompare(String(b.date||''));
  return kind==='post'?order:-order;
});
const homeRead=async kind=>{
  const response=await fetch(homeSources[kind].url,{cache:'no-store'});
  if(!response.ok)throw new Error('목록을 불러오지 못했습니다.');
  const data=await response.json();
  return Array.isArray(data)?data:[];
};
async function renderHomeFeed(root){
  const kind=root.dataset.homeFeed, config=homeSources[kind];
  try{
    homeData[kind]=await homeRead(kind);
    const items=homeSort(kind,homeData[kind]).slice(0,5);
    if(!items.length){root.innerHTML=`<p class="feed-empty">${config.empty}</p>`;return;}
    root.innerHTML=items.map(item=>{
      const title=homeEscape(item.title||'제목 없음'),href=config.href(item);
      const titleHtml=href?`<a href="${homeEscape(href)}">${title}</a>`:`<span>${title}</span>`;
      const meta=kind==='material'?(item.description||'자료'):(item.category||(kind==='post'?'공지':'활동 소식'));
      return `<article class="home-feed-row"><div class="home-feed-copy"><small>${homeEscape(meta)}</small><strong>${titleHtml}</strong></div><time>${homeDate(item.date)}</time></article>`;
    }).join('');
    if(kind==='activity')renderHomeCalendar();
  }catch{root.innerHTML='<p class="feed-empty">목록을 불러오지 못했습니다. 해당 메뉴에서 다시 확인해 주세요.</p>';}
}

let homeSlideIndex=0,homeSlideTimer=null,homeSlidePaused=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function setHomeSlide(index){
  const slides=[...document.querySelectorAll('.home-slide')];if(!slides.length)return;
  homeSlideIndex=(index+slides.length)%slides.length;
  slides.forEach((slide,i)=>{slide.classList.toggle('is-active',i===homeSlideIndex);slide.setAttribute('aria-hidden',String(i!==homeSlideIndex));});
  const count=document.querySelector('[data-slide-count]');if(count)count.textContent=`${String(homeSlideIndex+1).padStart(2,'0')} / ${String(slides.length).padStart(2,'0')}`;
  const controls=document.querySelectorAll('[data-slide-prev],[data-slide-next],[data-slide-toggle]');controls.forEach(button=>{button.disabled=slides.length<2;});
}
function startHomeSlides(){
  clearInterval(homeSlideTimer);
  if(!homeSlidePaused&&document.querySelectorAll('.home-slide').length>1)homeSlideTimer=setInterval(()=>setHomeSlide(homeSlideIndex+1),8000);
}
async function renderHomeCarousel(){
  const root=document.querySelector('#home-slides');if(!root)return;
  try{
    const [activities,posts]=await Promise.all([homeRead('activity'),homeRead('post')]);
    const notices=[...activities.map(item=>({...item,_kind:'activity'})),...posts.map(item=>({...item,_kind:'post'}))]
      .sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))).slice(0,3);
    if(!notices.length){setHomeSlide(0);startHomeSlides();return;}
    root.innerHTML=notices.map((item,index)=>{
      const kind=item._kind,label=kind==='post'?(item.category||'공지사항'):(item.category||'활동 소식');
      const href=homeSources[kind].href(item),title=homeEscape(item.title||'유족회 소식');
      const summary=homeEscape(item.summary||item.body||'여순사건광양유족회의 소식과 기록을 전합니다.').slice(0,180);
      return `<article class="home-slide${index===0?' is-active':''}" aria-hidden="${index!==0}"><div class="hero-content"><p class="eyebrow"><span></span> ${homeEscape(label)} · ${homeDate(item.date)}</p><h1${index===0?' id="hero-title"':''}>${title}</h1><p class="hero-intro slide-summary">${summary}</p><a class="button button-light" href="${homeEscape(href)}">소식 자세히 보기 <span aria-hidden="true">↗</span></a></div></article>`;
    }).join('');
    setHomeSlide(0);startHomeSlides();
  }catch{setHomeSlide(0);startHomeSlides();}
}
document.querySelector('[data-slide-prev]')?.addEventListener('click',()=>setHomeSlide(homeSlideIndex-1));
document.querySelector('[data-slide-next]')?.addEventListener('click',()=>setHomeSlide(homeSlideIndex+1));
document.querySelector('[data-slide-toggle]')?.addEventListener('click',event=>{
  homeSlidePaused=!homeSlidePaused;event.currentTarget.textContent=homeSlidePaused?'▶':'Ⅱ';
  event.currentTarget.setAttribute('aria-label',homeSlidePaused?'자동 넘김 재생':'자동 넘김 일시 정지');startHomeSlides();
});
document.querySelector('.home-hero')?.addEventListener('mouseenter',()=>clearInterval(homeSlideTimer));
document.querySelector('.home-hero')?.addEventListener('mouseleave',startHomeSlides);

let homeCalendarMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1),homeCalendarSelected=new Date();
const homeDateKey=date=>`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
function renderHomeCalendar(){
  const daysRoot=document.querySelector('[data-calendar-days]');if(!daysRoot)return;
  const heading=document.querySelector('[data-calendar-month]');
  heading.textContent=new Intl.DateTimeFormat('ko-KR',{year:'numeric',month:'long'}).format(homeCalendarMonth);
  const year=homeCalendarMonth.getFullYear(),month=homeCalendarMonth.getMonth(),firstDay=new Date(year,month,1).getDay(),daysInMonth=new Date(year,month+1,0).getDate();
  const storyDates=new Set(homeData.activity.map(item=>String(item.date||'')).filter(value=>/^\d{4}-\d{2}-\d{2}$/.test(value)));
  const cells=[];
  for(let i=0;i<firstDay;i++)cells.push('<span class="calendar-day is-outside" aria-hidden="true"></span>');
  for(let day=1;day<=daysInMonth;day++){
    const date=new Date(year,month,day),key=homeDateKey(date),hasStory=storyDates.has(key),today=key===homeDateKey(new Date()),selected=key===homeDateKey(homeCalendarSelected);
    const label=`${year}년 ${month+1}월 ${day}일${hasStory?' 활동 소식 등록':''}`;
    cells.push(`<span class="calendar-day"><button type="button" data-calendar-date="${key}" aria-label="${label}" aria-pressed="${selected}" class="${hasStory?'has-story ':''}${today?'is-today ':''}${selected?'is-selected':''}">${day}</button></span>`);
  }
  const tail=(7-(cells.length%7))%7;for(let i=0;i<tail;i++)cells.push('<span class="calendar-day is-outside" aria-hidden="true"></span>');
  daysRoot.innerHTML=cells.join('');
  daysRoot.querySelectorAll('[data-calendar-date]').forEach(button=>button.addEventListener('click',()=>{homeCalendarSelected=new Date(`${button.dataset.calendarDate}T00:00:00`);renderHomeCalendar();}));
  const selectedLabel=document.querySelector('[data-calendar-selected]');
  selectedLabel.textContent=new Intl.DateTimeFormat('ko-KR',{year:'numeric',month:'long',day:'numeric'}).format(homeCalendarSelected);
  const eventRoot=document.querySelector('[data-calendar-events]'),selectedKey=homeDateKey(homeCalendarSelected);
  const items=homeData.activity.filter(item=>String(item.date||'')===selectedKey);
  eventRoot.innerHTML=items.length?items.map(item=>`<article class="calendar-event"><small>활동 소식 등록</small><a href="${homeEscape(homeSources.activity.href(item))}">${homeEscape(item.title||'제목 없음')}</a></article>`).join(''):'<p class="calendar-empty">해당 날짜에 등록된 활동 소식이 없습니다.<br>달력은 행사일이 아닌 글 등록일 기준입니다.</p>';
}
document.querySelector('[data-calendar-prev]')?.addEventListener('click',()=>{homeCalendarMonth=new Date(homeCalendarMonth.getFullYear(),homeCalendarMonth.getMonth()-1,1);homeCalendarSelected=new Date(homeCalendarMonth.getFullYear(),homeCalendarMonth.getMonth(),1);renderHomeCalendar();});
document.querySelector('[data-calendar-next]')?.addEventListener('click',()=>{homeCalendarMonth=new Date(homeCalendarMonth.getFullYear(),homeCalendarMonth.getMonth()+1,1);homeCalendarSelected=new Date(homeCalendarMonth.getFullYear(),homeCalendarMonth.getMonth(),1);renderHomeCalendar();});

document.querySelectorAll('[data-home-feed]').forEach(renderHomeFeed);
renderHomeCarousel();

