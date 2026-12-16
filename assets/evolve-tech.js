// Both drawings use the same cross sections as the ribbon on the home page.
(() => {
  const services = document.querySelector('.services-page main .interior-hero-wrap')
  const stack = document.querySelector('.sd-engineering #stack .section-head')
  const host = services || stack
  const ns = 'http://www.w3.org/2000/svg'
  function svg(tag, attrs, parent) {
    const element = document.createElementNS(ns, tag)
    for (const [name,value] of Object.entries(attrs)) element.setAttribute(name,value)
    parent.appendChild(element)
    return element
  }
  if (host) {
    const art = svg('svg', { class:'tech-figure', viewBox:'0 0 600 470', 'aria-hidden':true }, host)
    const defs = svg('defs',{},art)
    const shine = svg('linearGradient',{ id:'tech-shine', x1:0,y1:0,x2:1,y2:1 },defs)
    for (const [offset,color] of [[0,'--muted'],[.26,'--accent'],[.58,'--rule'],[.81,'--accent'],[1,'--ink']]) {
      svg('stop',{ offset, 'stop-color':'var('+color+')' },shine)
    }
    if (services) {
      // Slowly changing sections trace a single continuous torus.
      const spool = svg('g',{ class:'tech-spool',transform:'translate(300 235)' },art)
      for(let i=0; i<128; i++) {
        const angle=i*Math.PI/64
        const x=166*Math.cos(angle)
        const y=119*Math.sin(angle)
        const width=63+26*Math.cos(3*angle)
        const height=101+36*Math.sin(3*angle)
        const rotate=angle*180/Math.PI-23+33*Math.sin(angle*2)
        svg('ellipse',{ cx:0,cy:0,rx:width, ry:height,transform:'translate('+x+' '+y+') rotate('+rotate+')',
          fill:'none',stroke:'url(#tech-shine)','stroke-width':1.25 },spool)
      }
    } else {
      // One sheet per layer, in the same order as the list below.
      const layers = document.querySelectorAll('.stack-layer')
      const sheets = []
      for(let i=layers.length-1;i>=0;i--) {
        const y = 118+i*47
        const sheet=svg('g',{class:'tech-sheet',transform:'translate(300 '+y+')'},art)
        const outline='M-225 -8 L-19 -100 Q0 -109 19 -100 L225 -8 Q244 0 225 8 L19 100 Q0 109 -19 100 L-225 8 Q-244 0 -225 -8Z'
        svg('path',{d:outline,transform:'translate(0 6)',fill:'var(--base)',stroke:'url(#tech-shine)'},sheet)
        svg('path',{d:outline,fill:'var(--panel)',stroke:'url(#tech-shine)','stroke-width':2},sheet)
        if (i===0) {
          for(let j=-7;j<=7;j++) {
            const a=14*j
            for(const k of [-1,1]) svg('path',{d:'M'+(a-105)+' '+(k*(a+105)*.445)+' l210 '+(-k*93.45),stroke:'var(--rule)'},sheet)
          }
        }
        svg('path',{d:'M40 83l44 -19','stroke-width':4,stroke:'var(--accent)'},sheet)
        sheets[i]=sheet
      }
      layers.forEach((layer,i)=>{
        layer.addEventListener('pointerenter',()=>sheets[i].classList.add('highlight'))
        layer.addEventListener('pointerleave',()=>sheets[i].classList.remove('highlight'))
      })
    }
    host.classList.add('tech-illustrated')
  }
  const questions=document.querySelectorAll('.services-page main .faq-question')
  for (const button of questions) {
    const answer=document.getElementById(button.getAttribute('aria-controls'))
    answer.hidden=true
    button.addEventListener('click',()=>{
      answer.hidden=!answer.hidden
      button.setAttribute('aria-expanded',String(!answer.hidden))
    })
  }
})()
