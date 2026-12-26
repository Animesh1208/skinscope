const patterns={
 0:['Red spot','A small area looks redder and darker than nearby skin. Check for a raised bump or irritation in daylight.'],
 1:['Tiny dark dots','Small dark points appear on the nose. Normal oil filaments and shadows can resemble blackheads.'],
 2:['Darker patch','The area looks darker than its surroundings. Freckles, old marks, facial hair and shadows can look similar.'],
 4:['Color change','The area looks redder than nearby skin. Warm light, friction and makeup can change how redness appears.'],
 5:['Fine texture','Several tiny points contrast with nearby skin. Pores, stubble and image sharpening can create this effect.']
}
const limits='These checks compare color and contrast in small areas. Lighting, skin tone and filters can affect the result. A clear area can still have symptoms. This scan cannot diagnose a condition or measure severity.'
const routineSource=aad+'everyday-care/skin-care-basics/care/apply-skin-care-certain-order'
function buildReport(zones,selected,date){
 const rows=zones.map((z,i)=>({
  ...z,num:i+1,
  title:i===1?'Cheek (photo left)':i===2?'Cheek (photo right)':z.name,
  text:z.limited?'Limited visibility. Retake in even light.':z.hits.map(h=>patterns[h.id][0]).join(', ')||'No distinct pattern flagged'
 }))
 const ids=[...new Set(rows.flatMap(r=>r.hits.map(h=>h.id)))]
 const chosen=[...selected],has=(...keys)=>keys.some(k=>selected.has(k))
 const sensitive=has(3,4,8),acneCare=has(0,1,6)
 const steps=[
 ['Morning','Cleanse gently, pat dry and apply moisturizer. Finish with broad-spectrum SPF 30+ sunscreen. Reapply every two hours outdoors.'],
 ['Evening','Remove makeup and sunscreen with a gentle cleanser. Follow with '+(sensitive?'a fragrance-free cream on slightly damp skin.':'a lightweight moisturizer. Avoid scrubbing or squeezing spots.')],
 ['What to prioritize',sensitive?'Keep the routine simple while skin feels dry, red or sensitive. Pause exfoliating acids on irritated skin. Ask a dermatologist about persistent burning or redness.':acneCare?'Choose one acne product at a time. Follow its label and stop if irritated. If tolerated, give it 6 to 8 weeks before judging improvement.':has(2,9,10)?'Protect marks from the sun. Consider a tinted sunscreen with iron oxides for added visible-light protection. Avoid picking at spots.':'Introduce one product at a time. Test a small area first and stop if it causes irritation.'],
 ['Track changes','Compare photos in the same daylight, angle and distance without filters. Note any itching, pain or changes in texture that a photo cannot capture.'],
 ['When to get help','See a dermatologist for painful or scarring acne, persistent rashes, or a new, changing or bleeding spot. Do not wait for the next scan.']
 ]
 return {rows,ids,chosen,steps,date,flagged:rows.filter(r=>r.hits.length).length}
}
function review(c,zones){
 const selected=new Set(),date=new Date()
 function render(plan=false){
 const r=buildReport(zones,selected,date)
 const rows=r.rows.map(row=>'<div class="zone"><b>'+row.num+'</b><strong>'+row.title+'</strong><span>'+row.text+'</span></div>').join('')
 const explanations=r.ids.map(id=>'<p><strong>'+patterns[id][0]+'.</strong> '+patterns[id][1]+'</p>').join('')
 const summary='<div class="scanhead"><span class="badge">'+r.flagged+' of 5 regions flagged</span><h2>'+(plan?'Your care plan':'Your scan report')+'</h2><button class="primary pdf">Download PDF ↓</button><small>Includes selected concerns. Your photo stays out of the PDF.</small></div>'
 const choices='<h3>What have you noticed?</h3><p>Choose any concerns for tailored care tips. These are your own observations.</p><div class="chips"></div><button class="primary" id="care"></button>'
 const basics=r.steps.map(([a,b])=>'<p><strong>'+a+'</strong><br>'+b+'</p>').join('')
 show(summary+(plan?'<h3>Daily routine & follow-up</h3>'+basics+'<a target="_blank" rel="noreferrer" href="'+routineSource+'">Routine reference ↗</a>'+(r.chosen.length?'<h3>Concerns you selected</h3>':'')+r.chosen.map((i,j)=>'<details '+(j?'':'open')+'><summary>'+concerns[i][0]+'</summary>'+detail(i)+'</details>').join('')+(r.chosen.length?safety:'')+'<button class="secondary" id="back">Edit concerns & review scan</button>':
 '<div class="photo"></div><p>Numbers mark regions in the photo. Each marker shows one example from the region.</p>'+rows+(explanations?'<h3>What the patterns mean</h3>'+explanations:'')+'<p>'+limits+'</p>'+choices)+'<button class="secondary pdf">Download PDF ↓</button><button class="secondary" onclick="dismiss()">Finish & discard photo</button>')
 document.querySelectorAll('.pdf').forEach(btn=>btn.onclick=async()=>{
 btn.disabled=true;btn.textContent='Preparing PDF…'
 try{
 const bytes=await makePDF(buildReport(zones,selected,date))
 const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}))
 const a=document.createElement('a');a.href=url;a.download='SkinScope-'+date.toISOString().slice(0,10)+'.pdf'
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
 btn.textContent='Download PDF again ↓'
 }catch(err){console.error(err);btn.textContent='PDF failed · Retry download'}
 finally{btn.disabled=false}
 })
 if(plan){$('#back').onclick=()=>render();return}
 const photo=$('.photo');photo.append(c)
 for(const row of r.rows){
 const h=row.hits[0];if(!h)continue
 const pin=document.createElement('span');pin.className='pin';pin.style.left=h.x+'%';pin.style.top=h.y+'%';pin.textContent=row.num;photo.append(pin)
 }
 function sync(){$('#care').textContent=selected.size?'See my care plan ('+selected.size+')':'See basic care plan'}
 concerns.forEach(([name],i)=>{
 const b=document.createElement('button');b.textContent=name;b.setAttribute('aria-pressed',selected.has(i))
 b.onclick=()=>{if(selected.has(i))selected.delete(i);else selected.add(i);b.setAttribute('aria-pressed',selected.has(i));sync()}
 $('.chips').append(b)
 })
 sync();$('#care').onclick=()=>render(true)
 }
 render()
}

