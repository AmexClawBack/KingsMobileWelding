import {co,nav,by,core,projects,industries,services,blog,locations,groups,documentURL,tel,mail,hq,featured} from '../content.mjs'
import {label,link,photo,more,button,esc,list,cards,logos,contacts,strip,map,quote} from '../components/shared.mjs'
import {form} from '../components/form.mjs'
const heading=t=>`<h2>${esc(t)}</h2>`
const section=(title,text)=>`<section>${heading(title)}<p>${esc(text)}</p></section>`
const container=content=>`<div class="wrap space">${content}</div>`
const preferred={Bridge:'bridge-welding-remediation',Steel:'structural-steel-welding',Commercial:'commercial-welding',Foundations:'deep-foundation-welding-support',Industrial:'industrial-welding',Marine:'marine-construction-welding',Power:'transmission-pole-tower-welding',Water:'hydraulic-steel-structures',Rail:'railcar-securement-welding'}
const relatedByName=[
 [/solar|coupon|roof-steel/,['steel-coupon-removal','roof-steel-modifications','steel-joist-repair-reinforcement-welding','structural-steel-welding'],['Solar-Utility','mechanical-hvac']],
 [/joist|rtu-|hvac|roofing/,['steel-joist-repair-reinforcement-welding','roof-steel-modifications'],['mechanical-hvac','Solar-Utility']],
 [/ladder|bollard|signage|billboard|gate-repair/,['fixed-ladder-installation','bollard-installation','field-fabrication'],['facilities-maintenance','Signage-Structural-Systems']],
 [/locks|hydro|flood|hydraulic/,['hydraulic-steel-structures','cofferdam-welding','sheet-pile-welding'],['locks-dams','hydroelectric','flood-control']],
 [/trestle|railroad|pile|casing|driving|foundation/,['field-pile-splice-welding','h-pile-splice-welding','pipe-pile-splice-welding','casing-pipe-welding-support'],['deep-foundation-contractors','pile-driving-contractors']],
 [/bridge|highway|\bdot\b/,['bridge-welding-remediation','bridge-expansion-joint-welding'],['DOT-Infrastructure','railroad-bridge-contractors']],
 [/energy|transmission|substation|weathering/,['steel-transmission-pole-repair','weathering-steel-welding','substation-structural-welding'],['electric-transmission','substations']]
]
function related(p,collection){
 const group=relatedByName.find(([rx])=>rx.test(p.slug.toLowerCase()))
 const direct=collection===services?p.services:p.industries
 const ids=direct||group?.[collection===industries?2:1]||[]
 let entries=![services,industries].includes(collection)?[]:ids.map(s=>by(collection,s))
 if(collection===services)entries.push(by(services,preferred[p.topic]))
 const matches=collection.filter(v=>v.topic===p.topic)
 if(collection===projects)entries=projects.filter(q=>q[p.type]?.includes?.(p.slug)||q.services.some(s=>ids.includes(s))||(p.topic==='Marine'&&q===featured))
 if(collection===blog&&p.slug.toLowerCase().includes('solar'))entries=blog.filter(v=>v.category==='Renewable Energy')
 return [...new Set([...entries,...matches])].filter(q=>q!==p).slice(0,collection===projects?2:3)
}
const qualification=p=>p.topic==='Bridge'?'We can provide AWS D1.5 records and NCDOT bridge welder documentation for review. Our VDOT status is Prequalified Subcontractor Only.':p.topic==='Foundations'?'We review the specified welding code for each pile, casing and connection. Send the required welder records and inspection checklist with the foundation drawings.':p.topic==='Water'?'Hydraulic steel packages have project-specific requirements. Include procedure, welder and inspection requirements with the bid documents for a scope review.':'We can supply AWS D1.1 structural welding records for applicable steel work. Send the owner’s specifications so we can match welder and procedure records to the assignment.'
function resources(p){
 const job=related(p,projects),articles=related(p,blog)
 return `<aside class="resources">${label('Related work')}${[[services,'Capabilities'],[industries,'Industries']].map(([arr,title])=>heading(title)+list(related(p,arr))).join('')}${job.length?heading('Projects')+list(job):''}${articles.length?heading('Further Reading')+list(articles):''}</aside>`
}
function blocks(items){
 let result='',open=false
 for(const [tag,t] of items){
 if(open&&tag!=='li')result+='</ul>'
 if(tag==='li'&&!open)result+='<ul>'
 open=tag==='li'
 result+=tag==='h'?heading(t):`<${tag}>${esc(t)}</${tag}>`
 }
 return result+(open?'</ul>':'')
}
export function article(p){
 return `<article class="copy article">${p.date?' <time datetime="'+esc(p.date)+'">'+new Date(p.date+'T12:00:00Z').toLocaleDateString('en-US',{dateStyle:'long',timeZone:'UTC'})+'</time>':''}${blocks(p.blocks)}${p.topic==='Bridge'?section('North Carolina bridge work','NCDOT bridge-certified welders are available. Include the applicable North Carolina provisions and required records with your request.'):''}${more('Review Qualifications','/qualifications/')}</article>`
}
export function project(p){
 return `<article class="copy"><div class="facts"><b>${esc(p.status)}</b><span>${esc(p.setting)}</span></div>${section('Site Conditions',p.challenge)}${section('Work Performed',p.work)}${p.detail?photo(p.detail,'Field detail from '+p.title):''}${section('Planning Similar Work',qualification(p))}${more('Discuss a Similar Project','/contact/')}</article>`
}
export function service(p){
 return `<article class="copy">${section('What to Include in Your RFQ',p.planning)}
 ${section('Qualifications & Inspection',qualification(p))}${more('Qualifications & Documentation','/qualifications/')}
 ${section('Crew Mobilization',co.availability+' Include your site location, work windows and any access or onboarding deadlines so we can plan the crew and equipment.') }${quote()}</article>`
}
function industry(p){
 return `<article class="copy">${section('Questions for Preconstruction',p.planning)}
 ${section('Scope Review',qualification(p))}${more('Contractor Prequalification','/procurement/')}
 ${section('Scheduling a Crew',co.availability+' Share the sequence of work and any dates when steel, access equipment or inspection staff will be available.') }${quote()}</article>`
}
function location(p){
 return `<article class="copy">${section('Planning Site Access',p.planning)}${section('Before Mobilization',qualification(p))}${more('View all Service Areas','/areas/')}${section('Bids & Scheduling','Send the site location, drawings or photos and the date you need a response. Our crews travel from '+hq+' for work of any size or duration.')}${contacts()}</article>`
}
export const detail=p=>container(`<div class="columns">${({blog:article,locations:location,industries:industry,projects:project,services:service})[p.type](p)}${resources(p)}</div>`)
const directory=(items)=>items.map(([name,arr])=>`<section class="directory">${heading(name)}${list(arr)}</section>`).join('')
const unique=arr=>[...new Set(arr)]
function capabilities(){
 return container(cards(core.slice(0,3))+directory([['Core Services',core.slice(3)],...unique(services.map(p=>p.topic)).sort().map(t=>[t,services.filter(p=>!core.includes(p)&&p.topic===t)])].filter(([,items])=>items.length)))
}
function markets(){
 return container(groups.map(([name,items])=>`<section class="directory">${heading(name)}${cards(items.slice(0,3))}${list(items.slice(3))}</section>`).join(''))
}
function portfolio(){
 return container(`<div id="featured">${cards([featured,...projects.filter(p=>p!==featured)])}</div><section class="directory">${heading('Additional Field Work')}<p>Completed scopes also include Fort Eustis miscellaneous metals and stud welding, fixed roof ladders, billboard and university sign steel, transfer station chute repairs, galvanized solar pile splices and storefront reinforcement.</p></section>`)
}
function insights(){
 return container(`<label class="filter" hidden>Filter by topic<select id="category"><option value="">All topics</option>${unique(blog.map(p=>p.category)).sort().map(c=>`<option>${esc(c)}</option>`).join('')}</select></label><div class="posts">${blog.map(p=>`<a class="post" href="${p.url}" data-category="${esc(p.category)}">${photo(p.image,'',false,'(max-width:680px) 92vw, 30vw')}<div><small>${esc(p.category)}</small>${heading(p.title)}</div></a>`).join('')}</div>`)
}
function areas(){
 const bridges=locations.filter(p=>p.slug.endsWith('-welding'))
 return container(`<div class="columns"><div class="copy">${section('Traveling Welding Crews','We coordinate travel, rig access and staffing for a single repair, a short outage or a multi-phase build. Send site addresses, gate requirements, crew hours and the current schedule.')}${section('Hampton Roads & the Mid-Atlantic','Our home region includes the Peninsula, South Hampton Roads and nearby North Carolina. We also serve Virginia’s Eastern Shore, the Northern Neck, central Virginia, Maryland, Washington, DC and the Carolinas.')}${more('Request Prequalification Records','/procurement/')}</div><img class="coverage" src="/assets/img/coverage.svg" alt="Nationwide service area including Alaska and Hawaii" width="740" height="467"></div>${directory([['Local & Regional Service',locations.filter(p=>!bridges.includes(p))],['Regional Bridge Work',bridges]])}`)
}
const standard=(items,cta=more('Request a Quote','/contact/'))=>container(`<div class="columns"><article class="copy">${items.map(pair=>section(...pair)).join('')}${cta}</article><aside class="resources">${label('Contact Kings')}${contacts()}<p>${esc(co.availability)}</p>${more('Contractor Resources','/procurement/')}</aside></div>`)
function qualifications(){
 return strip()+standard([['AWS D1.1 Structural Steel','We provide structural welding qualifications for field connections, reinforcing steel members and repairs. Send the required process, position and project specifications so we can match records to the assigned work.'],['AWS D1.5 & NCDOT','Bridge packages can require both code-specific welding records and agency documentation. We have NCDOT bridge-certified welders available. Submit the owner’s requirements with your request.'],['Virginia & Federal Procurement','VDOT Prequalified Subcontractor Only. Virginia SWaM Certified. SAM.gov registration and Virginia eVA information are available for contractor review.'],['Project-Specific Review','We review hydraulic steel and other specialized scopes against the contract. Structural qualifications alone do not establish pressure vessel, pipeline, nuclear, underwater or process piping qualifications.']],list([{title:'Safety & Quality',url:'/safety-compliance/'},{title:'Vendor Onboarding',url:'/procurement/'},{title:'Request Documentation',url:'/contact/?request=documents'}]))
}
function procurement(){
 return container(`<div class="columns"><article class="copy" id="documents">${label('Vendor information')}${heading('Capability Statement')}<p>Download our field welding capabilities, representative projects and contact details for your bid file.</p>${button('Download PDF',documentURL)}
 ${section('Request Documentation','Send the name of your project and the prequalification checklist. We can provide welding qualifications, insurance certificates, safety records and a W-9 through an appropriate exchange with your team.')}
 ${section('Public Contracting','Request Virginia SWaM certification, VDOT Prequalified Subcontractor Only documentation, SAM.gov registration information or Virginia eVA vendor details. Include the due date and instructions for your vendor portal.')}${button('Request Documents','/contact/?request=documents')}</article><aside class="resources">${label('For contractors')}${list([{title:'Welding Qualifications',url:'/qualifications/'},{title:'Safety & Quality',url:'/safety-compliance/'},...guides])}</aside></div>`)
}
export const guides=[
 ['naics-code-guide','NAICS Codes for Welding Contractors','Compare the work being purchased with the official industry descriptions before selecting a code.','Separate erection and site installation from manufacturing fabricated steel or repairing machinery. Start with the main activity, review the examples and exclusions for each candidate code and check the solicitation with the buyer. A broad trade label like welding can describe several different activities.','https://www.census.gov/naics/','Search the Census NAICS Index'],
 ['sam-gov-registration-guide','SAM.gov Registration Guide','Prepare company information for a federal registration or a prime contractor’s onboarding request.','Confirm what the prime requires. Gather your legal business name, entity records and authorized contacts. Use the official site to check for an existing entity before starting a new registration. Assign a person to track validation requests and renewal dates. Share identifiers through the contractor’s approved process.','https://sam.gov/','Open SAM.gov'],
 ['virginia-eva-supplier-registration','Virginia eVA Supplier Registration','Organize the information you need to join Virginia’s procurement system.','Check whether your company already has a vendor record. Gather registration and remittance details, assign a primary administrator and select commodity categories aligned with the work you actually bid. Confirm that notices reach the estimating team and review the contact record after staffing changes.','https://eva.virginia.gov/','Visit Virginia eVA'],
 ['virginia-swam-registration-guide','Virginia SWaM Registration Guide','Prepare a certification file for Virginia public contracting opportunities.','Review the state’s current eligibility and documentation list. Organize formation, ownership and control records, gather the requested supporting material and respond to reviewer questions through the official portal. Keep the current approval and renewal date available to estimators.','https://sbsd.virginia.gov/small-business-certification/','View Virginia SWaM Guidance']
].map(([slug,title,intro,body,source,action])=>({url:'/guides/'+slug+'.html',type:'guides',title,intro,body,source,action,image:'rig'}))
const company=()=>standard([['Built in the Field','Our background is hands-on welding, fabrication and construction. We work with estimators to define the steel package, then coordinate field access, fit-up and inspection with superintendents and other trades.'],['From Virginia to Your Jobsite',co.availability+' We support general contractors, heavy civil teams, fabricators, utilities, facility operators and public-sector primes.']],more('Explore Our Capabilities','/services/'))+logos(true)+logos()
export const inside=p=>{
 if(p.type==='guides')return standard([['Preparing Your Information',p.body],['Before Submitting','Use the official portal for current instructions and private records. Confirm the requested evidence with the buyer before including it in a bid.']],more(p.action,p.source))
 if(p.type!=='page')return detail(p)
 const layouts={
 '/services/':capabilities,'/industries/':markets,'/past-performance/':portfolio,'/areas/':areas,'/blog/':insights,'/qualifications/':qualifications,'/procurement/':procurement,'/about.html':company,
 '/contact/':()=>form(),'/careers/':()=>form(true),
 '/safety-compliance/':()=>standard([['Site Coordination','We review orientation, access, work permits and site-specific hazards with the controlling contractor. Bring the project team into the discussion early for restricted areas, rail windows, waterfront work and occupied buildings.'],['Quality Planning','Identify the applicable procedure, material, inspection stages, testing responsibilities and turnover records before welding. Report drawing conflicts to the designated project contact for direction.'],['Documentation','Request welder records, insurance and safety information for your subcontractor review. Include any project forms or owner requirements.']],more('Request Documentation','/contact/?request=documents')),
 '/terms.html':()=>standard([['Project Information','Examples describe individual assignments. They are general information and cannot replace approved drawings, engineering review or project specifications.'],['Estimates','Submitting a request does not reserve a crew or establish a contract. Confirm scope, price, dates and availability directly with Kings.']]),
 '/privacy.html':()=>standard([['Inquiries','Contact and career forms send the information and files you select to Kings through Formspree so we can review and respond. Contact us about correcting or removing information. Do not include confidential drawings, tax forms or medical information.'],['Site Measurement','Our live site uses Google Analytics to measure page use, phone and email link clicks, statement downloads and confirmed requests. Analytics may use cookies. Form field contents and attachments are excluded from our custom events.']]),
 '/quote-request-received/':()=>standard([],more('View Projects','/past-performance/')),
 '/404.html':()=>container(list([{title:'Homepage',url:'/'},{title:'All Capabilities',url:'/services/'},{title:'Contact Kings',url:'/contact/'}]))
 }
 return layouts[p.url]()
}