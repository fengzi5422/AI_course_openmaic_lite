import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'

const tools = path.resolve(process.env.TEST_TOOLS || '../tools')
const require = createRequire(path.join(tools, 'package.json'))
const {default: puppeteer} = await import(pathToFileURL(require.resolve('puppeteer-core')))
const base = new URL(process.argv[2])
const dir = path.resolve(process.argv[3])
fs.mkdirSync(dir,{recursive:true})
const browser=await puppeteer.launch({executablePath:process.env.CHROME_BIN||tools+'/chromium',
  pipe:true,headless:true,timeout:30000,
  env:{PATH:process.env.PATH,LANG:'C.UTF-8',HOME:tools,LD_LIBRARY_PATH:tools+'/lib'},
  args:['--disable-background-networking','--no-proxy-server','--disable-gpu','--disable-dev-shm-usage']})
const page=await browser.newPage()
const fonts=tools+'/node_modules/@fontsource-variable/noto-sans-sc'
let errors=[],audioRequests=0,replay
const pause=ms=>new Promise(r=>setTimeout(r,ms))
const click=async s=>{await page.waitForSelector(s,{visible:true});await page.click(s);await pause(240)}
const shown=s=>page.waitForFunction(s=>document.body.innerText.includes(s),{},s)
const key=async s=>{await page.keyboard.press(s);await pause(200)}
const shot=async name=>{
  await page.mouse.move(0,0)
  await pause(450)
  await page.evaluate(()=>document.fonts.ready)
  const m=await page.evaluate(()=>[window.innerWidth,document.documentElement.scrollWidth,
    ...Array.from(document.querySelectorAll('dialog[open],.result,.entry,.paths')).map(x=>x.scrollWidth-x.clientWidth)])
  assert.ok(m[1]<=m[0]+1 && m.slice(2).every(n=>n<2),name+' overflow '+m)
  if (!process.env.QUICK) await page.screenshot({path:path.join(dir,name+'.png')})
  console.log(name,m.join(' '))
}
async function open(width){
  await page.setViewport({width,height:width>768?940:844})
  await page.goto(base.href,{waitUntil:'load'})
  await page.addStyleTag({url:base.origin+'/local-font/index.css'})
  await page.waitForSelector('.card')
  assert.equal(await page.$$eval('.card',a=>a.length),2)
  assert.equal(await page.$('audio'),null)
}
try{
  page.setDefaultTimeout(60000)
  page.on('pageerror',e=>errors.push(e.message))
  await page.setRequestInterception(true)
  page.on('request',async req=>{
    const url=new URL(req.url())
    if(['blob:','data:'].includes(url.protocol))return req.continue()
    if(url.origin!==base.origin)return req.abort()
    if(process.env.REPLAY&&url.pathname.endsWith('/api/generate')){
      if(!replay)return req.abort()
      return req.respond({contentType:'application/json',body:JSON.stringify(replay)})
    }
    if(url.pathname.endsWith('.wav'))audioRequests++
    if(!url.pathname.startsWith('/local-font/'))return req.continue()
    const file=path.resolve(fonts,url.pathname.slice(12))
    if(!file.startsWith(fonts+'/')||!fs.existsSync(file))return req.abort()
    const css=file.endsWith('.css')
    const body=css ? fs.readFileSync(file,'utf8')+'\n:root,button,input,textarea,select{font-family:Outfit,"Noto Sans SC Variable",sans-serif!important}' : fs.readFileSync(file)
    return req.respond({body,contentType:css?'text/css':'font/woff2'})
  })
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}])
  const client=await page.createCDPSession()
  await client.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dir})
  const visit=async (route,width=1440)=>{
    await page.setViewport({width,height:width>800?1050:852})
    await page.goto(new URL(route,base).href,{waitUntil:'load'})
    await page.addStyleTag({url:base.origin+'/local-font/index.css'})
    if(route==='classroom/'){
      const {lesson}=await import('../web/examples.js')
      await page.evaluate(str=>document.fonts.load('16px "Noto Sans SC Variable"',str).then(()=>true),JSON.stringify(lesson))
    }
    await page.waitForSelector('h1')
  }
  async function getFile(name){
    const file=path.join(dir,name)
    await page.waitForFunction(()=>true)
    for(let i=0;i<300&&!fs.existsSync(file);i++)await pause(400)
    assert.ok(fs.existsSync(file),name+' missing')
    return file
  }
  async function visuals(prefix){
    for(let i=2;i<=8;i++){
      await click('.steps button:nth-child('+i+')')
      const png=await page.$eval('#slide canvas',el=>el.toDataURL().split(',')[1])
      fs.writeFileSync(path.join(dir,prefix+'-'+i+'.png'),Buffer.from(png,'base64'))
    }
    await click('.steps button:first-child')
  }
  const submit=async(mode)=>{
    const request=page.waitForResponse(r=>r.url().endsWith('/api/generate'),{timeout:150000})
    await click('#submit')
    const r=await request
    const body=await r.json()
    console.log(mode,r.status(),body.model||body.detail)
    assert.equal(r.status(),200)
    assert.equal(body.model,'sensenova-6.8-flash-lite')
    fs.writeFileSync(path.join(dir,mode+'.json'),JSON.stringify(body.result,null,2))
    await page.waitForFunction(()=>!document.getElementById('submit').disabled)
    if(mode==='classroom'){
      assert.equal(body.result.audit.approved,true)
      assert.ok((await page.$eval('#audit',el=>el.textContent)).includes('AI 已复核'))
      assert.equal(body.result.slides[3].visual.type,'steps')
      await page.evaluate(str=>document.fonts.load('16px "Noto Sans SC Variable"',str).then(()=>true),JSON.stringify(body.result))
      await visuals('live')
    }
    return body.result
  }
  if(process.env.REPLAY){
    const original=JSON.parse(fs.readFileSync(process.env.REPLAY,'utf8'))
    assert.ok(original.result?.audit?.approved)
    await visit('classroom/')
    await click('#sample')
    const before=await page.$eval('#result h2',el=>el.textContent)
    for(const failure of ['missing','overflow','corrupt']){
      replay=structuredClone(original)
      if(failure==='missing')delete replay.result.audit
      if(failure==='overflow')replay.result.slides[6].points[0]='超'.repeat(500)
      if(failure==='corrupt')replay.result.slides[4].title+='�'
      await click('#submit')
      await page.waitForSelector('#status.error')
      assert.equal(await page.$eval('#result h2',el=>el.textContent),before)
      console.log('blocked',failure,await page.$eval('#status',el=>el.textContent))
    }
    replay=original
    await page.evaluate(str=>document.fonts.load('16px "Noto Sans SC Variable"',str).then(()=>true),JSON.stringify(original.result))
    const lesson=await submit('classroom')
    await click('.steps button:nth-child(5)')
    await shot('verified')
    await click('#pptx')
    await getFile('我的课堂.pptx')
    await click('#save')
    await getFile('我的课堂.html')
    await click('.steps button:nth-child(9)')
    await click('.quiz button:nth-of-type('+(lesson.quiz.answerIndex+1)+')')
    await shown('答对了')
    await click('#figures button')
    await page.setViewport({width:375,height:852})
    await page.evaluate(()=>document.querySelector('#result').scrollIntoView())
    await shot('verified-mobile')
    assert.deepEqual(errors,[])
    console.log('REPLAY PASS')
  }else if(process.env.PUBLISH){
    if(!process.env.ONLY_EXPORT){
    await visit('/')
    await click('.tabs [data-filter="学习空间"]')
    await page.evaluate(()=>document.querySelector('#projects').scrollIntoView())
    await shot('category')
    assert.equal(await page.$$eval('.results .row',a=>a.length),1)
    assert.equal(await page.$$eval('.subjects section',a=>a.length),2)
    assert.equal(await page.$eval('.learning h3 a',a=>a.pathname),'/study/')
    await page.setViewport({width:375,height:852})
    await page.evaluate(()=>document.querySelector('#projects').scrollIntoView())
    await shot('category-mobile')
    await visit('center/')
    assert.deepEqual(await page.$$eval('a',a=>a.map(x=>x.pathname).sort()),['/city/','/classroom/','/essay/','/play/','/rag/','/study/'])
    }
    await visit('classroom/')
    await click('#sample')
    await visuals('sample')
    for(const [i,style] of ['明朗教育','水墨山岚','星际科幻','复古印刷'].entries()){
      await click('[data-theme="'+i+'"]')
      await click('#pptx')
      fs.renameSync(await getFile('我的课堂.pptx'),path.join(dir,'平均数里的反转-'+style+'.pptx'))
      console.log('PPTX',style)
    }
    await click('.steps button:nth-child(3)')
    await click('#edit')
    await page.$eval('#edits [name=title]',el=>{el.value='两次考试的人数分布'})
    await click('#editorForm .primary')
    await shown('修改内容未经 AI 复核')
    await shot('corrected')
    await click('#save')
    const doc=fs.readFileSync(await getFile('我的课堂.html'),'utf8')
    assert.ok(doc.includes('两次考试的人数分布'))
    await click('#pptx')
    fs.renameSync(await getFile('我的课堂.pptx'),path.join(dir,'校订验证.pptx'))
    await click('.steps button:nth-child(9)')
    await click('#edit')
    await page.select('#edits select','0')
    await click('#editorForm .primary')
    await click('.quiz button:nth-of-type(1)')
    await shown('答对了')
    if(process.env.LIVE){
      await click('[data-theme="0"]')
      const lesson=await submit('classroom')
      assert.equal(lesson.slides.length,7)
      await click('.steps button:nth-child(2)')
      await shot('lead')
      await click('.steps button:nth-child(5)')
      await shot('calculation')
      await click('.steps button:nth-child(9)')
      await click('.quiz button:nth-of-type('+(lesson.quiz.answerIndex+1)+')')
      await shown('答对了')
      await click('#pptx')
      await getFile('我的课堂.pptx')
    }
    assert.deepEqual(errors,[])
    console.log('PUBLISH PASS')
  }else{
  if(!process.env.ONLY_ESSAY){
    await visit('study/')
    await shot('study')
    await page.setViewport({width:375,height:852})
    await shot('study-mobile')
    await visit('classroom/')
    await click('#sample')
    await shot('classroom')
    assert.equal(await page.$$eval('.steps button',a=>a.length),10)
    for(let i=0;i<4;i++){
      await click('[data-theme="'+i+'"]')
      await click('#expand')
      await shot('style-'+i)
      await key('ArrowRight')
      await key('Escape')
      await click('.steps button:first-child')
    }
    await click('.steps button:nth-child(5)')
    await shot('example')
    await click('.steps button:nth-child(9)')
    await click('.quiz button:nth-of-type(2)')
    await shown('答对了')
    await click('#save')
    const text=fs.readFileSync(await getFile('我的课堂.html'),'utf8')
    assert.equal(text.match(/class="scene-page"/g).length,10)
    if(process.env.LIVE){
      await click('[data-theme="0"]')
      const lesson=await submit('classroom')
      assert.equal(lesson.slides.length,7)
      await click('.steps button:nth-child(5)')
      await shot('real-course')
    }
    await click('#pptx')
    await getFile('我的课堂.pptx')
    await page.setViewport({width:375,height:852})
    await page.evaluate(()=>document.querySelector('#result').scrollIntoView())
    await shot('course-mobile')
  }
  await visit('essay/')
  await click('#sample')
  assert.ok(await page.$eval('[name=essay]',el=>el.value.length>800))
  await shot('essay')
  if(process.env.LIVE){
    const report=await submit('essay')
    console.log('score',report.scores.total,'quotes',Object.values(report.basis).filter(x=>x.quote).length,'matched fixes',report.corrections.length)
    assert.equal(await page.$$eval('.criterion',a=>a.length),4)
    await shot('real-essay')
    await click('#save')
    await getFile('作文评阅报告.txt')
    await page.evaluate(()=>document.querySelector('.section').scrollIntoView())
    await shot('reasons')
  }
  await page.setViewport({width:375,height:852})
  await page.evaluate(()=>document.querySelector('#result').scrollIntoView())
  await shot('essay-mobile')
  assert.deepEqual(errors,[])
  console.log('PASS')
  }
}catch(e){
  console.error(e.stack,errors,await page.evaluate(()=>[document.querySelector('#status')?.innerText,document.querySelector('#exportStatus')?.innerText]))
  await page.screenshot({path:path.join(dir,'failed.png')})
  process.exitCode=1
}finally{await browser.close()}
