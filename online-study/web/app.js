import './style.css'
import {lesson,topics,writing} from './examples.js'
import {names,caption} from './figures.js'
import {preflight,themes,layout,deck,preview,editable,powerpoint} from './deck.js'
const $=id=>document.getElementById(id)
const mode=document.documentElement.dataset.mode
const isCourse=mode==='classroom'
const safe=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
const result=$('result')
let theme=0
function download(name,body,type){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(body instanceof Blob?body:new Blob([body],{type:type+';charset=utf-8'}))
 a.download=name
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),20000)
}
function hub(){
 document.querySelector('main').innerHTML=`
 <section class="welcome"><small>FENGZI　 /　 LEARNING STUDIO</small><h1>学习空间</h1>
 <p>带着一个问题走进课堂，或带着一篇初稿开始修改。</p></section>
 <div class="paths">
 <article class="panel"><div class="line"><small>01　 /　 CLASSROOM</small><span>讲解 · 练习 · 导出</span></div>
 <h2>互动课堂</h2><p>选择课题，从生活里的疑问出发，跟着例题逐步推演，再用一道新题检验理解。</p>
 <a href="/classroom/#example" class="cover" id="cover" aria-label="打开平均数里的反转示例课"></a>
 <div class="line"><a href="/classroom/" class="primary">设计一堂课　→</a><a href="/classroom/#example">看精选课例</a></div></article>
 <article class="panel writing"><div class="line"><small>02　 /　 WRITING</small><span>审题 · 论证 · 修改</span></div>
 <h2>AI 作文评分助手</h2><p>提交材料和习作，从四项评分回到具体段落，比较原句和改法，规划下一稿。</p>
 <a class="manuscript" href="/essay/#example"><small>校刊征文　 /　 高中议论文</small><h3>给那张计时表添一栏</h3>
 <p>合上电脑以后，你能回答几个<br>关于这份报告的问题？</p><em>“计时”之外，怎样衡量学习？</em></a>
 <div class="line"><a class="primary" href="/essay/">评阅我的作文　→</a><a href="/essay/#example">读高中样文</a></div></article></div>
 <p class="note">两个工具均使用 SenseNova。浏览精选示例不消耗额度，主动提交后才会调用模型。本站使用 HTTP，请勿输入个人信息或未公开材料。</p>`
 const paint=()=>preview($('cover'),layout(deck(lesson)[0],0,0,10))
 paint()
 document.fonts.onloadingdone=paint
}
function setup(){
 $('eyebrow').textContent=isCourse?'01　 /　 CLASSROOM':'02　 /　 WRITING'
 $('title').textContent=isCourse?'互动课堂':'AI 作文评分助手'
 $('sub').textContent=isCourse?'根据课题绘制插图、图表与推演。生成后复核知识和答案，逐页检查排版。':'从审题立意到段落改写，逐条核对原文与评分依据。'
 $('formTitle').textContent=isCourse?'设计一堂课':'提交习作'
 $('submit').textContent=isCourse?'生成我的课程　→':'开始评分　→'
 $('sample').textContent=isCourse?'填入选题':'填入高中样文'
 const select=(name,label,opts)=>'<label>'+label+'<select name="'+name+'">'+opts.map(x=>'<option>'+x+'</option>').join('')+'</select></label>'
 $('inputs').innerHTML=isCourse?
 '<label>精选选题<select id="topicChoices">'+topics.map((t,i)=>'<option value="'+i+'">'+['数学 · 平均数里的反转','语文 · 杜甫登高的时空','数学 · 一把尺子测城墙','物理 · 太空站里的失重'][i]+'</option>').join('')+'</select></label>'+
 '<label>课程主题<textarea name="topic" class="short" rows="2" placeholder="可以直接输入自己的课题" required minlength="2" maxlength="80"></textarea></label>'+
 select('level','学习对象',['高中生','初中生','小学生','大学生','成人初学者'])+
 '<label>学习目标与要求（选填）<textarea name="goal" rows="5" maxlength="400" placeholder="希望学生学完能解决什么问题？"></textarea></label>':
 select('kind','作文类型',['议论文','记叙文','说明文','散文','通用作文'])+
 '<label>材料及写作要求<textarea name="task" required rows="5" maxlength="600" placeholder="粘贴材料、写作对象、文体、字数等要求"></textarea></label><label>文章标题<input name="title" required maxlength="100" placeholder="输入自拟标题"></label><label>正文 <span id="count"></span><textarea name="essay" required minlength="50" maxlength="4000" rows="11" placeholder="按自然段换行，至少 50 字。请隐去姓名和学校。"></textarea></label>'
 const fields=$('form').elements
 const count=()=>{if(!isCourse)$('count').textContent=fields.essay.value.trim().length+' / 4000'}
 $('form').oninput=count
 count()
 function fill(){
   if([...$('inputs').querySelectorAll('input,textarea')].some(e=>e.value)&&!confirm('用示例替换当前输入？'))return
   const value=isCourse?topics[$('topicChoices').selectedIndex]:writing
   for(const [key,v] of Object.entries(value))fields.namedItem(key).value=v
   count()
 }
 $('sample').onclick=fill
 if(isCourse){
   $('topicChoices').onchange=fill
   course(lesson,true)
 }else{
   result.innerHTML='<small>精选样文　 /　 高中议论文</small><h2>'+writing.title+'</h2><blockquote>'+safe(writing.task)+'</blockquote><p class="note">阅读时想一想，第五段从“重复劳动”跳到“合理使用工具”，中间缺了哪一步？</p><button type="button" id="use" class="primary">用这篇文章试评　↑</button><div class="article">'+writing.essay.split('\n\n').map((p,i)=>'<p><b>'+(i+1)+'</b>'+safe(p)+'</p>').join('')+'</div>'
   $('use').onclick=()=>{fill();$('form').scrollIntoView()}
 }
 if(location.hash==='#example'){fill();result.scrollIntoView()}
 $('form').onsubmit=generate
}
function course(data,sample=false){
 let pos=0,response=-1
 let pages=deck(data)
 const last=pages.length-2
 let q=data.quiz
 result.innerHTML=`<div class="line"><small>${sample?'精选示范课 · 无需生成':'我的课堂 · SenseNova'}</small>
 <button id="edit">校订本页</button><button id="expand">放大演示　↗</button></div><h2>${safe(data.title)}</h2>
 <div class="swatches" role="group" aria-label="幻灯片风格">${themes.map(([name,bg,,color],k)=>'<button style="--tone:'+color+';--paper:'+bg+'" data-theme="'+k+'"><i></i>'+name+'</button>').join('')}</div>
 <div id="audit" role="status">${sample?'精选课例 · 预先编写':'AI 已复核知识、计算、答案与图文 · 10 页排版已检查'}</div>
 <div id="figures" aria-label="图解导航"></div>
 <div class="steps"></div><div id="slide"></div><div id="reader"></div>
 <div class="line pager"><button id="prev">← 上一页</button><button id="next" class="primary">下一页 →</button></div>
 <div id="talk"></div>
 <div class="exports"><button class="primary" id="pptx">下载 PPTX</button><button id="save">可编辑 HTML ↓</button><span role="status" id="exportStatus"></span></div>
 <p class="note">AI 复核仍可能出错，授课前请核对。PowerPoint 图形与文字分层，修改数字时请在本站校订以同步重绘。切换模板、下载和答题均不消耗额度。</p>
 <dialog id="editor"><form id="editorForm">
 <h2>校订课件</h2><p class="note">修改仅保留在当前页面。下载课件可保存修改。</p>
 <div id="edits"></div><p id="editError" role="alert"></p>
 <div class="line"><button type="button" id="cancel">取消</button><button class="primary">应用修改</button></div></form></dialog>
 <dialog id="theater"><div id="project"></div><div class="line"><button id="left">← 上一页</button><button id="close">退出演示</button><button id="right">下一页 →</button></div></dialog>`
 const nav=$('figures')
 const seen=new Set()
 pages.forEach((p,i)=>{
   const kind=p.visual?.type
   if(!kind||seen.has(kind))return
   seen.add(kind)
   const b=document.createElement('button')
   b.textContent=names[kind]+' · '+(i+1)
   b.onclick=()=>show(i)
   nav.append(b)
 })
 const modal=$('theater')
 const paint=()=>{
   const target=modal.open?'project':'slide'
   preview($(target),layout(pages[pos],theme,pos,pages.length))
   result.querySelectorAll('[data-theme]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.theme===theme)))
 }
 document.fonts.onloadingdone=paint
 function show(i){
   window.speechSynthesis?.cancel()
   pos=i
   const page=pages[i]
   const quiz=i===last
   result.querySelector('.steps').innerHTML=pages.map((p,k)=>'<button title="'+safe(p.title)+'" aria-pressed="'+(i===k)+'">'+p.stage+'</button>').join('')
   result.querySelectorAll('.steps button').forEach((b,k)=>b.onclick=()=>show(k))
   paint()
   $('reader').innerHTML=quiz?'<div class="quiz"><h3>'+safe(q.question)+'</h3>'+q.options.map((x,k)=>'<button aria-pressed="'+(response===k)+'">'+String.fromCharCode(65+k)+'　'+safe(x)+'</button>').join('')+'<div role="status">'+(response<0?'选择一项查看解析。':'<h3>'+(response===q.answerIndex?'答对了！':'正确答案为 '+String.fromCharCode(65+q.answerIndex))+'</h3><p>'+safe(q.explanation)+'</p>')+'</div></div>':
    '<div class="readable"><b>'+safe(page.title)+'</b>'+page.points.map(s=>'<p>'+safe(s)+'</p>').join('')+(page.visual?'<b>'+safe(page.visual.title)+'</b><p>'+safe(caption(page.visual))+'</p>':'')+(page.takeaway?'<strong>'+safe(page.takeaway)+'</strong>':'')+'</div>'
   result.querySelectorAll('.quiz button').forEach((b,k)=>b.onclick=()=>{response=k;show(last)})
   $('prev').disabled=$('left').disabled=i===0
   $('right').textContent=$('next').textContent=i===pages.length-1?'回到开头':i===last-1?'开始测验':quiz?'查看解析':'下一页 →'
   $('talk').innerHTML=quiz?'':'<div class="line"><h3>讲者备注</h3><button id="speak">朗读讲稿</button></div><p>'+safe(page.speech)+'</p>'
   if(!quiz)$('speak').onclick=()=>{
     const button=$('speak'),synth=window.speechSynthesis
     if(!synth){button.textContent='设备暂不支持朗读';return}
     if(synth.speaking){synth.cancel();button.textContent='朗读讲稿';return}
     const voice=new SpeechSynthesisUtterance(page.speech)
     voice.lang='zh-CN'
     button.textContent='停止朗读'
     voice.onend=()=>button.textContent='朗读讲稿'
     voice.onerror=()=>button.textContent='重试朗读'
     synth.speak(voice)
   }
 }
 const editor=$('editor')
 $('edit').onclick=()=>{
   const fields=[]
   const item=pages[pos]
   const add=(name,label,value,limit)=>fields.push('<label>'+label+'<textarea required class="short" rows="'+(limit>300?5:2)+'" name="'+name+'" maxlength="'+limit+'">'+safe(value)+'</textarea></label>')
   if(!pos){
     add('title','课程名称',data.title,100)
     add('question','贯穿问题',data.question,160)
   }else if(pos>=last){
     add('question','独立练习',q.question,250)
     q.options.forEach((s,i)=>add('o'+i,'选项 '+'ABCD'[i],s,180))
     fields.push('<label>正确选项<select name="answer">'+q.options.map((_,i)=>'<option value="'+i+'" '+(i===q.answerIndex?'selected':'')+'>'+'ABCD'[i]+'</option>').join('')+'</select></label>')
     add('explanation','答案解析',q.explanation,600)
   }else{
     add('title','本页标题',item.title,55)
     item.points.forEach((s,i)=>add('p'+i,'要点 '+(i+1),s,160))
     add('takeaway','关键关系或思考题',item.takeaway,100)
     add('speech','讲者备注',item.speech,600)
     const chart=item.visual
     if(chart){
       add('figTitle',names[chart.type]+'标题',chart.title,22)
       if(chart.unit)add('unit','单位',chart.unit,7)
       for(const [key,label,limit] of [['labels','标签',12],['values','数值',12],['parts','分式',28],['lines','推演',42]]){
         chart[key]?.forEach((t,i)=>add(key+i,key==='parts'?['结果名','分子','分母'][i]:
           key==='values'&&chart.type==='shadow'?['参照物高度','参照物影长','待测物影长'][i]:label+(i+1),t,limit))
       }
     }
   }
   $('edits').innerHTML=fields.join('')
   $('editError').textContent=''
   editor.showModal()
 }
 $('cancel').onclick=()=>editor.close()
 $('editorForm').onsubmit=e=>{
   e.preventDefault()
   const v=Object.fromEntries([...new FormData(e.target)].map(([k,value])=>[k,value.trim()]))
   if(Object.values(v).some(value=>!value)){$('editError').textContent='请补全内容。';return}
   const next=JSON.parse(JSON.stringify(data))
   if(!pos){
     Object.assign(next,v)
   }else if(pos>=last){
     const options=q.options.map((_,i)=>v['o'+i])
     if(new Set(options).size!==options.length){$('editError').textContent='选项不能重复。';return}
     Object.assign(next.quiz,{question:v.question,explanation:v.explanation,answerIndex:+v.answer,options})
   }else{
     const item=next.slides[pos-1]
     Object.assign(item,{title:v.title,points:item.points.map((_,i)=>v['p'+i]),takeaway:v.takeaway,speech:v.speech})
     const chart=item.visual
     if(chart){
       chart.title=v.figTitle
       if(chart.unit)chart.unit=v.unit
       for(const k of ['labels','parts','lines','values']){
         if(chart[k])chart[k]=chart[k].map((_,i)=>k==='values'?Number(v[k+i]):v[k+i])
       }
       if(chart.values?.some(n=>!Number.isFinite(n)||Math.abs(n)>1000000||(chart.type==='shadow'&&n<=0))||
          (chart.parts&&Number(chart.parts[2])===0)){
         $('editError').textContent='请检查数值、影长与分母。';return
       }
     }
   }
   try{preflight(next,theme)}catch(err){$('editError').textContent=err.message;return}
   delete next.audit
   data=next
   q=data.quiz
   response=-1
   result.querySelector('h2').textContent=data.title
   $('audit').textContent='手动校订 · 已检查排版，修改内容未经 AI 复核'
   pages=deck(data)
   editor.close()
   show(pos)
   $('exportStatus').textContent='已更新，记得重新下载'
 }
 $('expand').onclick=()=>{modal.showModal();paint()}
 $('close').onclick=()=>modal.close()
 modal.onclose=paint
 modal.onkeydown=e=>{
   if(e.key==='ArrowRight')$('right').click()
   if(e.key==='ArrowLeft')$('left').click()
 }
 $('prev').onclick=$('left').onclick=()=>show(Math.max(0,pos-1))
 $('next').onclick=$('right').onclick=()=>show((pos+1)%pages.length)
 result.querySelectorAll('[data-theme]').forEach(b=>b.onclick=()=>{theme=+b.dataset.theme;paint()})
 $('save').onclick=()=>{
   try{download('我的课堂.html',editable(data,theme),'text/html')}
   catch{$('exportStatus').textContent='未通过排版检查，请缩短文字。'}
 }
 $('pptx').onclick=async()=>{
   const btn=$('pptx'),msg=$('exportStatus')
   btn.disabled=true
   msg.textContent='正在排版…'
   try{download('我的课堂.pptx',await powerpoint(data,theme));msg.textContent='已生成 '+pages.length+' 页'}
   catch{msg.textContent='导出失败，请重试或使用 HTML。'}
   finally{btn.disabled=false}
 }
 show(0)
}
function essay(data,values){
 const scores=data.scores,rev=data.better_version
 const dimensions=[['遣词造句','vocabulary',10],['逻辑结构','logic',20],['内容论证','content',20],['风格语气','style',10]]
 const lines=dimensions.map(([label,key,max])=>'<div class="metric"><span>'+label+'</span><progress max="'+max+'" value="'+scores[key]+'"></progress><b>'+scores[key]+' / '+max+'</b></div>').join('')
 const reasons=dimensions.map(([label,key,max])=>{
   const item=data.basis[key]
   return '<div class="criterion"><h3>'+label+'　'+scores[key]+' / '+max+'</h3>'+(item.quote?'<blockquote>第 '+item.paragraph+' 段　「'+safe(item.quote)+'」</blockquote>':'<p>未匹配到逐字引文，请对照原文复核。</p>')+'<p>'+safe(item.reason)+'</p></div>'
 }).join('')
 result.innerHTML='<div class="line"><small>评阅报告 · AI 参考分</small><button id="save">保存报告 ↓</button></div><h2>'+safe(values.title)+'</h2><p class="note">'+safe(values.kind)+' · 正文 '+values.essay.replace(/\s/g,'').length+' 个非空白字符 · 段号按非空行计</p><div class="scores"><div class="total">'+scores.total+'<small> / 60</small></div><div>'+lines+'</div></div>'+
 '<h3>审题与立意</h3><p>'+safe(data.review)+'</p><h3>行文脉络</h3><p>'+safe(data.structure)+'</p><h3>值得保留的写法</h3><p>'+safe(data.highlights)+'</p><h2 class="section">四项评分依据</h2>'+reasons+
 (data.corrections.length?'<h2 class="section">逐句批注</h2>'+data.corrections.map(row=>'<div class="fix"><small>第 '+row.paragraph+' 段 · 原句</small><p>'+safe(row.original)+'</p><strong>建议　'+safe(row.correction)+'</strong><p>'+safe(row.reason)+'</p></div>').join(''):'')+
 (data.unmatched?'<p class="note">已隐藏 '+data.unmatched+' 条无法在原文逐字定位的批注。</p>':'')+
 '<h2 class="section">段落对照 · 第 '+rev.paragraph+' 段</h2><div class="compare"><div><small>原段落</small><p>'+safe(rev.original_paragraph)+'</p></div><div><small>改写建议</small><p>'+safe(rev.rewritten_paragraph)+'</p></div></div><p>'+safe(rev.improvement_notes)+'</p><h2 class="section">下一稿的修改顺序</h2><ol>'+data.suggestions.map(t=>'<li>'+safe(t)+'</li>').join('')+'</ol>'
 $('save').onclick=()=>download('作文评阅报告.txt',result.innerText.replace('保存报告 ↓','')+'\n\n写作要求\n'+values.task+'\n\n原文\n'+values.essay,'text/plain')
}
async function generate(e){
 e.preventDefault()
 if($('editor')?.open)return
 window.speechSynthesis?.cancel()
 const values=Object.fromEntries(new FormData(e.target))
 const status=$('status')
 const controls=[...e.target.elements]
 if(isCourse){controls.push($('edit'))}
 controls.forEach(x=>x.disabled=true)
 const start=Date.now()
 const wait=()=>status.textContent='SenseNova 正在'+(isCourse?'备课与复核，全部通过后展示':'评阅')+' · '+Math.floor((Date.now()-start)/1000)+' 秒'
 wait()
 const timer=setInterval(wait,1000)
 status.className=''
 try{
   const r=await fetch('./api/generate',{method:'POST',headers:{'Content-Type':'application/json','X-Study':'1'},body:JSON.stringify(values),signal:AbortSignal.timeout(144000)})
   const payload=await r.json()
   if(!r.ok){status.textContent=payload.detail||'请稍后重试';status.className='error';return}
   if(isCourse){
     const {audit}=payload.result
     if(audit?.approved!==true||!['knowledge','calculation','quiz','visuals','layout','encoding'].every(k=>audit.checks?.includes(k))){
       status.className='error';status.textContent='审核记录不完整，未展示本次课件。';return
     }
     await document.fonts.ready
     try{preflight(payload.result,theme)}catch(err){
       status.className='error';status.textContent=err.message+'。未展示本次课件，请精简要求后重试。';return
     }
     course(payload.result)
   }
   else essay(payload.result,values)
   status.textContent='已生成 · '+((Date.now()-start)/1000).toFixed(1)+' 秒'
   result.focus({preventScroll:true})
   result.scrollIntoView({block:'start'})
 }catch{
   status.className='error'
   status.textContent='本次生成未完成。请检查网络并重试，输入仍保留。'
 }finally{
   clearInterval(timer)
   controls.forEach(x=>x.disabled=false)
 }
}
if(mode==='study')hub();else setup()
