const monthNamesBG = {
  January: 'Януари', February: 'Февруари', March: 'Март', April: 'Април', May: 'Май', June: 'Юни',
  July: 'Юли', August: 'Август', September: 'Септември', October: 'Октомври', November: 'Ноември', December: 'Декември'
}

let events = []
let currentFilter = 'All'
let currentSearch = ''

function translateCategory(cat){
  if(cat==='Politics') return 'Политика'
  if(cat==='Culture') return 'Култура'
  if(cat==='Church') return 'Църква'
  return cat
}

function catClass(cat){
  if(cat==='Politics') return 'cat-politics'
  if(cat==='Culture') return 'cat-culture'
  if(cat==='Church') return 'cat-church'
  return ''
}

async function loadData(){
  try{
    showSpinner()
    renderSkeleton()
    const res = await fetch('data.json')
    if(!res.ok) throw new Error(`HTTP ${res.status}`)
    events = await res.json()
    removeSkeleton()
    hideSpinner()
    renderHero()
    renderMonths()
    setupMonthNav()
  }catch(e){
    removeSkeleton()
    hideSpinner()
    const monthsDiv = document.getElementById('months')
    if(monthsDiv){
      monthsDiv.innerHTML = `<div class="card"><p>Грешка при зареждане на данни: ${e.message}</p><div style="margin-top:12px"><button type="button" class="primary-btn" onclick="location.reload()">Опитай отново</button></div></div>`
    }
    console.error(e)
  }
}

function renderSkeleton(){
  const container = document.getElementById('months')
  if(!container) return
  container.innerHTML = ''
  for(let i=0;i<8;i++){
    const s = document.createElement('div')
    s.className = 'card skeleton-tile'
    s.innerHTML = `<div class="skeleton skeleton-line" style="width:40%"></div><div class="skeleton skeleton-line" style="width:80%"></div><div class="skeleton skeleton-line" style="width:90%"></div>`
    container.appendChild(s)
  }
}

function removeSkeleton(){
  const container = document.getElementById('months')
  if(!container) return
  container.innerHTML = ''
}

function showSpinner(){
  const s = document.getElementById('spinner')
  if(s) s.style.display = 'flex'
}
function hideSpinner(){
  const s = document.getElementById('spinner')
  if(s) s.style.display = 'none'
}

// View toggle (cards <-> grid)
let viewMode = 'cards'
function setupViewToggle(){
  const btn = document.getElementById('view-toggle')
  const container = document.getElementById('months')
  if(!btn || !container) return
  btn.addEventListener('click', ()=>{
    if(viewMode==='cards'){
      viewMode='grid'
      btn.textContent = 'Карти изглед'
      btn.setAttribute('aria-pressed','true')
      document.querySelector('.months-grid').classList.add('grid-view')
    } else {
      viewMode='cards'
      btn.textContent = 'Грид изглед'
      btn.setAttribute('aria-pressed','false')
      document.querySelector('.months-grid').classList.remove('grid-view')
    }
    renderMonths()
  })
}

// Parallax background movement
function setupParallax(){
  const p = document.querySelector('.parallax-bg')
  if(!p) return
  window.addEventListener('scroll', ()=>{
    const y = window.scrollY
    p.style.transform = `translateY(${y*0.15}px)`
  }, {passive:true})
}

