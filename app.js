// Simple Calendar app in Vanilla JS - in-memory events
// Exports: none (module)

const state = {
  view: 'dashboard',
  now: new Date(),
  currentMonth: new Date(),
  events: [], // in-memory events
  editingEventId: null,
};

// Utility helpers
const q = (sel, p=document)=>p.querySelector(sel);
const qa = (sel, p=document)=>Array.from(p.querySelectorAll(sel));

function uid(){return Math.random().toString(36).slice(2,9)}

// Types mapping to colors/classes
const typeClass = (type)=>{
  switch(type){
    case 'cita medica': return 'event-cita';
    case 'entrenamiento': return 'event-entreno';
    case 'cumpleanos': return 'event-cumple';
    default: return 'event-personal';
  }
}

// Navigation
qa('.nav-btn').forEach(btn=>btn.addEventListener('click', (e)=>{
  const view = e.target.dataset.view;
  setView(view);
}));
q('#create-event-btn').addEventListener('click', ()=>openEventModal());
q('#go-monthly').addEventListener('click', ()=>setView('monthly'));
q('#go-weekly').addEventListener('click', ()=>setView('weekly'));
q('#go-manage').addEventListener('click', ()=>setView('manage'));

function setView(view){
  state.view = view;
  qa('.view').forEach(v=>v.classList.remove('active'));
  q(`#${view}`).classList.add('active');
  qa('.nav-btn').forEach(b=>b.classList.toggle('active', b.dataset.view===view));
  render();
}

// Month navigation
q('#prev-month').addEventListener('click', ()=>changeMonth(-1));
q('#next-month').addEventListener('click', ()=>changeMonth(1));
function changeMonth(delta){
  const m = state.currentMonth;
  m.setMonth(m.getMonth()+delta);
  renderMonthly();
}

// Modal handling
function openEventModal(dateStr){
  const modal = q('#event-modal');
  modal.setAttribute('aria-hidden','false');
  q('#modal-title').textContent = state.editingEventId ? 'Editar evento' : 'Crear evento';
  const form = q('#event-form');
  form.reset();
  q('#delete-event').style.display = state.editingEventId ? 'inline-block' : 'none';
  if(dateStr){
    form.startDate.value = dateStr;
  }
}
function closeEventModal(){
  q('#event-modal').setAttribute('aria-hidden','true');
  state.editingEventId = null;
}
q('#close-modal').addEventListener('click', closeEventModal);

// Form submit
q('#event-form').addEventListener('submit', (e)=>{
  e.preventDefault();
  const fd = new FormData(e.target);
  const data = {
    id: state.editingEventId || uid(),
    title: fd.get('title'),
    description: fd.get('description'),
    type: fd.get('type'),
    startDate: fd.get('startDate'),
    endDate: fd.get('endDate') || fd.get('startDate'),
    time: fd.get('time'),
    recurrence: fd.get('recurrence'),
  };
  if(state.editingEventId){
    state.events = state.events.map(ev=>ev.id===data.id?data:ev);
  } else {
    state.events.push(data);
  }
  closeEventModal();
  render();
});

// Delete
q('#delete-event').addEventListener('click', ()=>{
  if(!state.editingEventId) return;
  state.events = state.events.filter(ev=>ev.id!==state.editingEventId);
  closeEventModal();
  render();
});

// Render functions
function render(){
  renderUpcoming();
  renderQuickCalendar();
  renderMonthly();
  renderWeekly();
  renderManage();
}

function renderUpcoming(){
  const ul = q('#upcoming-list'); ul.innerHTML='';
  const upcoming = state.events
    .slice()
    .sort((a,b)=>new Date(a.startDate)-new Date(b.startDate))
    .slice(0,5);
  upcoming.forEach(ev=>{
    const li = document.createElement('li');
    li.textContent = `${ev.startDate} — ${ev.title}`;
    ul.appendChild(li);
  });
}

function renderQuickCalendar(){
  const cont = q('#quick-calendar');
  cont.innerHTML = '';
  const now = new Date();
  cont.textContent = now.toLocaleDateString();
}

function startOfMonth(d){return new Date(d.getFullYear(), d.getMonth(), 1)}
function endOfMonth(d){return new Date(d.getFullYear(), d.getMonth()+1, 0)}

function renderMonthly(){
  const grid = q('#month-grid'); grid.innerHTML='';
  const m = state.currentMonth;
  const first = startOfMonth(m);
  const last = endOfMonth(m);
  q('#month-year').textContent = m.toLocaleString('es-ES',{month:'long', year:'numeric'});
  // find start day of week for grid (Mon-Sun) -> we'll use Sunday as first
  const startIdx = first.getDay();
  const total = last.getDate();
  const cells = startIdx + total;
  for(let i=0;i<cells;i++){
    const dayEl = document.createElement('div');
    dayEl.className = 'day';
    if(i>=startIdx){
      const dateNum = i - startIdx + 1;
      const date = new Date(m.getFullYear(), m.getMonth(), dateNum);
      const num = document.createElement('div'); num.className='date-num'; num.textContent = dateNum;
      dayEl.appendChild(num);
      // events for this date
      const evs = eventsOnDate(date);
      evs.forEach(ev=>{
        const pill = document.createElement('a');
        pill.className = 'event-pill '+typeClass(ev.type);
        pill.textContent = ev.title;
        pill.href = '#';
        pill.addEventListener('click',(e)=>{e.preventDefault(); openEditEvent(ev.id)});
        dayEl.appendChild(pill);
      });
      dayEl.addEventListener('dblclick', ()=>openEventModal(dateToInput(date)));
    }
    grid.appendChild(dayEl);
  }
}

