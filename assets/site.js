const toggle = document.querySelector('#toggle')
const menus = [...document.querySelectorAll('#primary details')]
function closeExcept(current) {
  menus.forEach((menu) => {
    if (menu !== current) menu.open = false
  })
}
menus.forEach((menu) =>
  menu.addEventListener('toggle', () => {
    if (menu.open) closeExcept(menu)
  }),
)
document.addEventListener('click', (e) => {
  if (!e.target.closest('#primary details')) closeExcept()
  if (!e.target.closest('.mast') || e.target.closest('a')) toggle.checked = false
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const open = menus.find((menu) => menu.open)
    if (open) {
      closeExcept()
      open.querySelector('summary').focus()
    } else if (toggle.checked) {
      toggle.checked = false
      toggle.focus()
    }
  }
})
document.addEventListener('focusin', (e) => {
  if (!e.target.closest('.mast')) {
    closeExcept()
    toggle.checked = false
  } else closeExcept(e.target.closest('details'))
})
const filter = document.querySelector('#category')
if (filter) {
  filter.closest('label').hidden = false
  filter.onchange = () =>
    document
      .querySelectorAll('.post')
      .forEach((el) => (el.hidden = !!filter.value && el.dataset.category !== filter.value))
}
const config = document.querySelector('script[data-ga]')
if (config && location.origin === config.dataset.origin) {
  const id = config.dataset.ga
  window.dataLayer = window.dataLayer || []
  function gtag() {
    window.dataLayer.push(arguments)
  }
  gtag('js', new Date())
  gtag('config', id, { page_location: location.origin + location.pathname })
  const script = document.createElement('script')
  script.async = true
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id
  document.head.append(script)
  window.measure = (event) => gtag('event', event, { transport_type: 'beacon' })
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a')
    if (!a) return
    if (a.protocol === 'tel:') window.measure('phone_click')
    if (a.protocol === 'mailto:') window.measure('email_click')
    if (a.pathname.endsWith('.pdf')) window.measure('capability_download')
  })
}
