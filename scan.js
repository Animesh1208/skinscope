let detector
function loadScript(src){
 return new Promise((ok,fail)=>{
 const s=document.createElement('script'); s.src=src;s.onload=ok;s.onerror=fail;document.head.append(s)
 })
}
async function scan(canvas){
 if(!detector){
 await Promise.all(['vision','data0','data1','data2','data3'].map(n=>loadScript('vendor/'+n+'.js')))
 const [binary,weights]=window.skinData.join('').split('|')
 detector=await vision.FaceLandmarker.createFromOptions({
 wasmLoaderPath:'vendor/vision_wasm_internal.js',wasmBinaryPath:binary
 },{baseOptions:{modelAssetBuffer:Uint8Array.from(atob(weights),c=>c.charCodeAt(0))},numFaces:2})
 window.skinData=null
 }
 const faces=detector.detect(canvas).faceLandmarks
 if(faces.length!==1)throw Error(faces.length?'Use a photo with only one face.':'No face found. Try a clear, front-facing photo.')
 const p=faces[0],W=canvas.width,H=canvas.height
 const w=(p[454].x-p[234].x)*W,h=(p[152].y-p[10].y)*H
 if(w<190||h<220||Math.abs(p[1].x-(p[454].x+p[234].x)/2)*W>w*.15||[10,152,454,234].some(i=>[p[i].x,p[i].y].some(x=>x<0||x>1)))throw Error('Move closer and face the camera with your whole face in frame.')
 const data=canvas.getContext('2d').getImageData(0,0,W,H).data
 const results=[],zones=[['Forehead',151,.19,.059],['Left of photo',205,.085,.07],['Right of photo',425,.085,.07],['Nose',5,.058,.055],['Chin',175,.09,.031]]
 let light=0,count=0
 // Compare small patches to a surrounding ring to reduce the effect of overall skin tone.
 for(const [name,i,rx,ry] of zones){
 const X=Math.round(p[i].x*W),Y=Math.round(p[i].y*H),step=Math.max(1,Math.round(w/420))
 const hits={}; let n=0,dots=0,usable=0
 function pixel(x,y){
 let k=4*(y*W+x),r=data[k],g=data[k+1],b=data[k+2]
 return [.3*r+.59*g+.11*b,(r-g)/(r+g+32)]
 }
 function ring(x,y,r){
 let a=0,b=0
 for(let j=0;j<8;j++){
 const [l,c]=pixel(x+Math.round(r*Math.cos(j*Math.PI/4)),y+Math.round(r*Math.sin(j*Math.PI/4)))
 a+=l/8;b+=c/8
 }
 return [a,b]
 }
 function hit(id,x,y,score){
 if(!hits[id]||score>hits[id].score)hits[id]={name,x:x/W*100,y:y/H*100,score}
 }
 for(let dy=-Math.floor(h*ry);dy<=h*ry;dy+=step)for(let dx=-Math.floor(w*rx);dx<=w*rx;dx+=step){
 if((dx/(w*rx))**2+(dy/(h*ry))**2>1)continue
 const x=X+dx,y=Y+dy
 if(Math.min(x,y,W-x,H-y)<step*14)continue
 const [l,c]=pixel(x,y),[near,red]=ring(x,y,step*2),[far,base]=ring(x,y,step*10)
 light+=l;count++;n++
 if(l<35||l>246)continue
 usable++
 if(near-l>16&&far-l>20)dots++
 if(red-base>.046&&c-base>.04&&far-near>4)hit(0,x,y,red-base)
 else if(far-near>24&&far-l>22&&Math.abs(red-base)<.04)hit(2,x,y,far-near)
 if(red-base>.032&&c-base>.025&&far-near<=4)hit(4,x,y,red-base)
 }
 if(n>100&&dots/n>.009)hit(name==='Nose'?1:5,X,Y,dots/n)
 const limited=usable<100||usable<n*.75
 results.push({name,limited,hits:limited?[]:Object.keys(hits).map(id=>({...hits[id],id})).sort((a,b)=>b.score-a.score)})
 }
 if(!count||light/count<49||light/count>232)throw Error('Try even daylight without deep shadows or glare.')
 return results
}