function renderHero(){
  const heroList = document.getElementById('hero-list')
  const carousel = document.getElementById('hero-carousel')
  if(!heroList || !carousel) return
  const politics = events.filter(e=> e.category==='Politics').sort((a,b)=> b.year - a.year)
  carousel.innerHTML = ''
  heroList.querySelectorAll('.hero-more')?.forEach(n=>n.remove())
  if(politics.length===0){
    carousel.innerHTML = '<div class="hero-card">Няма политически събития.</div>'
    return
  }

  // build slides
  politics.forEach((ev, idx)=>{
    const slide = document.createElement('div')
    slide.className = 'hero-slide'
    slide.innerHTML = `<div class="hero-card"><div class="hero-year">${ev.year}</div><div class="hero-desc">${ev.description}</div></div>`
    carousel.appendChild(slide)
  })

  // controls and auto-rotate
  setupHeroCarousel()

  // Hero buttons (open calendar / politics filter)
  const btnOpen = document.getElementById('btn-open-calendar')
  const btnPol = document.getElementById('btn-politics')
  if(btnOpen){
    btnOpen.onclick = ()=>{ currentFilter='All'; document.querySelectorAll('.filter-btn').forEach(b=>b.classList.remove('active')); const allBtn=document.querySelector('.filter-btn[data-filter="All"]'); if(allBtn) allBtn.classList.add('active'); renderMonths(); document.getElementById('months').scrollIntoView({behavior:'smooth', block:'start'}) }
  }
  if(btnPol){
    btnPol.onclick = ()=>{ currentFilter='Politics'; document.querySelectorAll('.filter-btn').forEach(b=>b.classList.remove('active')); const polBtn=document.querySelector('.filter-btn[data-filter="Politics"]'); if(polBtn) polBtn.classList.add('active'); renderMonths(); document.getElementById('months').scrollIntoView({behavior:'smooth', block:'start'}) }
  }
}

let heroInterval = null
function setupHeroCarousel(){
  const carousel = document.getElementById('hero-carousel')
  const slides = Array.from(carousel.children)
  if(slides.length===0) return
  let index = 0
  slides.forEach((s,i)=> s.style.transform = `translateX(${i*100}%)`)

  function show(i){
    slides.forEach((s,idx)=> s.style.transform = `translateX(${(idx-i)*100}%)`)
    slides[i].classList.add('slide-in')
    setTimeout(()=>slides[i].classList.remove('slide-in'),420)
    updateDots(i)
  }
  show(index)

  const prev = document.getElementById('hero-prev')
  const next = document.getElementById('hero-next')
  function nextSlide(){ index = (index+1)%slides.length; show(index) }
  function prevSlide(){ index = (index-1+slides.length)%slides.length; show(index) }

  // autoplay
  clearInterval(heroInterval)
  heroInterval = setInterval(nextSlide, 4500)

  // pause on hover
  carousel.addEventListener('mouseenter', ()=> clearInterval(heroInterval))
  carousel.addEventListener('mouseleave', ()=> { clearInterval(heroInterval); heroInterval = setInterval(nextSlide,4500) })

  if(next) next.onclick = ()=>{ clearInterval(heroInterval); nextSlide(); heroInterval = setInterval(nextSlide,4500) }
  if(prev) prev.onclick = ()=>{ clearInterval(heroInterval); prevSlide(); heroInterval = setInterval(nextSlide,4500) }

  // dots
  const dotsContainer = document.getElementById('hero-dots')
  if(dotsContainer){
    dotsContainer.innerHTML = ''
    slides.forEach((_,i)=>{
      const d = document.createElement('button')
      d.className = 'hero-dot'
      d.type = 'button'
      d.addEventListener('click', ()=>{ clearInterval(heroInterval); index = i; show(index); heroInterval = setInterval(nextSlide,4500) })
      dotsContainer.appendChild(d)
    })
    updateDots(index)
  }

  function updateDots(active){
    const dots = document.querySelectorAll('.hero-dot')
    dots.forEach((d,idx)=> d.classList.toggle('active', idx===active))
  }

  // swipe / drag support (pointer events)
  let pointerDown = false, startX = 0, moved = false
  carousel.addEventListener('pointerdown', (e)=>{
    pointerDown = true; startX = e.clientX; moved = false; carousel.setPointerCapture(e.pointerId)
    clearInterval(heroInterval)
  })
  carousel.addEventListener('pointermove', (e)=>{
    if(!pointerDown) return
    const dx = e.clientX - startX
    if(Math.abs(dx) > 60 && !moved){
      moved = true
      if(dx > 0) prevSlide(); else nextSlide()
    }
  })
  carousel.addEventListener('pointerup', (e)=>{ pointerDown=false; try{ carousel.releasePointerCapture(e.pointerId) }catch{}; clearInterval(heroInterval); heroInterval = setInterval(nextSlide,4500) })
  carousel.addEventListener('pointercancel', ()=>{ pointerDown=false; clearInterval(heroInterval); heroInterval = setInterval(nextSlide,4500) })
}

