const scheduleEscape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const scheduleSlug=item=>{const value=String(item.slug||'').trim();return /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(value)?value.toLowerCase():`${String(item.date||'activity').trim()}-${String(item.title||'untitled').trim()}`;};
const scheduleDate=value=>{const m=String(value||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?`${m[1]}.${m[2]}.${m[3]}`:scheduleEscape(value||'');};
let scheduleItems=[],scheduleMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1),scheduleSelected=new Date();
const scheduleKey=date=>`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
function drawScheduleCalendar(){
  const root=document.querySelector('[data-schedule-days]');if(!root)return;
  const year=scheduleMonth.getFullYear(),month=scheduleMonth.getMonth(),offset=new Date(year,month,1).getDay(),total=new Date(year,month+1,0).getDate();
  document.querySelector('[data-schedule-month]').textContent=new Intl.DateTimeFormat('ko-KR',{year:'numeric',month:'long'}).format(scheduleMonth);
  const dates=new Set(scheduleItems.map(item=>String(item.date||''))),cells=[];
  for(let i=0;i<offset;i++)cells.push('<span class="calendar-day is-outside" aria-hidden="true"></span>');
  for(let day=1;day<=total;day++){
    const date=new Date(year,month,day),key=scheduleKey(date),story=dates.has(key),today=key===scheduleKey(new Date()),selected=key===scheduleKey(scheduleSelected);
    cells.push(`<span class="calendar-day"><button type="button" data-schedule-date="${key}" aria-label="${year}년 ${month+1}월 ${day}일${story?' 활동 소식 등록':''}" aria-pressed="${selected}" class="${story?'has-story ':''}${today?'is-today ':''}${selected?'is-selected':''}">${day}</button></span>`);
  }
  for(let i=0,n=(7-cells.length%7)%7;i<n;i++)cells.push('<span class="calendar-day is-outside" aria-hidden="true"></span>');
  root.innerHTML=cells.join('');
  root.querySelectorAll('[data-schedule-date]').forEach(button=>button.addEventListener('click',()=>{scheduleSelected=new Date(`${button.dataset.scheduleDate}T00:00:00`);drawScheduleCalendar();}));
  document.querySelector('[data-schedule-selected]').textContent=new Intl.DateTimeFormat('ko-KR',{year:'numeric',month:'long',day:'numeric'}).format(scheduleSelected);
  const key=scheduleKey(scheduleSelected),matches=scheduleItems.filter(item=>String(item.date||'')===key),events=document.querySelector('[data-schedule-events]');
  events.innerHTML=matches.length?matches.map(item=>`<article class="calendar-event"><small>${scheduleEscape(item.category||'활동 소식')} · 게시일 ${scheduleDate(item.date)}</small><a href="activity.html?slug=${encodeURIComponent(scheduleSlug(item))}">${scheduleEscape(item.title||'제목 없음')}</a>${item.summary?`<p>${scheduleEscape(item.summary)}</p>`:''}</article>`).join(''):'<p class="calendar-empty">이 날짜에 등록된 활동 소식이 없습니다.</p>';
}
function drawScheduleList(){
  const root=document.querySelector('[data-schedule-list]');
  if(!scheduleItems.length){root.innerHTML='<div class="empty-content"><span>記</span><strong>등록된 활동 소식이 없습니다.</strong><p>활동 소식이 등록되면 이곳에서 확인하실 수 있습니다.</p></div>';return;}
  root.innerHTML=scheduleItems.map(item=>`<article class="schedule-row"><time>${scheduleDate(item.date)}</time><div><small>${scheduleEscape(item.category||'활동 소식')}</small><h3><a href="activity.html?slug=${encodeURIComponent(scheduleSlug(item))}">${scheduleEscape(item.title||'제목 없음')}</a></h3>${item.summary?`<p>${scheduleEscape(item.summary)}</p>`:''}</div><a class="schedule-row-link" href="activity.html?slug=${encodeURIComponent(scheduleSlug(item))}" aria-label="${scheduleEscape(item.title||'제목 없음')} 자세히 보기">↗</a></article>`).join('');
}
async function loadSchedule(){
  try{const response=await fetch('data/activities.json',{cache:'no-store'});if(!response.ok)throw new Error();const data=await response.json();scheduleItems=(Array.isArray(data)?data:[]).slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));drawScheduleCalendar();drawScheduleList();}
  catch{document.querySelector('[data-schedule-events]').innerHTML='<p class="loading-state">활동 소식을 불러오지 못했습니다. 다시 시도해 주세요.</p>';document.querySelector('[data-schedule-list]').innerHTML='<p class="loading-state">활동 소식을 불러오지 못했습니다.</p>';}
}
document.querySelector('[data-schedule-prev]')?.addEventListener('click',()=>{scheduleMonth=new Date(scheduleMonth.getFullYear(),scheduleMonth.getMonth()-1,1);scheduleSelected=new Date(scheduleMonth.getFullYear(),scheduleMonth.getMonth(),1);drawScheduleCalendar();});
document.querySelector('[data-schedule-next]')?.addEventListener('click',()=>{scheduleMonth=new Date(scheduleMonth.getFullYear(),scheduleMonth.getMonth()+1,1);scheduleSelected=new Date(scheduleMonth.getFullYear(),scheduleMonth.getMonth(),1);drawScheduleCalendar();});
loadSchedule();

