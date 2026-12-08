'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>crypto.randomUUID?crypto.randomUUID():Date.now()+''+Math.random();
const fresh=()=>({id:uid(),title:tr('My Wishlist'),templateId:'classic-xmas',paper:'A4',w:794,h:1123,wishes:[]});
const str=(v,n)=>typeof v==='string'?v.slice(0,n):'';
const safeImage=v=>typeof v==='string'&&v.length<=350000&&/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(v)?v:undefined;
function validate(j){if(!j||!Array.isArray(j.wishes)||j.wishes.length>150)throw Error('Invalid project');const paper=Object.hasOwn(PAPERS,j.paper)?j.paper:'Custom';const dim=(v,max)=>Math.round(Math.min(max,Math.max(300,Number(v)||794)));const [w,h]=PAPERS[paper]||[dim(j.w,2000),dim(j.h,3000)];return {...fresh(),title:str(j.title,100),templateId:TEMPLATES.some(t=>t.id===j.templateId)?j.templateId:TEMPLATES[0].id,paper,w,h,wishes:j.wishes.map(x=>{if(!x||typeof x.title!=='string'||!x.title.trim())throw Error('Invalid wish');return {id:uid(),title:str(x.title,120),desc:str(x.desc,300),price:str(x.price,32),image:safeImage(x.image)}})}}
let P=(()=>{try{return validate(JSON.parse(localStorage.getItem('maw-project')))}catch{return fresh()}})();
let past=[],future=[],last=JSON.stringify(P);
function historyButtons(){if($('#undo')){$('#undo').disabled=!past.length;$('#redo').disabled=!future.length}}
function restore(from,to){if(!from.length)return;to.push(JSON.stringify(P));P=JSON.parse(from.pop());last=JSON.stringify(P);save();form(null);renderEditor()}

const save=()=>{const next=JSON.stringify(P);if(next!==last){past.push(last);if(past.length>12)past.shift();future=[];last=next}historyButtons();try{localStorage.setItem('maw-project',JSON.stringify(P))}catch{msg(tr('Could not save locally (storage full?). Export your project as JSON.'))}};
const tpl=id=>TEMPLATES.find(t=>t.id===id)||TEMPLATES[0];
const demo=id=>({title:tr('Wishlist'),w:559,h:794,templateId:id,wishes:[]});
let edit=null,dragId=null;

const unit=p=>Math.min(p.w/100,p.h/65);
const perPage=p=>Math.max(1,Math.floor((p.h-29*unit(p))/(19*unit(p))));
function pages(p){const n=perPage(p),o=[];for(let i=0;i<Math.max(1,p.wishes.length);i+=n)o.push(p.wishes.slice(i,i+n));return o}
function sheet(p,t,items,idx,total){
 const u=unit(p),pos=['top:2%;left:3%','top:2%;right:3%','bottom:2%;left:3%','bottom:2%;right:3%'];
 const variant=TEMPLATES.indexOf(t)%4;const cards=items.map((w,k)=>`<div style="background:${t.card};border-radius:${variant===1?0:2*u}px;border-left:${variant===2?0.5*u:0}px solid ${t.accent};border-bottom:${variant===1?1:0}px solid ${t.accent};display:flex;gap:${2*u}px;padding:${1.6*u}px;align-items:center;height:${17*u}px;box-sizing:border-box;overflow:hidden">
 ${w.image?`<img src="${esc(w.image)}" alt="" style="width:${13*u}px;height:${13*u}px;object-fit:cover;border-radius:${1.5*u}px">`:`<span style="width:${13*u}px;height:${13*u}px;font-size:${7*u}px;display:grid;place-items:center">${variant===1?String(idx*perPage(p)+k+1).padStart(2,'0'):'◇'}</span>`}
 <div style="flex:1;min-width:0"><div style="font-weight:700;font-size:${2.5*u}px;overflow-wrap:anywhere;max-height:${6*u}px;overflow:hidden">${esc(w.title)}</div><div style="font-size:${1.8*u}px;opacity:.8;max-height:${5.4*u}px;overflow:hidden;overflow-wrap:anywhere">${esc(w.desc)}</div></div>
 ${w.price?`<div style="font-weight:700;color:${t.accent};font-size:${2.1*u}px;max-width:22%;overflow-wrap:anywhere">${esc(w.price)}</div>`:''}</div>`).join('');
 return `<div style="width:${p.w}px;height:${p.h}px;background:${t.bg};color:${t.ink};font-family:${t.font};position:relative;overflow:hidden;box-sizing:border-box;padding:${6*u}px">
 <div style="position:absolute;inset:${1.5*u}px;border:${t.border};border-radius:${2*u}px;pointer-events:none"></div>
 ${ornaments(t,u)}
 <h1 style="font-size:${(idx?4.5:7)*u}px;text-align:${t.align};color:${t.accent};margin:${2*u}px ${7*u}px ${3*u}px;line-height:1.1;height:${9*u}px;overflow:hidden;overflow-wrap:anywhere">${esc(p.title||tr('Wishlist'))}</h1>
 <div style="display:grid;gap:${2*u}px;padding:0 ${3*u}px">${cards}</div>
 <div style="position:absolute;bottom:${2.5*u}px;left:0;right:0;text-align:center;font-size:${1.6*u}px;opacity:.6">${total>1?`${idx+1} / ${total} · `:''}makeawishlist.io</div></div>`}
