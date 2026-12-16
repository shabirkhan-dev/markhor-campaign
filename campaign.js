'use strict';
const $ = s => document.querySelector(s)
const all = s => Array.from(document.querySelectorAll(s))
const site = 'https://shabirkhan-dev.github.io/markhor-campaign/'
const money = n => '$' + n.toLocaleString('en-US')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
function select(items, active) {
  items.forEach((item,i) => item.setAttribute('aria-pressed',String(i===active)))
}
function menu(open) {
  $('#navigation').classList.toggle('open',open)
  $('#menu').setAttribute('aria-expanded',String(open))
}
$('#menu').onclick=()=>menu(!$('#navigation').classList.contains('open'))
document.addEventListener('click', e=>{ if(!e.target.closest('#menu')) menu(false) })
document.addEventListener('keydown', e=>{
  if(e.key==='Escape' && $('#navigation').classList.contains('open')) { menu(false); $('#menu').focus() }
})
all('dialog').forEach(d=>{
  d.querySelector('.close').onclick=()=>d.close()
  d.addEventListener('click',e=>{
    if(e.target!==d)return
    const b=d.getBoundingClientRect()
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()
  })
})

// A silent, captioned photo story. Reduced motion starts paused.
const scenes=[
 ['ridge','A crown of spirals','High in Gilgit-Baltistan lives Pakistan’s national animal. Look for the twisting horns that give the markhor its unmistakable silhouette.'],
 ['herd','Life on the cliffs','In the winter of 2024–25, survey teams across five districts counted 1,693 Astore markhor in 123 herds.'],
 ['markhor','A price on a life','In September 2026, a bidder offered $356,000 for a permit to hunt one Astore markhor.'],
 ['guide','Who earns a living?','Villages receive a share of hunting fees. Ending the auctions means finding another way to pay for livelihoods and wildlife protection.'],
 ['valley','Worth more alive.','We want communities to lead the transition to small-group wildlife tours, paid conservation work and photography. Stand with them.']
]
const story=$('#story'), pace=8500
let chapter=0, elapsed=0, start=0, playing=false, raf
function showChapter(index){
  chapter=index; elapsed=0; start=performance.now()
  const [img,title,copy]=scenes[index]
  $('#still').src='assets/'+img+'.webp'
  $('#filmLabel').textContent='Markhor  /  '+(index+1)+' of '+scenes.length
  $('#filmTitle').textContent=title
  $('#filmCopy').textContent=copy
  $('progress').value=100*chapter/scenes.length
  $('#pause').textContent=playing?'Pause':'Play'
}
function tick(now){
  if(!playing)return
  const time=elapsed+Math.max(0,now-start)
  $('progress').value=100*(chapter+Math.min(1,time/pace))/scenes.length
  if(time>=pace){
    if(chapter===scenes.length-1){ playing=false;$('#pause').textContent='Replay';return }
    showChapter(chapter+1)
  }
  raf=requestAnimationFrame(tick)
}
function pause(){
  if(!playing)return
  playing=false;cancelAnimationFrame(raf);elapsed+=performance.now()-start;$('#pause').textContent='Play'
}
$('#watch').onclick=()=>{
  story.showModal();playing=!reduced.matches;showChapter(0)
  if(playing)raf=requestAnimationFrame(tick)
}
$('#pause').onclick=()=>{
  if(playing)return pause()
  if($('#pause').textContent==='Replay')showChapter(0)
  playing=true;start=performance.now();$('#pause').textContent='Pause';raf=requestAnimationFrame(tick)
}
$('.film .next').onclick=()=>showChapter((chapter+1)%scenes.length)
$('.film .prev').onclick=()=>showChapter((chapter+scenes.length-1)%scenes.length)
story.onclose=pause
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
story.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft')$('.film .prev').click()
  if(e.key==='ArrowRight')$('.film .next').click()
})

// Wildlife department winter 2024–25 survey, table 3. Markers are district labels.
const districts=[
 ['Astore',656,51.7,72],['Diamer',433,23,66],['Gilgit',433,32,35],
 ['Skardu',161,78,72],['Nagar',10,52,15]
]
const total=districts.reduce((sum,row)=>sum+row[1],0)
districts.forEach(([name,value,x,y],i)=>{
  const pin=document.createElement('button')
  pin.className='pin';pin.textContent=name
  pin.style.setProperty('--x',x+'%');pin.style.setProperty('--y',y+'%')
  pin.onclick=()=>{
    select(all('.pin'),i)
    $('#district').textContent=name
    $('#number').textContent=value
    const share=(100*value/total).toFixed(1)+'%'
    $('#portion').textContent=share+' of the regional count'
    $('.ratio i').style.width=share
  }
  $('#pins').append(pin)
})
$('.pin').click()

