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
      if(cardEntry===entry){
        cardEntry=null
        $('#cardView').replaceChildren()
        $('.customize').textContent='Add my name'
        previewPrint()
      }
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
// Only the image a visitor chooses to share leaves their device.
const art=new Image()
art.fetchPriority='low'
art.src='assets/print.webp'
const artReady=Promise.all([art.decode(),document.fonts.load('78px Park'),document.fonts.load('88px Hand'),document.fonts.load('700 30px DM')]).catch(()=>null)
const stamp=$('#printPreview'), inkButtons=$('.inks').cloneNode(true)
$('#moreInks').append(inkButtons)
let color=0, currentCard=null, cardEntry=null, file=null, revision=0
function drawPostmark(c){
  c.save()
  c.translate(897,1340);c.rotate(-.12)
  c.strokeStyle='#14382b';c.lineWidth=6
  for(const r of [91,104]){
    c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()
  }
  c.beginPath()
  c.moveTo(-70,35);c.lineTo(-32,-15);c.lineTo(-11,6);c.lineTo(23,-44);c.lineTo(69,35);c.closePath()
  c.moveTo(-32,35);c.lineTo(-11,6);c.moveTo(6,-19);c.lineTo(21,-9);c.lineTo(32,-21)
  c.moveTo(-27,-49);c.arc(-38,-49,11,0,2*Math.PI);c.stroke()
  for(let y=0;y<4;y++){
    c.beginPath();c.moveTo(-302,y*23-46);c.bezierCurveTo(-239,y*23-88,-187,y*23-11,-91,y*23-52);c.stroke()
  }
  c.restore()
}
function drawPrint(entry,ink){
  const canvas=document.createElement('canvas')
  canvas.width=1080;canvas.height=entry?.note?1740:1500
  const c=canvas.getContext('2d'), cream='#ffedbd'
  c.fillStyle=cream;c.fillRect(0,0,1080,canvas.height)
  c.drawImage(art,45,45,990,1238)
  if(ink){
    // Swap the warm inks while retaining the paper and dark linework.
    const pixels=c.getImageData(45,45,990,1238),d=pixels.data
    for(let i=0;i<d.length;i+=4){
      const r=d[i],g=d[i+1],b=d[i+2]
      if(r<=g || g<b)continue
      const t=Math.min(1,(r-g)/92)*Math.min(1,(r-b)/135)
      const target=ink===1?[255,193,57]:[86,192,191]
      for(let j=0;j<3;j++)d[i+j]+=t*(target[j]*(r/255)-d[i+j])
    }
    c.putImageData(pixels,45,45)
  }
  c.fillStyle=cream;c.textAlign='center'
  c.font='98px Park, sans-serif';c.fillText('WORTH MORE',540,185,918)
  c.font='156px Park, sans-serif';c.fillText('ALIVE',540,337,906)
  c.fillStyle='#123829';c.textAlign='left'
  const name=entry?.name||'Keep it wild!'
  c.font='88px Hand, cursive'
  const size=Math.min(88,Math.max(34,88*514/c.measureText(name).width))
  c.font=size+'px Hand, cursive'
  c.fillText(name,81,entry?.location?1376:1396,510)
  if(entry?.location){c.font='700 29px DM';c.fillText(entry.location,82,1424,510)}
  drawPostmark(c)
  c.font='700 22px DM';c.fillText('MARKHOR   /   GILGIT-BALTISTAN, PAKISTAN',80,1460,700)
  if(entry?.note){
    c.font='34px DM'
    const lines=[]
    let line=''
    for(const word of String(entry.note).trim().slice(0,160).split(/\s+/)){
      if(line && c.measureText(line+' '+word).width>920){lines.push(line);line=''}
      line+=(line?' ':'')+word
    }
    lines.push(line)
    const gap=Math.min(43,211/lines.length)
    c.font=Math.min(34,gap*.84)+'px DM'
    lines.forEach((l,i)=>c.fillText(l,80,1517+i*gap,918))
  }
  // Punch a perforated edge into the exported PNG, too.
  c.globalCompositeOperation='destination-out'
  for(let x=30;x<1080;x+=60)for(const y of [0,canvas.height]){
    c.beginPath();c.arc(x,y,14,0,7);c.fill()
  }
  for(let y=30;y<canvas.height;y+=60)for(const x of [0,1080]){
    c.beginPath();c.arc(x,y,14,0,7);c.fill()
  }
  canvas.setAttribute('role','img')
  canvas.setAttribute('aria-label','Worth more alive. '+name+'. '+(entry?.note||'A markhor above a mountain valley.'))
  return canvas
}
async function previewPrint(){
  const token=++revision
  all('.inks').forEach(group=>select([...group.children],color))
  all('.printActions button,#download,#shareCard').forEach(b=>b.disabled=true)
  $('.printStatus').textContent=''
  if(!await artReady){
    $('.printStatus').textContent='Poster unavailable. Reload to try again.'
    $('#cardView').textContent='Poster unavailable. Reload to try again.'
    return
  }
  if(token!==revision)return
  currentCard=drawPrint(cardEntry,color)
  stamp.replaceChildren(currentCard)
  if(cardEntry){
    const copy=currentCard.cloneNode()
    copy.getContext('2d').drawImage(currentCard,0,0)
    $('#cardView').replaceChildren(copy)
  }
  currentCard.toBlob(blob=>{
    if(token!==revision)return
    file=blob?new File([blob],'Markhor-pledge.png',{type:'image/png'}):null
    all('.printActions button,#download,#shareCard').forEach(b=>b.disabled=false)
  },'image/png')
}
all('.inks').forEach(group=>[...group.children].forEach((b,i)=>b.onclick=()=>{
  color=i
  previewPrint()
}))
function renderCard(entry,warn=false){
  panel('saved')
  cardEntry=entry
  $('.customize').textContent='Personalize again'
  $('#cardView').textContent='Preparing poster…'
  $('#saved .status').textContent=warn?'Browser storage unavailable. Save the image to keep your pledge.':''
  previewPrint()
}
$('.customize').onclick=()=>{panel('privatePanel');pledge.showModal();form.elements.person.focus()}
function downloadPrint(){
  const a=document.createElement('a')
  a.href=file?URL.createObjectURL(file):currentCard.toDataURL('image/png')
  a.download='Markhor-pledge.png'
  document.body.append(a)
  a.click()
  a.remove()
  if(file)setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
async function sharePrint(){
  const status=pledge.open?$('#saved .status'):$('.printStatus')
  status.textContent=''
  try{
    if(file && navigator.canShare?.({files:[file]})){
      await navigator.share({title:'Markhor · Worth More Alive',files:[file]})
      return
    }
  }catch(e){if(e.name==='AbortError')return}
  downloadPrint()
  status.textContent='Direct sharing is unavailable. Attach the downloaded poster to your post.'
}
$('#shareCard').onclick=$('#sharePrint').onclick=sharePrint
$('#download').onclick=$('#savePrint').onclick=downloadPrint
previewPrint()

form.onsubmit=e=>{
  e.preventDefault()
  const fields=new FormData(form)
  const name=fields.get('person').trim()
  if(!name){form.elements.person.focus();form.elements.person.value='';form.reportValidity();return}
  const entry={name,location:fields.get('location').trim(),note:fields.get('note').trim(),id:Date.now()}
  entries.unshift(entry)
  renderCard(entry,!persist());form.reset()
}

// The field guide describes the species. Population figures remain district-specific.
const coatSource='https://cites.org/sites/default/files/documents/21-22Pakistan.pdf#page=124'
const notes=[
  ['Spiral horns','Both sexes have horns. A male’s larger corkscrews stay with him for life, and he uses them to spar during the breeding season.','https://lazoo.org/explore-your-zoo/our-animals/mammals/tadjik-markhor/'],
  ['Winter coat','The hair along a markhor’s flanks grows longer in winter. Look for the shorter coat when the mountains warm up.',coatSource],
  ['Long mane','Follow the long hair from the front of the neck down the chest. This shaggy mane is a distinctive feature of a male markhor.',coatSource]
]
function fieldNote(index){
  select(all('.spot'),index)
  $('#tip').hidden=index>=0
  $('#fact').hidden=index<0
  if(index<0)return
  const [title,copy,link]=notes[index]
  $('#fact h3').textContent=title
  $('#fact p').textContent=copy
  $('#fact a').href=link
  $('#fieldNote').scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'})
}
all('.spot').forEach((spot,i)=>spot.onclick=()=>fieldNote(spot.getAttribute('aria-pressed')==='true'?-1:i))
$('#fact button').onclick=()=>{
  $('.spot[aria-pressed=true]')?.focus({preventScroll:true})
  fieldNote(-1)
}

// A moving divider reveals either landscape. Tapping a caption selects that view.
const reveal=$('#reveal')
$('#price').textContent=money(bids[0][1])
function compare(){
  const value=Number(reveal.value)
  const side=value>66?0:value<34?1:-1
  const position=value===0 || value===100 ? value+'%' : 'calc('+value+'% + '+(27-.54*value)+'px)'
  $('#compare').style.setProperty('--pos',position)
  reveal.setAttribute('aria-valuetext',value+'% hunting permit, '+(100-value)+'% local guiding')
  if(reveal.dataset.side===String(side))return
  reveal.dataset.side=String(side)
  select(all('.choices button'),side)
  $('#comparisonHelp').hidden=side!==-1
  $('.explain').hidden=side===-1
  $('.explain').textContent=[
    'The top bid for 2026–27 buys a permit to hunt one Astore markhor.',
    'The same living markhor can draw visitors back to local guides and guesthouses each season.'
  ][side]||''
}
reveal.oninput=compare
all('.choices button').forEach(b=>b.onclick=()=>{
  reveal.value=b.getAttribute('aria-pressed')==='true'?50:b.dataset.position
  compare()
})
compare()
