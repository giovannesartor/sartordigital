(() => {
  const $ = selector=>document.querySelector(selector)
  const {projects,labels}=JSON.parse($('#explorer-data').textContent)
  const lang=document.documentElement.lang.slice(0,2)
  const original=projects.map((p,i)=>i)
  const own=new Set(['Vexium OS','Vimezzo Studio','UseAvalIA','AgentCore','Trilha Livre','RuntimeVault'])
  const picker=[...document.querySelectorAll('[data-pick]')]
  const filters=[...document.querySelectorAll('[data-category]')]
  const gallery=$('#cases'), stage=$('#stage'), dialog=$('#enlarge')
  const index=$('.index details')
  const motion=()=>!document.documentElement.classList.contains('motion-paused')
  let choices=original, current=0, transition
  function show(id,direction=0){
    const p=projects[id]
    if(!p)return
    current=id
    const position=choices.indexOf(id)
    $('.count').textContent=String(position+1).padStart(2,'0')+' / '+String(choices.length).padStart(2,'0')
    $('#prev').disabled=$('#next').disabled=choices.length===1
    picker.forEach(button=>{
      if(button.tagName==='BUTTON')button.setAttribute('aria-pressed',String(+button.dataset.pick===id))
      else button.setAttribute('aria-current',String(+button.dataset.pick===id))
    })
    transition?.cancel()
    const img=$('.project-image')
    img.src=p.image
    img.alt=p.name
    $('.story h3').textContent=p.name
    $('.story small').textContent=p.tag
    $('.story p').textContent=p.description
    $('.story a').href=p.caseUrl || p.url
    $('.story a span').textContent=p.detailLabel || labels.open
    if(direction && motion()){
      transition=stage.animate([{opacity:.4,transform:'translateX('+direction*15+'px)'},{opacity:1,transform:'none'}],
        {duration:260,easing:'cubic-bezier(.2,.75,.26,1)'})
    }
  }
  function selectFilter(cat){
    choices=original.filter(id=>cat==='all'||(cat==='products'?own.has(projects[id].name):projects[id].category===cat))
    filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===cat)))
    $('.grid').querySelectorAll('a').forEach(a=>a.hidden=!choices.includes(+a.dataset.pick))
    show(choices.includes(current)?current:choices[0])
  }
  filters.forEach(b=>b.onclick=()=>selectFilter(b.dataset.category))
  picker.forEach(button=>button.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
    e.preventDefault()
    const id=+button.dataset.pick
    if(button.closest('.strip'))selectFilter('all')
    show(id,Math.sign(id-current))
    index.open=false
    gallery.focus({preventScroll:true})
    gallery.scrollIntoView({behavior:'instant'})
  }))
  function step(dir){
    show(choices[(choices.indexOf(current)+dir+choices.length)%choices.length],dir)
  }
  $('#prev').onclick=()=>step(-1)
  $('#next').onclick=()=>step(1)
  gallery.addEventListener('keydown',e=>{
    if(dialog.open)return
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
  })
  let touch
  stage.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true})
  stage.addEventListener('touchend',e=>{
    if(!touch)return
    const dx=touch.clientX-e.changedTouches[0].clientX
    if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(touch.clientY-e.changedTouches[0].clientY)*1.5)step(Math.sign(dx))
    touch=null
  },{passive:true})
  $('.screen').onclick=()=>{
    const p=projects[current]
    $('#enlarge span').textContent=p.name
    $('#enlarge img').alt=p.name
    $('#enlarge img').src=p.image
    dialog.showModal()
  }
  $('#enlarge button').onclick=()=>dialog.close()
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
  document.addEventListener('sd:display',()=>{if(!motion())transition?.cancel()})
  function legacy(){
    const anchor=location.hash
    const architecture={pt:'/arquitetura',en:'/en/architecture',es:'/es/arquitectura'}[lang]
    if(anchor==='#arquitetura'||anchor==='#seguranca')location.replace(architecture+(anchor==='#seguranca'?anchor:''))
    if(anchor==='#stack')location.replace((lang==='pt'?'':'/'+lang)+'/stack')
    if(anchor==='#produtos'){
      index.open=true
      selectFilter('products')
    }
    if(anchor==='#cases' && index.open)index.open=false
    if(anchor==='#comparativo')$('#comparativo details').open=true
  }
  const initial=Number(new URL(location.href).searchParams.get('project'))
  show(original.includes(initial)?initial:0)
  legacy()
  window.addEventListener('hashchange',legacy)
  const task=$('[data-task]')
  const switches=[...document.querySelectorAll('.sd-switch button')]
  switches.forEach((button,i)=>button.onclick=()=>{
    switches.forEach(b=>b.setAttribute('aria-pressed',String(button===b)))
    task.textContent=i?task.dataset.after:task.dataset.before
    $('[data-balance]').textContent=i?'1 h 30 min':'2 h'
    $('.sd-meter i').style.width=i?'75%':'100%'
  })
  const brief=$('#briefForm')
  brief.onsubmit=e=>{
    e.preventDefault()
    const values=new FormData(brief)
    const intro={pt:'Olá, Giovanne! Quero um diagnóstico inicial. Meu nome é ',en:'Hi Giovanne! I’d like an initial assessment. My name is ',es:'¡Hola, Giovanne! Quisiera un diagnóstico inicial. Me llamo '}[lang]
    const company=values.get('empresa').trim()
    const message=intro+values.get('nome').trim()+(company?' ('+company+')':'')+'.\n'+values.get('tipo')+'\n'+values.get('projeto').trim()
    window.open(brief.action+'?text='+encodeURIComponent(message),'_blank','noopener,noreferrer')
  }
  brief.querySelector('button').disabled=false
})()

// Keep the direct navigation controls independent of the scroll exhibition.
;(() => {
  const root = document.documentElement
  function loadTunnel(){
    if (root.classList.contains('motion-paused')) return
    document.removeEventListener('sd:display',loadTunnel)
    // Reserve the scroll distance before the browser resolves incoming #cases and #care links.
    const hero = document.querySelector('#home')
    hero.classList.add('immersive-enabled')
    import('/assets/immersive.js?v=3d3').catch(()=>{
      const before=hero.getBoundingClientRect().bottom
      hero.classList.remove('immersive-enabled')
      if(before<=100)scrollBy({top:hero.getBoundingClientRect().bottom-before,behavior:'instant'})
    })
  }
  document.addEventListener('sd:display',loadTunnel)
  loadTunnel()
  // WebKit can cancel native fragment scrolling when the sticky scene is sized.
  // Only align fresh links. Reload and back/forward keep their saved scroll positions.
  if (location.hash && performance.getEntriesByType('navigation')[0]?.type === 'navigate') {
    document.querySelector('main section:target, #contato:target')?.scrollIntoView({behavior:'instant'})
  }
  document.querySelectorAll('a[href="#cases"]').forEach(link=>link.addEventListener('click',e=>{
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    const gallery = document.querySelector('#cases')
    if(location.hash !== '#cases')history.pushState(null,'','#cases')
    gallery.scrollIntoView({behavior:'instant'})
    gallery.focus({preventScroll:true})
  }))
})()