const recent='https://www.dawn.com/news/2028988/gb-auctions-hunting-permits'
const previous='https://www.dawn.com/news/1939546'
const bids=[['2026–27',356000,recent],['2025–26',370000,previous],['2024–25',161000,previous],['2023–24',186000,'https://www.dawn.com/news/1783791']]
const permits=[['Astore markhor',3,recent],['Blue sheep',14,recent],['Himalayan ibex',100,recent]]
function chart(mode){
  const rows=mode?permits:bids
  select(all('.chart button'),mode)
  $('#chartTitle').textContent=mode?'2026–27 permits auctioned by species':'Highest Astore markhor bid in USD'
  $('#bars').innerHTML=rows.map(([label,value,url])=>{
    const amount=mode?value:money(value)
    return '<div class="bar"><span>'+label+'</span><i style="width:'+100*value/Math.max(...rows.map(row=>row[1]))+'%"></i><a href="'+url+'" target="_blank" rel="noopener" aria-label="'+label+' '+amount+', Dawn report">'+amount+'<svg><use href="#up"/></svg></a></div>'
  }).join('')
  $('#chartNote').textContent=mode?'Of 117 permits auctioned, three were for markhor. These figures show permits sold. They do not tell us how many animals were killed.':'Each figure is the top bid for one permit that season. Select an amount to read the reporting in Dawn.'
}
all('.chart button').forEach((b,i)=>b.onclick=()=>chart(i))
chart(0)

const ranges=all('.calc input')
function calculate(){
  const [visitors,spend,years]=ranges.map(r=>Number(r.value))
  ranges.forEach((r,i)=>{
    r.style.setProperty('--value',100*(r.value-r.min)/(r.max-r.min)+'%')
    const label=[visitors,money(spend),years+(years===1?' year':' years')][i]
    r.setAttribute('aria-valuetext',label)
    r.previousElementSibling.querySelector('output').value=label
  })
  $('#total').textContent=money(visitors*spend*years)
  const threshold=Math.ceil(bids[0][1]/(years*spend))
  $('#breakEven').textContent='At this spending level, it would take '+threshold.toLocaleString('en-US')+' visitors each year to match or exceed the bid over '+years+(years===1?' year.':' years.')
}
ranges.forEach(r=>r.oninput=calculate)
$('#reset').onclick=()=>{ranges.forEach(r=>r.value=r.defaultValue);calculate()}
calculate()

// All outgoing messages remain editable. Nothing gets sent automatically.
const drafts={
  social:'A living markhor can bring visitors back to the mountains year after year. I support ending commercial markhor trophy hunting in Gilgit-Baltistan and replacing the income with community-led conservation.\n\n'+site+'\n#WorthMoreAlive #SaveTheMarkhor',
  letter:'To the Gilgit-Baltistan Forest, Wildlife and Environment Department,\n\nI urge you to work with village conservation committees to phase out commercial markhor trophy hunting. Please publish a transition plan that protects local conservation budgets and pays residents for guiding, monitoring and habitat stewardship.\n\nWhat support will be available for villages that want to replace permit income with wildlife photography and small-group tourism?\n\nRespectfully,\n[Your name]',
  may:'24 May is International Day of the Markhor. Celebrate Pakistan’s national animal by supporting local guides, respecting wild habitat and speaking up for an end to commercial trophy hunting.\n\n'+site+'\n#InternationalDayOfTheMarkhor #WorthMoreAlive'
}
const kit=$('#toolkit'), message=$('#toolkit textarea'), notice=$('#toolkit .status')
function draft(key){
  all('[data-copy]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.copy===key)))
  message.value=drafts[key];notice.textContent=''
}
message.oninput=()=>{drafts[$('[data-copy][aria-pressed=true]').dataset.copy]=message.value}
all('[data-copy]').forEach(b=>b.onclick=()=>draft(b.dataset.copy))
all('[data-tool]').forEach(b=>b.onclick=()=>{draft(b.dataset.tool);kit.showModal()})
async function copy(text,label){
  try{await navigator.clipboard.writeText(text);notice.textContent=label+' copied.'}
  catch{notice.textContent='Select and copy the text below.';const field=document.createElement('textarea');field.readOnly=true;field.value=text;notice.append(field);field.select()}
}
$('#copy').onclick=()=>copy(message.value,'Message')
$('#copyLink').onclick=()=>copy(site,'Campaign link')
if(navigator.share){
  $('#native').hidden=false
  $('#native').onclick=async()=>{
    try{await navigator.share({text:message.value})}catch(e){if(e.name!=='AbortError')notice.textContent='Sharing unavailable. Copy the message instead.'}
  }
}

// GitHub is the public register. Private cards and legacy comments never leave this browser.
async function registerCount(){
  try{
    const res=await fetch('https://api.github.com/repos/shabirkhan-dev/markhor-campaign/issues/1',{credentials:'omit',referrerPolicy:'no-referrer'})
    if(!res.ok)return
    const data=await res.json(), n=data.reactions?.heart
    if(Number.isInteger(n) && n>0)$('#publicCount').textContent=n.toLocaleString('en-US')+(n===1?' public signature ·':' public signatures ·')
  }catch{/* The direct wall link works even when the API is unavailable. */}
}
let checked=0
function refreshRegister(){
  if(Date.now()-checked>30000){checked=Date.now();registerCount()}
}
new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))refreshRegister()}).observe($('#action'))
window.addEventListener('focus',()=>{if(checked)refreshRegister()})

