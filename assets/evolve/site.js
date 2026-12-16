(() => {
  const html = document.documentElement
  const menu = document.querySelector('#links')
  const burger = document.querySelector('#burger')
  const mode = document.querySelector('#mode')
  const motion = document.querySelector('#motion')
  const language = document.querySelector('#language')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  function save(key,value){
    try {localStorage.setItem(key,value)} catch {}
  }
  function display(){
    const paused = html.classList.contains('motion-paused')
    motion.setAttribute('aria-label',paused ? motion.dataset.play : motion.dataset.pause)
    motion.title = motion.getAttribute('aria-label')
    mode.setAttribute('aria-pressed',String(html.dataset.theme==='dark'))
    document.querySelector('meta[name=theme-color]')?.setAttribute('content',html.dataset.theme==='dark'?'#07130f':'#f3f6ed')
    document.dispatchEvent(new Event('sd:display'))
  }
  mode.onclick = () => {
    html.dataset.theme = html.dataset.theme==='dark'?'light':'dark'
    save('sd-theme',html.dataset.theme)
    display()
  }
  motion.onclick = () => {
    const paused = html.classList.toggle('motion-paused')
    save('sd-motion',paused?'paused':'active')
    display()
  }
  reduced.addEventListener('change',e=>{
    html.classList.toggle('motion-paused',e.matches)
    display()
  })
  display()
  function toggle(open){
    menu.classList.toggle('open',open)
    burger.setAttribute('aria-expanded',String(open))
  }
  burger.onclick=()=>toggle(!menu.classList.contains('open'))
  document.addEventListener('click',e=>{if(!burger.contains(e.target))toggle(false)})
  document.addEventListener('focusin',e=>{if(!e.target.closest('header'))toggle(false)})
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && menu.classList.contains('open')){toggle(false);burger.focus()}
  })
  language.addEventListener('change',()=>{
    const url = new URL(language.value,location.href)
    const sections=[...document.querySelectorAll('main section[id],main article[id],main form[id],#contato,#processo,#produtos')]
    const current=sections.filter(s=>{
      const r=s.getBoundingClientRect()
      return r.top<innerHeight*.35 && r.bottom>innerHeight*.35
    }).pop()
    if(current && scrollY>100)url.hash=current.id
    const form=document.querySelector('#care-form')
    if(form){
      const plan=form.elements.namedItem('plan').value
      if(document.querySelector('.care-choice.selected') && !document.querySelector('.care-extras input:checked')){
        url.searchParams.set('plan',plan)
        url.hash='care-form'
      }
    }
    if(current?.id==='cases'){
      const selected=document.querySelector('.project-choice[aria-current=true]')
      if(selected)url.searchParams.set('project',selected.dataset.pick)
    }
    // No personal data or authorization is transferred to a different language.
    location.assign(url)
  })
})()
