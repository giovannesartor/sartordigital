(() => {
  const lang = document.documentElement.lang.slice(0,2)
  const t = (pt,en,es) => ({pt,en,es})[lang]
  const form = document.querySelector('#care-form')
  const el = name => form.elements.namedItem(name)
  const plans = [...document.querySelectorAll('.care-choice')]
  const extras = [...document.querySelectorAll('.care-extras input')]
  const payment = document.querySelector('#payment')
  const mode = document.querySelector('#switch')
  const submit = form.querySelector('[type=submit]')
  const quote = submit.textContent
  const status = form.querySelector('[role=status]')
  const fallback = document.querySelector('#fallback')
  const total = document.querySelector('.care-total strong')
  const inquiry = document.querySelector('#inquiry')
  const selectedExtras = () => extras.filter(e => e.checked)
  const selectedPlan = () => plans.find(p => p.dataset.plan === el('plan').value)
  const base = 'https://api.vexium.pro/care/'
  let pay = false, busy = false, id = null
  function render(){
    const plan = selectedPlan()
    const chosen = selectedExtras()
    const canPay = !!plan && plan.dataset.plan !== 'cto' && !chosen.length
    const amount = Number(plan?.dataset.price || 0) + chosen.reduce((sum,e)=>sum + Number(e.dataset.price),0)
    plans.forEach(p => p.classList.toggle('selected',plan === p))
    const from = plan?.dataset.plan === 'cto' || chosen.some(e=>!['dns','hours'].includes(e.value))
    total.textContent = amount ? 'R$ ' + amount.toLocaleString(lang) + (from?'+':'') : t('Sob consulta','By quote','A consultar')
    pay = canPay && pay
    mode.hidden = !canPay
    mode.textContent = pay ? quote : t('Pagar o primeiro mês','Pay for the first month','Pagar el primer mes')
    payment.disabled = payment.hidden = !pay
    inquiry.hidden = pay
    submit.textContent = pay ? t('Ir para o Asaas','Continue to Asaas','Continuar a Asaas') : quote
    if(!pay) {el('accepted').checked=false;el('document').value=''}
    status.textContent = ''
    fallback.hidden = true
    id = null
  }
  for (const p of plans) p.querySelector('a').addEventListener('click',()=>{
    el('plan').value=p.dataset.plan
    pay=!selectedExtras().length
    render()
  })
  document.querySelector('[data-diagnose]').addEventListener('click',()=>{
    el('plan').value='custom'
    pay=false
    render()
  })
  for (const input of [el('plan'),...extras]) input.addEventListener('change',()=>{pay=false;render()})
  mode.addEventListener('click',()=>{pay=!pay;render();(pay?el('document'):el('message')).focus()})
  form.addEventListener('input',()=>{id=null})
  render()
  form.addEventListener('submit',async event=>{
    event.preventDefault()
    if(busy) return
    const checkout=pay
    const data={name:el('name').value.trim(),email:el('email').value.trim(),website:el('website').value,lang,
      plan:el('plan').value,requestId:id ||= crypto.randomUUID()}
    if(checkout) Object.assign(data,{price:Number(selectedPlan().dataset.price),method:el('method').value,
      document:el('document').value.replace(/[^0-9]/g,''),accepted:el('accepted').checked})
    else Object.assign(data,{message:el('message').value,extras:selectedExtras().map(e=>e.value)})
    const controls=[...form.querySelectorAll('button,input,select,textarea'),...extras]
    busy=true
    controls.forEach(i=>i.disabled=true)
    status.textContent=t('Enviando…','Sending…','Enviando…')
    fallback.hidden=true
    try {
      const r=await fetch(base+(checkout?'checkout':'inquiry'),{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(45000)})
      if(r.status===422) throw new Error('fields')
      if(r.status===409) throw new Error('check')
      if(!r.ok) throw new Error('unavailable')
      const result=await r.json()
      if(checkout && result.status==='ACTIVE'){
        const url=new URL(result.url)
        if(!['https://www.asaas.com','https://asaas.com'].includes(url.origin)) throw new Error('unavailable')
        el('document').value=''
        status.textContent=t('Abrindo sua fatura…','Opening your invoice…','Abriendo tu factura…')
        location.assign(url.href)
        return
      }
      if(checkout?result.status!=='COMPLETED':!result.ok) throw new Error('check')
      form.reset()
      extras.forEach(e=>e.checked=false)
      render()
      status.textContent=checkout?t('Pagamento confirmado. Entraremos em contato.','Payment confirmed. We will be in touch.','Pago confirmado. Nos pondremos en contacto.'):t('Pedido recebido. A Sartor Digital entrará em contato pelo e-mail informado.','Request received. Sartor Digital will contact you by email.','Solicitud recibida. Sartor Digital te contactará por correo.')
    } catch(e) {
      status.textContent=e.message==='fields'?t('Confira os dados preenchidos.','Check your details.','Revisa tus datos.'):checkout?
        t('Confira com a Sartor se já existe uma fatura antes de tentar novamente.','Ask Sartor to check for an existing invoice before retrying.','Consulta con Sartor si ya existe una factura antes de volver a intentarlo.'):
        t('Não conseguimos confirmar o envio. Fale conosco pelo WhatsApp.','We could not confirm your request. Contact us via WhatsApp.','No pudimos confirmar el envío. Contáctanos por WhatsApp.')
      fallback.hidden=false
    } finally {
      busy=false
      controls.forEach(i=>i.disabled=false)
      status.focus()
    }
  })
})()