const key='markhor_global_voices_v2'
const pledge=$('#pledge'), form=$('#privatePanel')
let entries=[]
try{
  const saved=JSON.parse(localStorage.getItem(key)||'[]')
  if(Array.isArray(saved))entries=saved.filter(item=>item&&typeof item.name==='string')
}catch{}
function persist(){
  try{localStorage.setItem(key,JSON.stringify(entries));return true}catch{return false}
}
function panel(which){
  select([$('#public'),$('#private')],which==='publicPanel'?0:1)
  for(const id of ['publicPanel','privatePanel','saved','list'])$('#'+id).hidden=id!==which
  $('#history').hidden=!entries.length
  pledge.scrollTop=0
}
panel('publicPanel')
$('#sign').onclick=()=>{panel('publicPanel');pledge.showModal()}
$('#public').onclick=()=>panel('publicPanel')
$('#private').onclick=()=>panel('privatePanel')
function showList(){
  panel('list')
  const list=$('#list')
  list.replaceChildren()
  entries.forEach((entry,i)=>{
    const row=document.createElement('div'), view=document.createElement('button'), remove=document.createElement('button')
    view.textContent=[entry.name,entry.location].filter(Boolean).join(' · ')
    view.onclick=()=>renderCard(entry)
    remove.textContent='Delete';remove.onclick=()=>{
      if(remove.textContent==='Delete'){remove.textContent='Confirm deletion';return}
      entries.splice(i,1)
      if(!persist())list.textContent='Storage unavailable. Could not save that change.'
      else showList()
    }
    row.append(view,remove);list.append(row)
  })
  if(!entries.length)list.textContent='There are no saved pledges on this device.'
}
$('#history').hidden=!entries.length
$('#history').onclick=()=>{showList();pledge.showModal()}
$('#allCards').onclick=showList
let currentCard
async function renderCard(entry,warn=false){
  panel('saved')
  const stage=$('#cardView'), status=$('#saved .status')
  stage.textContent='Preparing card…'
  status.textContent=warn?'Browser storage unavailable. Save the image to keep your pledge.':''
  $('#download').disabled=true
  const canvas=document.createElement('canvas')
  canvas.width=1080;canvas.height=1350
  const c=canvas.getContext('2d'),image=new Image()
  image.src="assets/markhor.webp"
  try{await document.fonts.load("148px High");await document.fonts.ready;await image.decode()}catch{}
  c.fillStyle='#0c1916';c.fillRect(0,0,1080,1350)
  if(image.naturalWidth)c.drawImage(image,-680,0,1780,1000)
  const shadow=c.createLinearGradient(0,250,0,1010)
  shadow.addColorStop(0,'#08151300');shadow.addColorStop(1,'#0c1916')
  c.fillStyle=shadow;c.fillRect(0,0,1080,1020)
  c.fillStyle='#fff9ed';c.font='148px High, sans-serif';c.fillText('WORTH MORE',64,663,960)
  c.fillStyle='#ff773d';c.fillText('ALIVE.',64,790)
  c.fillStyle='#fff9ed';c.font='700 40px DM, sans-serif'
  c.fillText([entry.name,entry.location].filter(Boolean).join('  /  '),66,875,948)
  c.font='39px DM, sans-serif'
  const copy=String(entry.note||'I stand for an end to markhor trophy hunting and for community-led conservation in Gilgit-Baltistan.').slice(0,160)
  const lines=[]
  let line=''
  for(const w of copy.split(/\s+/)){
    if(line && c.measureText(line+' '+w).width>945){lines.push(line);line=''}
    line+=(line?' ':'')+w
  }
  lines.push(line)
  lines.forEach((l,i)=>c.fillText(l,66,958+53*i,946))
  c.fillStyle='#ff945b';c.font='700 27px DM, sans-serif'
  c.fillText('MARKHOR   /   GILGIT-BALTISTAN, PAKISTAN',66,1230)
  c.fillStyle='#f8f4e9';c.font='25px DM, sans-serif';c.fillText(site.replace('https://',''),66,1280)
  canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Worth more alive. '+entry.name+'. '+copy)
  stage.replaceChildren(canvas);currentCard=canvas;$('#download').disabled=false
}
form.onsubmit=e=>{
  e.preventDefault()
  const fields=new FormData(form)
  const name=fields.get('person').trim()
  if(!name){form.elements.person.focus();form.elements.person.value='';form.reportValidity();return}
  const entry={name,location:fields.get('location').trim(),note:fields.get('note').trim(),id:Date.now()}
  entries.unshift(entry)
  renderCard(entry,!persist());form.reset()
}
$('#download').onclick=()=>{
  const a=document.createElement('a')
  a.href=currentCard.toDataURL('image/jpeg',.94)
  a.download='Markhor-pledge.jpg';a.click()
}
