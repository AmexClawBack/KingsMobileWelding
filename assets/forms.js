const form = document.querySelector('form')
const statusLine = form.querySelector('[role=status]')
const submit = form.querySelector('button')
const career = form.dataset.type === 'career'
if (!career && new URLSearchParams(location.search).get('request') === 'documents')
  form.elements.message.value = 'Please send prequalification documents for '
form.onsubmit = async (event) => {
  event.preventDefault()
  if (submit.disabled || form.elements._gotcha.value) return
  for (const el of form.querySelectorAll('[required]')) {
    if (!el.value.trim()) {
      el.focus()
      statusLine.textContent =
        'Please enter ' + el.labels[0].textContent.replace(' *', '').toLowerCase() + '.'
      return
    }
  }
  submit.disabled = true
  statusLine.textContent = 'Sending…'
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(30000),
    })
    if (!response.ok) throw Error()
    const result = await response.json()
    if (result.errors?.length || result.ok === false) throw Error()
    form.reset()
    if (career) {
      statusLine.textContent = 'Thank you. Your information has been received.'
      statusLine.focus()
    } else {
      window.measure?.('generate_lead')
      location.assign('/quote-request-received/')
    }
  } catch {
    statusLine.textContent =
      'We could not confirm delivery. Check your email address, try without attachments or email our team directly.'
    statusLine.focus()
  } finally {
    submit.disabled = false
  }
}
