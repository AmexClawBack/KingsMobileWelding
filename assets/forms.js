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
  const attachments = form.elements.attachments
  const files = Array.from(attachments.files)
  if (files.length > 10 || files.some((file) => file.size > 25_000_000) ||
      files.reduce((total, file) => total + file.size, 0) >= 100_000_000) {
    statusLine.textContent =
      'Choose up to 10 attachments, each 25 MB or smaller and less than 100 MB combined.'
    attachments.focus()
    return
  }
  if (files.some((file) => !/\.(pdf|jpe?g|png|webp|docx?)$/i.test(file.name))) {
    statusLine.textContent = 'Choose PDF, JPG, PNG, WebP or Word attachments.'
    attachments.focus()
    return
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
    if (response.status === 413) {
      statusLine.textContent = 'The attachments are too large to send together. Try fewer or smaller files.'
      statusLine.focus()
      return
    }
    if (response.status === 429) {
      statusLine.textContent = 'The form is temporarily busy. Wait a moment and try again.'
      statusLine.focus()
      return
    }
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
  } catch (error) {
    statusLine.textContent = error.name === 'TimeoutError'
      ? 'Delivery could not be confirmed within 30 seconds. Try smaller files or email our team directly.'
      : 'We could not confirm delivery. Check your email address, try without attachments or email our team directly.'
    statusLine.focus()
  } finally {
    submit.disabled = false
  }
}