function groupByMonth(){
  const months = {}
  Object.keys(monthNamesBG).forEach(k=>{months[k]=[]})
  events.forEach(ev=>{
    if(months[ev.month]) months[ev.month].push(ev)
  })
  return months
}

function renderMonths(){
  const container = document.getElementById('months')
  container.innerHTML = ''
  const months = groupByMonth()
  Object.entries(months).forEach(([m, list])=>{
    const card = document.createElement('article')
    card.className = 'card'
    card.id = 'month-'+m

    const title = document.createElement('div')
    title.className = 'month-name'
    title.innerHTML = `<span>${monthNamesBG[m]}</span><span class="count">${list.length}</span>`

    const eventsWrap = document.createElement('div')
    eventsWrap.className = 'events'

    // sort by year (ascending) then by description
    list.sort((a,b)=> a.year - b.year || a.description.localeCompare(b.description))
    const filtered = list.filter(ev=> (currentFilter==='All' || ev.category===currentFilter) && (currentSearch.trim()==='' || (ev.description+" "+ev.year).toLowerCase().includes(currentSearch.toLowerCase())))

    if(filtered.length===0){
      eventsWrap.innerHTML = '<div class="event"><div class="desc">Няма събития за избраната категория.</div></div>'
    } else {
      filtered.forEach(ev=>{
        const evEl = document.createElement('div')
        evEl.className = 'event '+catClass(ev.category)
        let badgeClass = 'badge culture'
        if(ev.category === 'Politics') badgeClass = 'badge politics'
        else if(ev.category === 'Church') badgeClass = 'badge church'
        else if(ev.category === 'Culture') badgeClass = 'badge culture'
        const badgeText = translateCategory(ev.category)
          evEl.innerHTML = `<div class="event-meta"><div class="year">${ev.year}</div><div class="badge ${badgeClass.split(' ')[1]}">${badgeText}</div></div><div class="desc">${ev.description}</div>`
          evEl.tabIndex = 0
          evEl.addEventListener('click', ()=> showEventModal(ev))
          evEl.addEventListener('keydown', (e)=>{ if(e.key==='Enter' || e.key===' ') showEventModal(ev) })
          eventsWrap.appendChild(evEl)
      })
    }

    card.appendChild(title)
    card.appendChild(eventsWrap)
    container.appendChild(card)
  })
  // setup reveal observer for cards
  setupReveal()
}

function showEventModal(ev){
  if(!ev) return
  if(document.getElementById('event-modal')) return
  const modal = document.createElement('div')
  modal.id = 'event-modal'
  modal.className = 'modal'
  const sourcesHTML = (ev.sources && ev.sources.length) ? `<ul class="sources">` + ev.sources.map(s=>`<li><a href="${s.href}" target="_blank" rel="noopener">${s.label||s.href}</a></li>`).join('') + `</ul>` : `<p class="muted">Няма посочени източници.</p>`
  modal.innerHTML = `
    <div class="modal-content">
      <button type="button" class="modal-close" aria-label="Затвори">✕</button>
      <h3>${monthNamesBG[ev.month]} ${ev.year} — ${translateCategory(ev.category)}</h3>
      <p>${ev.description}</p>
      <h4>Източници</h4>
      ${sourcesHTML}
    </div>`
  document.body.appendChild(modal)
  const close = modal.querySelector('.modal-close')
  close.addEventListener('click', ()=> modal.remove())
  modal.addEventListener('click', (e)=>{ if(e.target===modal) modal.remove() })
  document.addEventListener('keydown', function escHandler(e){ if(e.key==='Escape'){ modal.remove(); document.removeEventListener('keydown', escHandler) } })
}