async function makePDF(r){
 const {PDFDocument,StandardFonts,rgb,PDFName,PDFString}=PDFLib
 const doc=await PDFDocument.create()
 doc.setTitle('SkinScope | Personal skin report')
 const regular=await doc.embedFont(StandardFonts.Helvetica),bold=await doc.embedFont(StandardFonts.HelveticaBold)
 const ink=rgb(.13,.11,.22),gray=rgb(.32,.3,.41),purple=rgb(.37,.21,.8),lilac=rgb(.95,.935,1),line=rgb(.88,.86,.94)
 const date=r.date.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})
 let page,y
 function box(x,t,w,h,color){page.drawRectangle({x,y:842-t-h,width:w,height:h,color})}
 function text(s,x,t,size=11,font=regular,color=ink){
  page.drawText(s,{x,y:842-t-size,size,font,color})
 }
 function para(s,width=505,size=11.5,x=45){
  let row=''
  for(const word of s.split(/\s+/)){
   const next=row?row+' '+word:word
   if(regular.widthOfTextAtSize(next,size)>width){text(row,x,y,size,regular,gray);y+=size+5;row=word}
   else row=next
  }
  text(row,x,y,size,regular,gray);y+=size+5
 }
 function link(label,url,x,t){
  text(label,x,t,10,bold,purple)
  const w=bold.widthOfTextAtSize(label,10)
  box(x,t+13,w,.55,purple)
  const ref=doc.context.register(doc.context.obj({Type:'Annot',Subtype:'Link',Rect:[x,842-t-15,x+w,842-t+2],Border:[0,0,0],A:{Type:'Action',S:'URI',URI:PDFString.of(url)}}))
  page.node.addAnnot(ref)
 }
 function start(title,subtitle){
  page=doc.addPage([595,842]);box(0,0,595,7,purple)
  text('SkinScope',45,32,16,bold,purple);text(date,550-regular.widthOfTextAtSize(date,11),35,11,regular,gray)
  box(45,65,505,1,line);text(title,45,83,26,bold)
  y=124;para(subtitle);y+=17
  box(45,788,505,1,line);text('For personal education only. No photo included.',45,800,10,regular,gray)
  text('Page '+doc.getPageCount(),505,800,10,bold,purple)
 }
 function section(s){text(s,45,y,14,bold);y+=23}
 start('Your skin scan',r.flagged+' of 5 regions showed a visible pattern. The count describes the photo, not the health of your skin.')
 box(45,y,505,28,lilac);text('PHOTO REGION',57,y+8,10,bold,purple);text('VISIBLE PATTERNS',245,y+8,10,bold,purple);y+=28
 for(const row of r.rows){
  text(row.num+'   '+row.title,57,y+9,11,bold);text(row.text,245,y+9,10.5,regular,gray)
  y+=32;box(45,y,505,.7,line)
 }
 y+=18
 if(r.ids.length)section('How to read the patterns')
 for(const id of r.ids){
  const [name,desc]=patterns[id];text(name,45,y,11,bold,purple);para(desc,383,11,167);y+=9
 }
 y+=6;section('Limits of this scan');para(limits,505,11)
 start('Daily care plan',r.chosen.length?'Based on your selections: '+r.chosen.map(i=>concerns[i][0]).join(', ')+'.':'No additional concerns selected. This is a general routine for adults.')
 for(const [i,[name,desc]] of r.steps.entries()){
  box(45,y,30,29,lilac);text('0'+(i+1),53,y+7,12,bold,purple)
  text(name,89,y,14,bold);y+=22;para(desc,461,11.5,89);y+=19
 }
 link('American Academy of Dermatology | Skin care order',routineSource,45,y);y+=32
 para('Introduce only one new product at a time. Stop if irritation develops. Ask a clinician before using acne treatments if pregnant, trying to conceive or breastfeeding.',505,11)
 for(let j=0;j<r.chosen.length;j+=3){
  start('Your selected concerns','You chose these topics yourself. Each guide links to the American Academy of Dermatology. Product examples are optional and may overlap.')
  for(const i of r.chosen.slice(j,j+3)){
   const [name,tip,ids,src]=concerns[i]
   section(name);para(tip);y+=6
   link('Read dermatology guide',aad+src,45,y);y+=25
   text('Product examples',45,y,10,bold,purple);y+=15
   para(ids.map(k=>products[k][0]).join('  /  '),505,10.5)
   y+=12;box(45,y,505,1,line);y+=18
  }
 }
 const items=[...new Set(r.chosen.flatMap(i=>concerns[i][2]))]
 if(items.length){
  start('Product finder','These links open searches in Indian stores. Compare the label, ingredients and seller before buying. Availability can change.')
  for(const i of items){
   const [name,desc]=products[i]
   section(name);para(desc);y+=7
   const temp=document.createElement('div');temp.innerHTML=product(i)
   temp.querySelectorAll('a').forEach((a,j)=>link(Object.keys(stores)[j],a.href,45+j*125,y))
   y+=30;box(45,y,505,1,line);y+=16
  }
  para('These are examples, not a prescription or a shopping list. Avoid combining several acne products. Skip exfoliating acids if your skin is irritated.',505,11)
 }
 return doc.save()
}
