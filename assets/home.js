(() => {
  // Preserve links shared before the technical sections moved to their own pages.
  const moveToPage = () => {
    const anchor = location.hash
    if (!['#arquitetura', '#stack', '#seguranca'].includes(anchor)) return
    const lang = document.documentElement.lang.slice(0, 2)
    const architecture = { pt: '/arquitetura', en: '/en/architecture', es: '/es/arquitectura' }[lang]
    const stack = lang === 'pt' ? '/stack' : '/' + lang + '/stack'
    location.replace(anchor === '#stack' ? stack : architecture + (anchor === '#seguranca' ? anchor : ''))
  }
  moveToPage()
  window.addEventListener('hashchange', moveToPage)

  const demo = document.querySelector('.sd-monitor')
  const appear = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      demo.classList.add('is-visible')
      appear.disconnect()
    }
  }, {threshold: .25})
  appear.observe(demo)

  const switches = demo.querySelectorAll('.sd-switch button')
  const task = demo.querySelector('[data-task]')
  switches.forEach((button, index) => button.addEventListener('click', () => {
    switches.forEach(b => b.setAttribute('aria-pressed', String(button === b)))
    task.textContent = index ? task.dataset.after : task.dataset.before
    demo.querySelector('[data-balance]').textContent = index ? '1 h 30 min' : '2 h'
    demo.querySelector('.sd-meter i').style.width = index ? '75%' : '100%'
  }))

  const apps = document.querySelectorAll('.sd-directory details')
  apps.forEach(app => {
    app.querySelector('summary').addEventListener('click', event => {
      if (app.open && matchMedia('(max-width: 850px)').matches) return
      event.preventDefault()
      if (app.open) return
      const top = app.getBoundingClientRect().top
      apps.forEach(other => { other.open = other === app })
      // Leave room for the selected product and its preview on small screens.
      if (matchMedia('(max-width: 850px)').matches) {
        const target = Math.max(90, Math.min(top, innerHeight - app.offsetHeight - 65))
        window.scrollBy({top: app.getBoundingClientRect().top - target, behavior:'instant'})
      }
    })
  })
})()
