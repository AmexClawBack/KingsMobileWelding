import { co, groups, core, mail } from '../content.mjs'
import { esc, contacts, label, icon, link } from './shared.mjs'
function field(name, title, kind = 'text', required = false, auto = '') {
  const attrs = `id="${name}" name="${name}" ${required ? 'required' : ''} ${auto ? 'autocomplete="' + auto + '"' : ''}`
  const control = Array.isArray(kind)
    ? `<select ${attrs}><option value="">Select if known</option>${kind.map((t) => `<option>${esc(t)}</option>`).join('')}<option>Other</option></select>`
    : kind === 'textarea'
      ? `<textarea ${attrs} rows="5"></textarea>`
      : `<input type="${kind}" ${attrs}>`
  return `<div class="${kind === 'textarea' ? 'full' : ''}"><label for="${name}">${title}${required ? ' *' : ''}</label>${control}</div>`
}
export function form(career = false) {
  const title = career ? 'Introduce Yourself' : 'Project Details'
  return `<div class="wrap form-layout space"><section><h2>${title}</h2><p>Fields marked * are required.</p>
 <form action="${co.form}" method="post" enctype="multipart/form-data" data-type="${career ? 'career' : 'quote'}">
 <input type="hidden" name="_subject" value="${career ? 'Career inquiry' : 'Project or documentation inquiry'}"><input hidden name="_gotcha" tabindex="-1" autocomplete="off">
 ${field('name', 'Name', 'text', true, 'name')}${career ? field('role', 'Trade or role') : field('company', 'Company', 'text', false, 'organization')}
 ${field('email', 'Email', 'email', true, 'email')}${field('phone', 'Phone', 'tel', false, 'tel')}
 ${
   career
     ? ''
     : field('project', 'Project name') +
       field('location', 'Project location') +
       field(
         'industry',
         'Industry',
         groups.flatMap((g) => g[1].map((p) => p.title)),
       ) +
       field(
         'welding',
         'Type of welding',
         core.map((p) => p.title),
       ) +
       field('start', 'Anticipated start', 'date') +
       field('due', 'Bid due', 'date')
 }
 ${field('message', career ? 'Experience and availability' : 'Scope or documentation needed', 'textarea', true)}
 <div class="full"><label for="attachments">${career ? 'Résumé' : 'Drawings, photos or specifications'}</label><input type="file" name="attachments" id="attachments" accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx" multiple aria-describedby="files"><small id="files">PDF, JPG, PNG, WebP or Word. Up to 10 files, 25 MB each. Keep the whole submission under 100 MB, including the message. For large files or upload issues, ${link('email our team', mail)}. Please keep sensitive records out of this form.</small></div>
 <div class="full"><button class="btn" type="submit">${career ? 'Send Résumé' : 'Send Request'} ${icon('up')}</button><p role="status" tabindex="-1"></p></div></form></section>
 <aside>${label('Direct contact')}<h2>Talk to Kings</h2>${contacts()}<p>${career ? 'Include the best way to reach you and the type of work you are looking for.' : 'For a tight bid deadline, call with the site location, due date and a brief description of the work.'}</p><p>${esc(co.availability)}</p>${career ? '' : link('Contractor prequalification', '/procurement/')}</aside></div>`
}