const thumb=(id,sc)=>{const p=demo(id);return `<div aria-hidden="true" class="thumb" style="width:${p.w*sc}px;height:${p.h*sc}px"><div style="transform:scale(${sc});transform-origin:top left;width:${p.w}px">${sheet(p,tpl(id),p.wishes,0,1)}</div></div>`};

function route(){
 if(location.hash==='#main-content'){ $('#main-content').focus();return;}
 const h=(location.hash.slice(1)||'/');const v=['/','/create','/templates','/about'].includes(h)?h:'/';
 $$('[data-view]').forEach(s=>s.classList.toggle('show',s.dataset.view===v));
 $$('nav a[href^="#"]').forEach(a=>{const active=a.getAttribute('href')==='#'+v;a.classList.toggle('on',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(v==='/create')renderEditor();scrollTo(0,0)}
function renderStatic(){
 const cards=TEMPLATES.map(t=>`<a class="tcard" href="#/create" data-t="${t.id}">${thumb(t.id,.35)}<b>${esc(tr(t.name))}</b><br><small>${esc(tr(t.category))}</small></a>`).join('');
 $('#homeTpl').innerHTML=cards;$('#allTpl').innerHTML=cards;
 $('#heroPrev').innerHTML=[TEMPLATES[0],TEMPLATES[1],TEMPLATES[10]].map(t=>thumb(t.id,.3)).join('');
 $('#catLine').textContent=tr('Pick one – switch anytime in the editor.');
 $$('.tcard').forEach(a=>a.onclick=()=>{P.templateId=a.dataset.t;save()})}
function renderEditor(){
 const focused=document.activeElement;const focusTemplate=focused?.closest("#tplPick button")?.dataset.t;const focusWish=focused?.closest("#wishList li")?.dataset.id;const focusAction=focused?.dataset.a;
 const t=tpl(P.templateId);$('#title').value=P.title;$('#paper').value=PAPERS[P.paper]?P.paper:'Custom';
 $('#custom').hidden=P.paper!=='Custom';$('#cw').value=P.w;$('#ch').value=P.h;
 $('#tplPick').innerHTML=TEMPLATES.map(x=>`<button type="button" data-t="${x.id}" class="${x.id===t.id?'on':''}" aria-pressed="${x.id===t.id}" style="background:${x.bg};color:${x.ink};font-family:${x.font}"><b>${esc(tr(x.name))}</b><br>${esc(tr(x.category))}</button>`).join('');
 $('#wishList').innerHTML=P.wishes.map((w,i)=>`<li draggable="true" data-id="${esc(w.id)}"><span class="grab" aria-hidden="true">⠿</span><span>${esc(w.title)}</span>
 <button data-a="up" ${i===0?'disabled':''} aria-label="${esc(tr('Move up')+": "+w.title)}">↑</button><button data-a="down" ${i===P.wishes.length-1?'disabled':''} aria-label="${esc(tr('Move down')+": "+w.title)}">↓</button><button data-a="edit" aria-label="${esc(tr('Edit')+": "+w.title)}">✎</button><button data-a="del" aria-label="${esc(tr('Delete')+": "+w.title)}">🗑</button></li>`).join('');
 const sc=Math.min(1,Math.max(1,$('#preview').parentElement.clientWidth-2)/P.w);
 $('#preview').innerHTML=pages(P).map((it,i,a)=>`<div class="pv" style="width:${P.w*sc}px;height:${P.h*sc}px"><div class="pg" style="transform:scale(${sc});width:${P.w}px;height:${P.h}px">${sheet(P,t,it,i,a.length)}</div></div>`).join('');renderText();if(focusTemplate)$$('#tplPick button').find(b=>b.dataset.t===focusTemplate)?.focus();if(focusWish){const li=$$('#wishList li').find(l=>l.dataset.id===focusWish);const b=li?.querySelector('button[data-a='+focusAction+']');(b&&!b.disabled?b:li?.querySelector('button[data-a=edit]')||$('#wTitle')).focus()}}
function renderText(){const el=$('#textPreview');el.innerHTML=`<h2>${esc(tr('Text preview'))}</h2><p>${esc(P.title||tr('Wishlist'))}</p>${P.wishes.length?'<ol>'+P.wishes.map(w=>`<li><strong>${esc(w.title)}</strong>${w.desc?'<p>'+esc(w.desc)+'</p>':''}${w.price?'<p>'+esc(w.price)+'</p>':''}</li>`).join('')+'</ol>':'<p>'+esc(tr('No wishes yet.'))+'</p>'}`;}
function msg(m){$('#msg').textContent=m||''}
function form(w){edit=w?w.id:null;$('#wTitle').value=w?.title||'';$('#wDesc').value=w?.desc||'';$('#wPrice').value=w?.price||'';
 $('#formTitle').textContent=w?tr('Edit wish'):tr('Add a wish');$('#saveWish').textContent=w?tr('Save changes'):tr('Add wish');
 const i=$('#wImg');i.hidden=!w?.image;i.innerHTML=w?.image?`<img src="${esc(w.image)}" alt="" style="height:40px;border-radius:6px;vertical-align:middle"> ${esc(tr('Product image found'))} <button type="button" id="rmImg" class="btn s">${esc(tr('remove'))}</button>`:'';
 const r=$('#rmImg');if(r)r.onclick=()=>{curImg=null;i.hidden=true}; curImg=w?.image||null;msg('')}
let curImg=null;


const nodes=()=>$$('#preview .pg'),slug=()=>(P.title||'wishlist').replace(/[^\w-]+/g,'-').toLowerCase();
const opt=r=>({width:P.w,height:P.h,pixelRatio:r,style:{transform:'none',margin:'0'}});
const render=async(f,r=3)=>{const o=[];for(const n of nodes())o.push(f==='png'?await htmlToImage.toPng(n,opt(r)):await htmlToImage.toJpeg(n,{...opt(r),quality:.95}));return o};
const dl=(h,n)=>{const a=document.createElement('a');a.href=h;a.download=n;a.click()};
async function doExport(f){
 if(f==='pdf'){const{jsPDF}=window.jspdf,pdf=new jsPDF({unit:'px',format:[P.w,P.h],orientation:P.w>P.h?'l':'p',hotfixes:['px_scaling']});
  (await render('jpg')).forEach((im,i)=>{if(i)pdf.addPage([P.w,P.h]);pdf.addImage(im,'JPEG',0,0,P.w,P.h)});pdf.save(slug()+'.pdf');return}
 const all=await render(f);all.forEach((im,i)=>dl(im,slug()+(all.length>1?'-'+(i+1):'')+'.'+f))}
const run=async(b,fn)=>{if(!window.htmlToImage||!window.jspdf)return msg(tr('Export libraries could not load (offline?). Reconnect once and reload.'));const buttons=$$('.bar button');buttons.forEach(x=>x.disabled=true);msg(tr('Preparing export…'));try{await fn();msg(tr('Done.'))}catch(e){msg(e.message||tr('Export failed.'))}buttons.forEach(x=>x.disabled=false)};

$('#title').oninput=e=>{P.title=e.target.value;save();renderEditor_keepFocus()};
function renderEditor_keepFocus(){const p=$('#preview'),sc=Math.min(1,Math.max(1,$('#preview').parentElement.clientWidth)/P.w),t=tpl(P.templateId);
 p.innerHTML=pages(P).map((it,i,a)=>`<div class="pv" style="width:${P.w*sc}px;height:${P.h*sc}px"><div class="pg" style="transform:scale(${sc});width:${P.w}px;height:${P.h}px">${sheet(P,t,it,i,a.length)}</div></div>`).join('');renderText()}
$('#tplPick').onclick=e=>{const b=e.target.closest('button');if(b){P.templateId=b.dataset.t;save();renderEditor()}};
$('#paper').onchange=e=>{const v=e.target.value;if(v==='Custom')P.paper='Custom';else{P.paper=v;[P.w,P.h]=PAPERS[v]}save();renderEditor()};
$('#cw').onchange=e=>{P.w=Math.min(2000,Math.max(300,+e.target.value||300));save();renderEditor()};
$('#ch').onchange=e=>{P.h=Math.min(3000,Math.max(300,+e.target.value||300));save();renderEditor()};
$('#saveWish').onclick=()=>{const title=$('#wTitle').value.trim();if(!title){$('#wTitle').setAttribute('aria-invalid','true');$('#wTitle').focus();return msg(tr('Wish name is required.'))}$('#wTitle').removeAttribute('aria-invalid');
 if(!edit&&P.wishes.length>=150)return msg(tr('Maximum 150 wishes per project.'));const w={id:edit||uid(),title:str(title,120),desc:str($('#wDesc').value.trim(),300),price:str($('#wPrice').value.trim(),32),image:curImg||undefined};
 const i=P.wishes.findIndex(x=>x.id===edit);if(i>-1)P.wishes[i]=w;else P.wishes.push(w);save();form(null);renderEditor();$('#wTitle').focus();msg(tr('Wish saved.'))};
const move=(id,d)=>{const i=P.wishes.findIndex(w=>w.id===id),j=i+d;if(i<0||j<0||j>=P.wishes.length)return;[P.wishes[i],P.wishes[j]]=[P.wishes[j],P.wishes[i]];save();renderEditor();msg(tr('Order updated.'))};
$('#wishList').onclick=e=>{const b=e.target.closest('button'),li=e.target.closest('li');if(!b||!li)return;const id=li.dataset.id,a=b.dataset.a;
 if(a==='up')move(id,-1);if(a==='down')move(id,1);if(a==='edit'){form(P.wishes.find(w=>w.id===id));$('#wTitle').focus()};
 if(a==='del'){P.wishes=P.wishes.filter(w=>w.id!==id);save();if(edit===id)form(null);renderEditor();msg(tr('Wish removed.'))}};
const wl=$('#wishList');
wl.ondragstart=e=>{dragId=e.target.closest('li')?.dataset.id;e.dataTransfer.effectAllowed='move'};
wl.ondragover=e=>{e.preventDefault();$$('.wl li').forEach(l=>l.classList.remove('over'));e.target.closest('li')?.classList.add('over')};
wl.ondrop=e=>{e.preventDefault();const to=e.target.closest('li')?.dataset.id;if(!dragId||!to||to===dragId)return renderEditor();
 const a=P.wishes.findIndex(w=>w.id===dragId),b=P.wishes.findIndex(w=>w.id===to);if(a<0||b<0)return renderEditor();const [m]=P.wishes.splice(a,1);P.wishes.splice(b,0,m);save();renderEditor()};
wl.ondragend=()=>renderEditor();
$$('[data-exp]').forEach(b=>b.onclick=()=>run(b,()=>doExport(b.dataset.exp)));
$('#copyBtn').onclick=e=>run(e.target,async()=>{if(!window.ClipboardItem)throw new Error(tr('Your browser cannot copy images. Use PNG download instead.'));
 const blob=await (await fetch(await htmlToImage.toPng(nodes()[0],opt(2)))).blob();await navigator.clipboard.write([new ClipboardItem({'image/png':blob})])});
$('#shareBtn').onclick=e=>run(e.target,async()=>{const files=await Promise.all((await render('png',2)).map(async(d,i)=>new File([await (await fetch(d)).blob()],`${slug()}-${i+1}.png`,{type:'image/png'})));
 if(!navigator.canShare||!navigator.canShare({files}))throw new Error(tr('Your browser cannot share files. Use the download buttons instead.'));await navigator.share({files,title:P.title})});
$('#expJson').onclick=()=>dl(URL.createObjectURL(new Blob([JSON.stringify(P)],{type:'application/json'})),slug()+'.wishlist.json');
$('#impJson').onclick=()=>$('#impFile').click();
$('#impFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>12000000)throw Error('File too large');const j=JSON.parse(await f.text());P=validate(j);save();form(null);renderEditor()}catch{msg(tr('That file is not a valid wishlist project.'))}e.target.value=''};
addEventListener('hashchange',()=>{route();$('#main-content').focus()});
$('.skip').onclick=e=>{e.preventDefault();$('#main-content').focus()};addEventListener('resize',()=>{if(location.hash==='#/create')renderEditor_keepFocus()});
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
$('#undo').onclick=()=>restore(past,future);$('#redo').onclick=()=>restore(future,past);$('#clear').onclick=()=>{if(confirm(tr('Remove all wishes?'))){P.wishes=[];save();form(null);renderEditor()}};historyButtons();initLanguage();renderStatic();route();
$("#language").onchange=e=>{const old=tr("My Wishlist");lang=e.target.value;try{localStorage.setItem("maw-language",lang)}catch{}if(P.title===old){P.title=tr("My Wishlist");save()}applyLanguage();renderStatic();renderEditor();$("#formTitle").textContent=tr(edit?"Edit wish":"Add a wish");$("#saveWish").textContent=tr(edit?"Save changes":"Add wish");msg("");};

const textSize=$('#textSize');
const root=document.documentElement;
const systemFontSize=parseFloat(getComputedStyle(root).fontSize)||16;
function applyTextSize(value){
 const size=['100','125','150','200','250','300'].includes(value)?value:'100';
 textSize.value=size;
 root.style.fontSize=size==='100'?'':(systemFontSize*Number(size)/100)+'px';
 root.toggleAttribute('data-large-text',parseFloat(getComputedStyle(root).fontSize)>=24);
 if(location.hash==='#/create')renderEditor_keepFocus();
}
let savedTextSize='100';try{savedTextSize=localStorage.getItem('maw-text-size')||'100'}catch{}
applyTextSize(savedTextSize);
textSize.onchange=()=>{applyTextSize(textSize.value);try{localStorage.setItem('maw-text-size',textSize.value)}catch{}};
