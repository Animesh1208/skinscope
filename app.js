const $=s=>document.querySelector(s)
const icons={
help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17v.1',
spark:'M10 4Q11 13 19 13Q11 14 10 22Q9 14 1 13Q9 12 10 4ZM19 2v6M16 5h6',
camera:'M3 6h4l2-3h6l2 3h4q1 0 1 2v11q0 1-2 1H4q-2 0-2-1V8q0-2 1-2M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
upload:'M12 16V3m-5 5 5-5 5 5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 15v2',
arrow:'M3 12h18m-7-7 7 7-7 7',go:'M6 18 18 6M7 6h11v11'}
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'}
document.querySelectorAll('i').forEach(i=>i.innerHTML=icon(i.dataset.icon))
const aad='https://www.aad.org/public/',acne='diseases/acne/diy/adult-acne-treatment',dry='everyday-care/skin-care-basics/dry/dermatologists-tips-relieve-dry-skin',sun='everyday-care/skin-care-secrets/routine/fade-dark-spots',red='diseases/rosacea/triggers/tips',pores='everyday-care/skin-care-secrets/face/treat-large-pores'
const concerns=[
['Acne & pimples','For mild breakouts, cleanse gently and avoid picking. Ask a pharmacist about 2.5% benzoyl peroxide for small inflamed pimples. It may irritate skin and bleach fabric. See a dermatologist for deep, painful or scarring acne.',[0,1],acne],
['Blackheads','Small dark plugs may be blackheads or normal oil filaments. Avoid squeezing. A salicylic acid wash can help unclog pores. Switch to a gentle wash if skin feels dry.',[2,1],acne],
['Dark spots','For flat marks after acne, protect skin with broad-spectrum SPF 30+ every day. A tinted sunscreen with iron oxides can help protect against visible light. Have new, changing or bleeding spots examined before trying to fade them.',[3,0],sun],
['Dryness','Use lukewarm water, pat gently and apply a fragrance-free cream while skin is still damp. Avoid abrasive scrubs. Seek care for painful cracks or persistent itching.',[4,0],dry],
['Redness','Pause irritating exfoliants. Cleanse without rubbing and try a fragrance-free moisturizer. Persistent flushing, burning or a rash needs assessment because causes differ.',[0,4],red],
['Visible pores','Pores are normal. Gentle cleansing, non-comedogenic products and sun protection can reduce their appearance. Avoid harsh scrubs. Consider salicylic acid only for clogged pores.',[1,2],pores],
['Whiteheads','For small closed comedones, a salicylic acid cleanser can help clear blocked pores. Avoid extraction at home. Ask a dermatologist about persistent bumps, especially near the eyes.',[2,1],acne],
['Oily skin','Wash gently morning and evening. Choose a lightweight, non-comedogenic moisturizer and avoid scrubbing or stripping away all the oil.',[1,0],pores],
['Sensitive skin','Keep your routine simple. Try one fragrance-free product at a time on a small area before wider use. Stop if you develop irritation. Recurrent reactions deserve a dermatologist visit.',[0,4],red],
['Post-acne marks','Avoid picking active spots and use daily broad-spectrum SPF 30+ to help prevent darkening. Pitted or raised scars require professional assessment.',[3,1],sun],
['Uneven tone','Use gentle products and daily sun protection. Avoid unlabelled lightening creams. A dermatologist can identify the cause of persistent patches.',[3,0],sun],
['Rough texture','Start with a gentle wash and moisturizer on damp skin. Skip scrubbing or peeling irritated skin. Have persistent, growing or crusted patches checked.',[4,0],dry]]
const products=[
['Cetaphil Gentle Skin Cleanser','A gentle wash for a simple cleansing routine.'],
['CeraVe PM Facial Moisturising Lotion','Lightweight moisture after cleansing.'],
['Minimalist 2% Salicylic Acid Cleanser','An exfoliating wash for clogged pores. Avoid irritated skin and follow the label.'],
['Bioderma Photoderm M SPF 50+','Tinted sun protection. Check the shade and reapply every two hours outdoors.'],
['CeraVe Moisturising Cream','A richer cream for dry areas.']]
const stores={'Amazon India':'https://www.amazon.in/s?k=',Flipkart:'https://www.flipkart.com/search?q=',Nykaa:'https://www.nykaa.com/search/result/?q=',Myntra:'https://www.myntra.com/'}
function product(i){
 const [name,desc]=products[i]
 return '<article class="product"><strong>'+name+'</strong><p>'+desc+'</p><div class="links">'+Object.entries(stores).map(([s,url])=>'<a target="_blank" rel="noopener noreferrer" href="'+url+(s==='Myntra'?name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,''):encodeURIComponent(name))+'">'+s+' ↗</a>').join('')+'</div></article>'
}
const safety='<p>Examples for adults. Store links open searches. Check ingredients and availability. Try one new product at a time and stop if irritated. Ask a clinician before acne treatments if pregnant, planning pregnancy or breastfeeding.</p>'
function detail(i){const [name,tip,ids,src]=concerns[i];return '<p>'+tip+' <a target="_blank" rel="noreferrer" href="'+aad+src+'">Dermatology guide ↗</a></p><strong>Product options</strong>'+ids.map(product).join('')}
const dialog=$('dialog'),content=$('#content'),filter=$('#filter')
let stream,session=0
function stop(){stream?.getTracks().forEach(t=>t.stop());stream=null}
function dismiss(){session++;stop();dialog.close();content.replaceChildren()}
dialog.oncancel=e=>{e.preventDefault();dismiss()}
function show(html){content.innerHTML=html;if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
function help(){show('<h2>How it works</h2><ol><li>Use the camera or choose a clear photo of one face in even daylight. Remove filters and glasses.</li><li>MediaPipe locates facial landmarks on your device. Simple color and contrast checks look for red areas, dark marks and tiny dots on the cheeks, forehead, nose and chin.</li><li>Review the markers and choose your concerns to see care tips and product searches.</li></ol><p>This experimental scan cannot diagnose acne, confirm blackheads or rule out disease. Lighting, skin tone, makeup, hair and freckles can affect results. For persistent, painful or changing symptoms, see a dermatologist.</p><p>Photos stay in this tab and are discarded when you close the scan. Shopping links share only product searches.</p><button class="primary" onclick="dismiss()">Got it</button>')}
filter.innerHTML='<option value="">All concerns</option>'+concerns.map(([n],i)=>'<option value="'+i+'">'+n+'</option>').join('')
filter.onchange=()=>$('#items').innerHTML=filter.value===''?products.map((_,i)=>product(i)).join('')+'<div>'+safety+'</div>':'<div>'+detail(+filter.value)+safety+'</div>'
function route(){
 const page=['#guide','#products'].includes(location.hash)?location.hash:'#home'
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash===page))
 $('#hero').hidden=page!=='#home';$('#library').hidden=page==='#products';$('#shop').hidden=page!=='#products'
 $('#all').hidden=page!=='#home';$('#title').textContent=page==='#home'?'Explore skin concerns':'Skin concern guide'
 $('#cards').innerHTML=concerns.slice(0,page==='#home'?6:12).map(([n],i)=>'<button class="card" onclick="guide('+i+')">'+(i<6?'<div class="thumb" style="background-position:'+i%3*50+'% '+(i>2?100:0)+'%"></div>':'')+'<span>'+n+'<i>'+icon('go')+'</i></span></button>').join('')
 filter.onchange();window.scrollTo(0,0)
}
onhashchange=route;route()
function guide(i){show('<h2>'+concerns[i][0]+'</h2>'+detail(i)+safety)}
function upload(){$('#file').click()}
$('#file').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return
 const token=++session;stop();show('<h2>Opening photo…</h2>')
 try{const img=await createImageBitmap(file);if(token===session)preview(img,img.width,img.height);img.close()}catch{if(token===session)retry('Choose a readable JPG, PNG or WebP photo.')}
}
function retry(message){stop();show('<h2>Try another photo</h2><p id="message"></p><button class="primary" onclick="upload()">Upload photo</button><button class="secondary" onclick="camera()">Use camera</button>');$('#message').textContent=message}
async function camera(){
 const token=++session;stop();show('<h2>Use camera</h2><p>Allow camera access, then face the light and center your face.</p><video autoplay muted playsinline></video><button disabled class="primary" id="capture">Take photo</button>')
 try{
 const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1280}},audio:false})
 if(token!==session){s.getTracks().forEach(t=>t.stop());return}
 stream=s;const v=$('video');v.srcObject=s;await v.play()
 if(token!==session)return
 $('#capture').disabled=false;$('#capture').onclick=()=>preview(v,v.videoWidth,v.videoHeight)
 }catch{if(token===session)retry('Camera unavailable. Check browser permissions or upload a photo.')}
}
function preview(img,w,h){
 const c=document.createElement('canvas'),scale=Math.min(1,1440/Math.max(w,h))
 c.width=w*scale;c.height=h*scale;c.className='preview';c.getContext('2d').drawImage(img,0,0,c.width,c.height);stop()
 show('<h2>Check your photo</h2><div class="photo"></div><p>Use a clear, evenly lit photo of one face. The scan is experimental and cannot diagnose skin conditions.</p><button class="primary" id="run">Analyze photo</button><button class="secondary" onclick="dismiss()">Discard photo</button>')
 $('.photo').append(c)
 $('#run').onclick=async e=>{
 const token=++session;e.target.disabled=true;e.target.textContent='Analyzing on device…'
 try{const hits=await scan(c);if(token===session)review(c,hits)}
 catch(err){if(token===session)retry(err.message?.match(/^(Move closer|Use a photo|No face|Try even)/)?err.message:'Scan unavailable. Try the latest Chrome with WebGL enabled and all project files extracted.')}
 }
}