function dateToInput(d){
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth()+1).padStart(2,'0');
  const dd = String(d.getDate()).padStart(2,'0');
  return `${yyyy}-${mm}-${dd}`;
}

function eventsOnDate(date){
  // include recurrences
  const ds = dateToInput(date);
  return state.events.filter(ev=>{
    if(ev.recurrence==='none' || !ev.recurrence){
      return ev.startDate<=ds && ev.endDate>=ds;
    }
    // weekly recurrence: match weekday and between start/end
    const start = ev.startDate; const end = ev.endDate||ev.startDate;
    if(ds<start) return false;
    if(ev.recurrence==='weekly'){
      const startDay = new Date(start).getDay();
      return date.getDay() === startDay;
    }
    if(ev.recurrence==='monthly'){
      const startDate = new Date(start).getDate();
      return date.getDate() === startDate;
    }
    if(ev.recurrence==='annual'){
      const s = new Date(start);
      return date.getDate()===s.getDate() && date.getMonth()===s.getMonth();
    }
    return false;
  });
}

function openEditEvent(id){
  state.editingEventId = id;
  const ev = state.events.find(x=>x.id===id);
  if(!ev) return;
  openEventModal();
  const form = q('#event-form');
  form.title.value = ev.title;
  form.description.value = ev.description;
  form.type.value = ev.type;
  form.startDate.value = ev.startDate;
  form.endDate.value = ev.endDate;
  form.time.value = ev.time;
  form.recurrence.value = ev.recurrence || 'none';
}

function renderWeekly(){
  const cont = q('#week-grid'); cont.innerHTML='';
  const now = state.currentMonth; // use currentMonth as base for week
  const start = new Date(now);
  start.setDate(1);
  const days = [];
  // build week of current date
  const base = new Date(state.now);
  const wd = base.getDay();
  const weekStart = new Date(base); weekStart.setDate(base.getDate()-wd);
  for(let i=0;i<7;i++){
    const d = new Date(weekStart); d.setDate(weekStart.getDate()+i);
    days.push(d);
  }
  q('#week-range').textContent = `${dateToDisplay(days[0])} — ${dateToDisplay(days[6])}`;
  const hoursCol = document.createElement('div'); hoursCol.className='hours';
  for(let h=0;h<24;h++){
    const hr = document.createElement('div'); hr.textContent = `${String(h).padStart(2,'0')}:00`; hr.style.padding='6px 4px'; hoursCol.appendChild(hr);
  }
  const daysCol = document.createElement('div'); daysCol.className='days';
  days.forEach(d=>{
    const col = document.createElement('div'); col.style.borderLeft='1px solid rgba(255,255,255,0.03)';
    const evs = eventsOnDate(d);
    evs.forEach(ev=>{
      const block = document.createElement('div'); block.className='event-pill '+typeClass(ev.type);
      block.style.display='block'; block.style.margin='6px';
      block.textContent = `${ev.time||''} ${ev.title}`;
      block.addEventListener('click', ()=>openEditEvent(ev.id));
      col.appendChild(block);
    });
    daysCol.appendChild(col);
  });
  cont.appendChild(hoursCol);
  cont.appendChild(daysCol);
}

function dateToDisplay(d){ return d.toLocaleDateString('es-ES',{month:'short', day:'numeric'}) }

function renderManage(){
  const ul = q('#events-list'); ul.innerHTML='';
  const filter = q('#filter-type').value;
  state.events.filter(ev=> filter==='all' ? true : ev.type===filter).forEach(ev=>{
    const li = document.createElement('li');
    li.innerHTML = `<div><strong>${ev.title}</strong><div class="muted">${ev.startDate} ${ev.time||''}</div></div><div><button data-id="${ev.id}" class="edit">Editar</button><button data-id="${ev.id}" class="del">Eliminar</button></div>`;
    ul.appendChild(li);
  });
  qa('#events-list .edit').forEach(b=>b.addEventListener('click', (e)=>openEditEvent(e.target.dataset.id)));
  qa('#events-list .del').forEach(b=>b.addEventListener('click', (e)=>{ const id=e.target.dataset.id; state.events=state.events.filter(x=>x.id!==id); render(); }));
}

q('#filter-type').addEventListener('change', renderManage);

// initial sample events
state.events.push({
  id:uid(), title:'Cita Dentista', description:'Limpieza', type:'cita medica', startDate: dateToInput(new Date()), endDate: dateToInput(new Date()), time:'10:30', recurrence:'none'
});
state.events.push({
  id:uid(), title:'Gym', description:'Piernas', type:'entrenamiento', startDate: dateToInput(new Date()), endDate: dateToInput(new Date()), time:'18:00', recurrence:'weekly'
});

// initial render
render();

// expose for debugging
window._cal = {state, render};