function setupFilters(){
  document.querySelectorAll('.filter-btn').forEach(btn=>{
    // ensure button semantics
    if(!btn.hasAttribute('type')) btn.type = 'button'
    if(!btn.hasAttribute('aria-label')) btn.setAttribute('aria-label', `Филтър - ${btn.dataset.filter}`)
    btn.addEventListener('click', ()=>{
      // micro interaction: pressed state
      btn.classList.add('pressed')
      setTimeout(()=> btn.classList.remove('pressed'), 140)
      document.querySelectorAll('.filter-btn').forEach(b=>b.classList.remove('active'))
      btn.classList.add('active')
      currentFilter = btn.dataset.filter
      renderMonths()
    })
  })
}

function setupSearch(){
  const input = document.getElementById('search')
  const clear = document.getElementById('search-clear')
  if(!input) return
  input.addEventListener('input', ()=>{
    currentSearch = input.value
    renderMonths()
  })
  clear.addEventListener('click', ()=>{
    currentSearch = ''
    input.value = ''
    renderMonths()
    input.focus()
  })
}

function setupMonthNav(){
  const nav = document.getElementById('month-nav')
  if(!nav) return
  nav.innerHTML = ''
  Object.keys(monthNamesBG).forEach(m=>{
    const b = document.createElement('button')
    b.className = 'month-btn'
    b.type = 'button'
    b.dataset.month = m
    b.textContent = monthNamesBG[m].slice(0,3)
    b.setAttribute('aria-label', `Премини към ${monthNamesBG[m]}`)
    b.addEventListener('click', ()=>{
      const target = document.getElementById('month-'+m)
      if(target){
        target.scrollIntoView({behavior:'smooth', block:'start'})
        updateActiveMonthBtn(m)
      }
    })
    nav.appendChild(b)
  })
  // setup observer to mark active month while scrolling
  setupMonthObserver()
}

function updateActiveMonthBtn(month){
  document.querySelectorAll('.month-btn').forEach(b=> b.classList.remove('active'))
  const activeBtn = document.querySelector(`.month-btn[data-month="${month}"]`)
  if(activeBtn) activeBtn.classList.add('active')
}

function setupMonthObserver(){
  const observer = new IntersectionObserver((entries)=>{
    entries.forEach(en=>{
      if(en.isIntersecting && en.target.id.startsWith('month-')){
        const monthKey = en.target.id.replace('month-','')
        updateActiveMonthBtn(monthKey)
      }
    })
  },{ threshold:0.3, rootMargin:'0px 0px -50% 0px' })
  
  document.querySelectorAll('[id^="month-"]').forEach(card=> observer.observe(card))
}

// Init
setupFilters()
loadData()
setupSearch()
setupMenu()
setupViewToggle()
setupParallax()

function setupMenu(){
  const home = document.getElementById('menu-home')
  const cal = document.getElementById('menu-calendar')
  const about = document.getElementById('menu-about')
  if(home) home.addEventListener('click', ()=>{
    const top = document.querySelector('.site-header')
    if(top) top.scrollIntoView({behavior:'smooth', block:'start'})
  })
  if(cal) cal.addEventListener('click', ()=>{
    const months = document.getElementById('months')
    if(months) months.scrollIntoView({behavior:'smooth', block:'start'})
  })
  if(about) about.addEventListener('click', ()=>{
    showAbout()
  })
}

function showAbout(){
  if(document.getElementById('about-modal')) return
  const modal = document.createElement('div')
  modal.id = 'about-modal'
  modal.className = 'modal'
  modal.innerHTML = `
    <div class="modal-content">
      <button type="button" class="modal-close" aria-label="Затвори">✕</button>
      <h3>За проекта</h3>
      <p>Интерактивен исторически календар на възрожденски Ловеч. Филтрирайте по категории и търсете събития.</p>
      <p>Данните са демонстрационни и са базирани на исторически източници.</p>
    </div>`
  document.body.appendChild(modal)
  modal.querySelector('.modal-close').addEventListener('click', ()=>modal.remove())
  modal.addEventListener('click', (e)=>{ if(e.target===modal) modal.remove() })
}

function setupReveal(){
  const observer = new IntersectionObserver((entries)=>{
    entries.forEach(en=>{
      if(en.isIntersecting){
        en.target.classList.add('reveal')
        observer.unobserve(en.target)
      }
    })
  },{threshold:0.08})
  document.querySelectorAll('.card').forEach(c=>observer.observe(c))
}
