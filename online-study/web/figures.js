// The model selects subjects and supplies data. The browser owns every drawing operation.
export const names={scene:'情境插图',bars:'柱状图',line:'折线图',formula:'分式',steps:'推演',flow:'关系图',shadow:'相似三角形'}
export function caption(v){
 if(v.parts)return v.parts[0]+' = ('+v.parts[1]+') ÷ ('+v.parts[2]+')'
 if(v.lines)return v.lines.join(' → ')
 if(v.type==='shadow')return v.labels[0]+'高 '+v.values[0]+v.unit+'，两者影长分别为 '+v.values.slice(1).join('、')+v.unit
 return v.labels.map((s,i)=>s+(v.values?' '+v.values[i]+v.unit:'')).join(v.type==='flow'?' → ':'　')
}
function icon(g,name,accent,pop,bg,ink){
 const path=(d,c=accent,w=0)=>{
   const p=new Path2D(d)
   if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke(p)}
   else{g.fillStyle=c;g.fill(p)}
 }
 const disc=(x,y,r,c=accent)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
 const person=c=>{disc(50,30,15,c);path('M22 86Q22 50 50 50T78 86Z',c)}
 const rays=()=>{for(let i=0;i<12;i++){g.rotate(Math.PI/6);path('M0 34V43',pop,5)}}
 g.lineJoin='round';g.lineCap='round'
 switch(name){
 case 'group':
   for(const dx of [-4,41]){g.save();g.translate(dx,11);g.scale(.63,.75);person(pop);g.restore()}
   person(accent);break
 case 'person':person(accent);break
 case 'school':
   path('M10 88V44H90V88Z');path('M31 88V35L50 19L69 35V88Z',pop)
   path('M40 88V68H60V88M50 23V5H72L64 11L72 17H50',ink);disc(50,45,10,bg)
   path('M50 40V45L55 48M20 55V61M80 55V61M20 72V78M80 72V78',ink,3);break
 case 'scale':
   path('M50 15V84M26 84H74M12 30L88 18',accent,6)
   path('M4 59L19 30L34 59M66 48L81 18L96 48',ink,3)
   path('M3 59H35Q19 90 3 59M65 48H97Q81 79 65 48',pop);break
 case 'calculator':
   path('M19 8H81V92H19Z');path('M27 17H73V36H27Z',bg)
   for(let i=0;i<9;i++)disc(35+15*(i%3),49+15*Math.floor(i/3),5,i%3===2?pop:bg)
   break
 case 'target':
   for(const [i,r] of [40,30,20,10].entries())disc(46,55,r,i%2?bg:accent)
   path('M46 55L88 12M73 12V27H88',pop,6);break
 case 'ball':
   disc(50,50,41,pop)
   path('M9 50H91M50 9V91M24 18Q55 50 24 82M76 18Q45 50 76 82',ink,3);break
 case 'tree':
   disc(31,46,22);disc(66,47,24);disc(48,27,24)
   path('M49 90V33M49 64L28 46M49 55L68 39',pop,6);break
 case 'sun':disc(50,50,26,pop);g.translate(50,50);rays();break
 case 'moon':path('M64 8A42 42 0 1 0 92 68A37 37 0 0 1 64 8',pop);disc(78,31,5);break
 case 'earth':
   disc(50,50,42);path('M15 32L30 18L48 24L42 39L28 41L47 51L57 57L39 82L34 58L21 51ZM65 23L81 33L89 53L76 46L68 61L59 42Z',bg);break
 case 'rocket':
   path('M40 55L12 63L7 82L31 73M54 64L41 93L63 88L70 55M26 73L13 92L37 81Z',pop)
   path('M22 59Q51 9 93 8Q93 51 48 82Z');disc(65,36,11,bg);disc(65,36,7,pop);break
 case 'mountain':
   disc(73,25,16,pop);path('M2 84L35 22L57 56L69 42L99 84Z')
   path('M25 48L35 29L49 51L37 45L33 52Z',bg);break
 case 'river':
   path('M0 40L23 13L54 40L68 25L99 40Z',pop)
   path('M25 42C115 54 -5 58 32 90H84C-15 66 134 48 25 42Z');break
 case 'cloud':disc(26,56,20);disc(47,42,26);disc(72,53,23);path('M25 55H72V76H25Z');break
 case 'drop':path('M50 6Q-11 86 50 92Q111 86 50 6');path('M31 61Q31 76 45 78',bg,5);break
 case 'leaf':path('M16 82Q-1 24 90 9Q91 94 16 82Z');path('M10 90L71 31M40 61H65M48 53V35',pop,4);break
 case 'atom':
   disc(50,50,8,pop);g.translate(50,50)
   for(let i=0;i<3;i++){g.rotate(Math.PI/3);path('M-44 0A44 16 0 1 0 44 0A44 16 0 1 0 -44 0',accent,3);disc(44,0,5,pop)}
   break
 case 'lamp':disc(50,39,31,pop);path('M38 72H62M41 82H59M44 90H56M50 65V46L39 35M50 46L61 35',accent,5);break
 case 'battery':path('M5 26H86V74H5ZM88 42H96V58H88',accent,5);path('M14 35H61V65H14Z',pop);break
 case 'lens':disc(42,41,34);disc(42,41,27,bg);path('M66 65L90 89',accent,10);path('M25 40Q26 27 41 24',pop,6);break
 case 'clock':disc(50,50,43);disc(50,50,37,bg);path('M50 24V50L72 60',ink,5);disc(50,50,5,pop);break
 case 'flag':path('M25 90V10',accent,7);path('M29 12Q46 1 66 12L91 15V55Q64 58 56 51L29 51Z',pop);break
 case 'book':
   path('M5 21Q31 18 50 30Q69 18 95 21V81Q66 79 50 89Q29 79 5 81Z')
   path('M50 32V85M15 37L39 42M15 50L39 55M61 42L85 37M61 55L85 50',bg,4)
   path('M69 23V54L76 47L83 54V21Z',pop);break
 default:throw Error('缺少插图')
 }
}
export function figure(v,colors,text){
 const [,bg,ink,accent,soft,pop]=colors
 const canvas=document.createElement('canvas')
 canvas.width=1160;canvas.height=632
 const g=canvas.getContext('2d')
 g.scale(2,2)
 const block=(x,y,w,h,c,r=0)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
 const line=(x,y,a,b,c,w=2)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()}
 const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
 const label=(s,x,y,w,h,size,c=ink,b=true)=>text(s,634+x,200+y,w,h,size,b,c,true)
 block(0,0,580,316,soft,18)
 block(22,22,7,23,accent)
 text(v.title,675,208,513,50,24,true,accent)
 line(22,62,558,62,accent+'44')
 const {type,labels,values,unit}=v
 if(type==='steps'){
   v.lines.forEach((s,i)=>{
     const y=75+78*i
     block(20,y,540,69,i===2?accent:bg,12)
     dot(54,y+34,17,i===2?bg:soft)
     label(i+1,38,y+15,32,38,21,accent)
     label(s,80,y+2,469,65,26,i===2?bg:ink)
   })
 }else if(type==='formula'){
   label(v.parts[0],8,128,143,108,32,accent)
   label('=',151,146,49,73,38)
   line(207,183,555,183,accent,4)
   label(v.parts[1],205,75,350,102,32)
   label(v.parts[2],205,190,350,104,32)
 }else if(type==='shadow'){
   const [h,a,b]=values
   const ratio=h/a
   const scale=Math.min(211,91/ratio)/Math.max(a,b)
   labels.forEach((name,i)=>{
     const center=146+i*273,w=values[i+1]*scale,dy=w*ratio,x=center-w/2
     const corner=Math.min(13,w/4,dy/4)
     line(x,213-corner,x+corner,213-corner,ink,1.5)
     line(x+corner,213-corner,x+corner,213,ink,1.5)
     line(x,213,x+w,213,ink,4)
     line(x,213,x,213-dy,accent,6)
     line(x,213-dy,x+w,213,pop,4)
     label(name+'高 '+(i?'?':h)+unit,center-131,65,262,55,23)
     label('影长 '+values[i+1]+unit,center-131,224,262,75,23,accent)
   })
 }else if(type==='scene'||type==='flow'){
   const n=labels.length,w=552/n
   labels.forEach((s,i)=>{
     const x=14+(i+.5)*w
     if(type==='scene'){
       dot(x,151,72,bg)
       g.save();g.translate(x-57,94);g.scale(1.14,1.14)
       icon(g,v.icons[i],accent,pop,bg,ink)
       g.restore()
       label(s,x-w/2+4,225,w-8,83,24)
     }else{
       block(x-74,103,148,165,i===2?accent:bg,16)
       label('0'+(i+1),x-64,111,128,42,23,i===2?bg:accent)
       label(s,x-70,157,140,100,25,i===2?bg:ink)
       if(i<2){line(x+79,185,x+105,185,accent,4);for(const dy of [-9,9])line(x+96,185+dy,x+105,185,accent,4)}
     }
   })
 }else if(type==='line'||type==='bars'){
   const low=Math.min(0,...values),high=Math.max(0,...values)
   const w=552/values.length,X=i=>14+(i+.5)*w,Y=v=>212-(v-low)/(high-low||1)*97
   line(25,Y(0),555,Y(0),ink+'77')
   values.forEach((v,i)=>{
     if(type==='line'&&i)line(X(i-1),Y(values[i-1]),X(i),Y(v),accent,4)
     if(type==='bars')block(X(i)-33,Math.min(Y(v),Y(0)),66,Math.abs(Y(v)-Y(0)),i%2?pop:accent,3)
   })
   values.forEach((v,i)=>{
     if(type==='line'){dot(X(i),Y(v),9,accent);dot(X(i),Y(v),5,bg)}
     const top=Y(v)+(v>=0?-50:10)
     block(X(i)-w/2+2,top,w-4,39,soft,6)
     label(v+unit,X(i)-w/2+2,top,w-4,39,23,accent)
     label(labels[i],X(i)-w/2+2,265,w-4,50,22)
   })
 }else throw Error('未知图形')
 return {canvas,x:634,y:200,w:580,h:316,altText:v.title+'，'+caption(v)}
}
