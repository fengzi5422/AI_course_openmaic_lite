import {figure} from './figures.js'
import {buildEditableHtml} from '../course/lib/export/html'
export const themes=[
 ['明朗教育','#f2f6f0','#173b38','#066959','#dcece2','#f1b444'],
 ['水墨山岚','#f6f4ea','#193a3b','#94402b','#e5e9de','#ce6145'],
 ['星际科幻','#0c1a35','#f0f7ff','#6ce8dc','#162e4c','#9d98ff'],
 ['复古印刷','#fff2d9','#4c3023','#963a22','#f3dfb9','#e67a42']
]
export function deck(data){
 const q=data.quiz
 return [{stage:'开课',title:data.title,takeaway:data.question,points:[],speech:data.question},
   ...data.slides,
   {stage:'独立练习',title:q.question,points:q.options.map((s,i)=>'ABCD'[i]+'　'+s),speech:'请先独立完成。下一页揭晓答案。'},
   {stage:'答案与解析',title:'正确选项　'+'ABCD'[q.answerIndex],points:[q.options[q.answerIndex],q.explanation],takeaway:data.question,speech:q.explanation}]
}
const number=n=>String(n).padStart(2,'0')
// Artwork uses the same 1280 × 720 coordinates in the browser, HTML and PowerPoint.
export function layout(page,theme,index,total){
 const [,bg,ink,accent,soft,pop]=themes[theme]
 const canvas=document.createElement('canvas')
 canvas.width=1280;canvas.height=720
 const g=canvas.getContext('2d')
 const boxes=[]
 let panel
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const line=(x,y,a,b,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()}
 const circle=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()}
 function path(d,c,stroke=0){
   const p=new Path2D(d)
   if(stroke){g.lineWidth=stroke;g.strokeStyle=c;g.stroke(p)}
   else{g.fillStyle=c;g.fill(p)}
 }
 function text(content,x,y,w,h,max,bold=false,color=ink,center=false){
   const raw=String(content).replace(/\s+/g,' ').trim()
   // Break at token boundaries. A displayed 6400 must never become 640 and 0.
   const tokens=raw.match(/(?:\d+(?:\.\d+)?(?:[eE][+−-]?\d+)?(?:[％%]|厘米|千米|小时|分钟|[米人分秒次个元度])?|[A-Za-z]+|.)[，。？！、：；）”》,.)]*/gu)||[]
   let size=max,lines=[]
   for(;size>=18;size--){
     g.font=(bold?'700 ':'400 ')+size+'px "Microsoft YaHei","Noto Sans SC Variable",sans-serif'
     let s=''
     lines=[]
     for(const token of tokens){
       if(s&&g.measureText(s+token).width>w*.935){lines.push(s.trim());s=''}
       s+=token
     }
     if(s.trim())lines.push(s.trim())
     if(lines.length*size*1.37>h||lines.some(t=>g.measureText(t).width>w*.99))continue
     if(lines.length>1&&size>Math.max(18,max-5)&&g.measureText(lines[lines.length-1]).width<w*.21)continue
     break
   }
   if(!raw||size<18||/[\u0000-\u001f\ufffd\u25a1]/u.test(raw))throw Error('文字过长或包含异常字符')
   const top=y+(h-lines.length*size*1.35)/2
   boxes.push({type:'text',id:'t'+boxes.length,content:lines.join('\n'),x,y:top,w,h:lines.length*size*1.35,fontSize:size,color,bold,center})
 }
 rect(0,0,1280,720,bg)
 g.save()
 const hero=index===0
 if(!hero){g.beginPath();g.rect(994,0,286,page.visual?195:235);g.clip();g.translate(800,-2);g.scale(.34,.34)}
 if(theme===0){
   circle(1035,354,212,'#d8e9df')
   for(let x=825;x<1250;x+=24)for(let y=145;y<560;y+=24)circle(x,y,1.7,'#47887255')
   circle(925,211,73,pop)
   path('M1026 322 Q954 266 816 281 L830 476 Q946 462 1033 509 L1234 441 L1222 247 Q1111 240 1026 322Z',accent)
   path('M1030 310 Q952 251 826 263 L844 449 Q948 433 1033 491Z','#fffdf3')
   path('M1030 310 Q1114 224 1212 225 L1219 422 Q1121 415 1033 491Z','#fff8dc')
   for(let y=0;y<4;y++){
     path('M862 '+(306+y*31)+' q70 -8 133 23','#9ab9aa',4)
     path('M1060 '+(328+y*32)+' q52 -51 123 -57','#b6ac8c',4)
   }
   path('M1109 278 L1170 113 L1203 125 L1142 290 L1111 317Z','#ed9269')
   path('M1111 317 L1109 278 L1142 290Z','#72402e')
 }else if(theme===1){
   circle(1063,176,73,pop)
   for(let n=0;n<5;n++){
     const y=344+61*n
     const wash=g.createLinearGradient(0,y-160,0,y+110)
     wash.addColorStop(0,['#aac0b9','#93a9a6','#678d88','#396863','#204843'][n])
     wash.addColorStop(1,bg)
     g.beginPath();g.moveTo(620,y+110)
     for(let x=620;x<1310;x+=3){
       const t=(x-620)/680
       const ridge=155*Math.sin(x*.012+n*3)+62*Math.cos(x*.026+n)+9*Math.sin(x*.19)
       g.lineTo(x,y+80-(188+ridge)*t)
     }
     g.lineTo(1310,y+110);g.fillStyle=wash;g.fill()
   }
   for(let i=0;i<6;i++){
     const x=819+i*38,y=239-i*14+Math.sin(i)*20
     path('M'+x+' '+y+' q10 -2 18 8 q5 -11 15 -14',ink,2.6)
   }
   for(let i=0;i<20;i++)line(807+(i*83)%372,547+6*i,851+(i*83)%372,547+6*i,'#69878765')
 }else if(theme===2){
   for(let i=0;i<145;i++)circle(773+(i*157)%507,35+(i*i*31)%640,1+i%2,'#a9cbdf88')
   const glow=g.createRadialGradient(957,250,2,1040,360,175)
   glow.addColorStop(0,accent);glow.addColorStop(.52,'#405eaa');glow.addColorStop(1,'#132343')
   circle(1040,350,160,glow)
   for(let i=0;i<4;i++){
     g.beginPath();g.ellipse(1040,350,250+i*7,56+i*8,-.58,0,Math.PI*2)
     g.strokeStyle=i===1?accent:pop+'88';g.lineWidth=2;g.stroke()
   }
   circle(835,516,12,accent);circle(1143,131,25,pop)
 }else{
   g.save();g.beginPath();g.arc(1030,350,208,0,Math.PI*2);g.clip()
   rect(800,100,465,520,pop);circle(1020,290,100,'#fff2bf')
   path('M780 475 L940 302 L1025 388 L1116 253 L1290 430 V600 H780Z','#b24e32')
   path('M780 491 L935 375 L1070 446 L1238 355 V590 H780Z','#32665e')
   for(let y=140;y<577;y+=9)line(800,y,1280,y,bg+'88',2)
   g.restore()
   line(826,580,1235,580,ink,2);line(826,590,1235,590,ink)
 }
 g.restore()
 rect(66,56,12,22,accent)
 text('学习空间   /   '+page.stage,94,43,580,45,23,true,accent)
 text(number(index+1)+'  /  '+number(total),hero?1082:844,43,145,45,22,true,accent)
 if(hero){
   text(page.title,66,142,715,201,75,true)
   rect(68,374,78,7,pop)
   text(page.takeaway,66,392,670,144,35)
   text('提出问题     /     寻找证据     /     迁移应用',66,605,795,60,24,true,accent)
 }else{
   text(page.title,65,100,811,page.visual?94:126,47,true)
   const bottom=page.takeaway?520:647
   const step=(bottom-240)/page.points.length
   if(page.visual){
     page.points.forEach((item,k)=>{
       const row=300/page.points.length,y=207+k*row
       rect(66,y+10,6,row-26,k?pop:accent)
       text(item,94,y,512,row-8,31)
     })
     panel=figure(page.visual,themes[theme],text)
   }else if([2,5,6].includes(index)&&page.points.length===2){
     page.points.forEach((item,k)=>{
       const x=66+k*585
       rect(x,242,562,268,soft)
       rect(x,242,562,6,k?pop:accent)
       text(number(k+1),x+30,262,130,45,28,true,accent)
       text(item,x+30,310,505,177,33)
     })
   }else for(const [k,item] of page.points.entries()){
     const y=240+k*step
     rect(66,y,5,step-16,k===0?accent:pop)
     if(index!==total-2)text(number(k+1),94,y,65,step-16,25,true,accent)
     text(item,index===total-2?98:162,y,1010,step-16,34)
   }
   if(page.takeaway){
     rect(66,536,1148,119,soft)
     text(page.takeaway,94,539,1090,113,31,true,accent)
   }
 }
 rect(0,711,1280*(index+1)/total,9,accent)
 for(const [i,b] of boxes.entries()){
   if(b.x<0||b.y<0||b.x+b.w>1280||b.y+b.h>710||boxes.slice(0,i).some(a=>
     a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h))throw Error('文字重叠或超出页面')
 }
 return {canvas,boxes,panel}
}
export function preflight(data,theme){
 const pages=deck(data)
 if(pages.length!==10)throw Error('页面不完整')
 pages.forEach((p,i)=>{
   try{
     const {canvas,panel}=layout(p,theme,i,pages.length)
     canvas.width=0
     if(panel)panel.canvas.width=0
   }catch(err){throw Error('第 '+(i+1)+' 页未通过排版检查，'+err.message)}
 })

}
export function preview(el,frame){
 const {canvas,boxes,panel}=frame
 const g=canvas.getContext('2d')
 if(panel)g.drawImage(panel.canvas,panel.x,panel.y,panel.w,panel.h)
 g.textBaseline='middle'
 for(const b of boxes){
   g.textAlign=b.center?'center':'left'
   g.fillStyle=b.color
   g.font=(b.bold?'700 ':'400 ')+b.fontSize+'px "Microsoft YaHei","Noto Sans SC Variable",sans-serif'
   b.content.split('\n').forEach((s,i)=>g.fillText(s,b.x+(b.center?b.w/2:0),b.y+(i+.5)*b.fontSize*1.35,b.w))
 }
 canvas.setAttribute('role','img')
 canvas.setAttribute('aria-label',boxes.map(b=>b.content).join('。'))
 el.replaceChildren(canvas)
}
export function editable(data,theme){
 const pages=deck(data)
 const scenes=pages.map((p,i)=>{
   const {canvas,boxes,panel}=layout(p,theme,i,pages.length)
   const art={type:'image',id:'art',x:0,y:0,w:1280,h:720,src:canvas.toDataURL()}
   const illustration=panel?[{...panel,type:'image',id:'figure',src:panel.canvas.toDataURL()}]:[]
   return {id:'slide'+i,title:p.title,actions:[{type:'speech',text:p.speech}],content:{kind:'slide',elements:[art,...illustration,...boxes]}}
 })
 return buildEditableHtml({title:data.title,scenes,theme:'ivory'})
   .replaceAll('contenteditable="true"','contenteditable="plaintext-only"')
   .replace('.el { position:', '.el {white-space:pre-line;line-height:1.35;overflow-wrap:anywhere;position:')
}
let loading
export async function powerpoint(data,theme){
 if(!loading)loading=new Promise((resolve,reject)=>{
   const script=document.createElement('script')
   script.src='./pptx.js'
   script.onload=resolve
   script.onerror=()=>{loading=null;reject(Error('PowerPoint'))}
   document.head.append(script)
 })
 await loading
 const ppt=new window.PptxGenJS()
 ppt.layout='LAYOUT_WIDE'
 ppt.author='Fengzi 学习空间'
 ppt.title=data.title
 const pages=deck(data)
 for(const [i,p] of pages.entries()){
   const slide=ppt.addSlide()
   const {canvas,boxes,panel}=layout(p,theme,i,pages.length)
   slide.background={data:canvas.toDataURL()}
   if(panel)slide.addImage({data:panel.canvas.toDataURL(),x:panel.x/96,y:panel.y/96,w:panel.w/96,h:panel.h/96,altText:panel.altText})
   for(const b of boxes){
     slide.addText(b.content,{x:b.x/96,y:b.y/96,w:b.w/96,h:b.h/96,
       fontFace:'Microsoft YaHei',fontSize:b.fontSize*.72,bold:b.bold,color:b.color.slice(1),
       margin:0,align:b.center?'center':'left',valign:'middle',fit:'shrink',paraSpaceAfter:0,lang:'zh-CN'})
   }
   slide.addNotes(p.speech)
 }
 const bytes=await ppt.write({outputType:'blob',compression:true})
 return bytes
}
