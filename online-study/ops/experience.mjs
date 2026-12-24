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
let errors=[],audioRequests=0
const pause=ms=>new Promise(r=>setTimeout(r,ms))
const click=async s=>{await page.waitForSelector(s,{visible:true});await page.click(s);await pause(240)}
const shown=s=>page.waitForFunction(s=>document.body.innerText.includes(s),{},s)
const key=async s=>{await page.keyboard.press(s);await pause(200)}
const shot=async name=>{
  await page.mouse.move(0,0)
  await pause(450)
  await page.evaluate(()=>document.fonts.ready)
  const m=await page.evaluate(()=>[window.innerWidth,document.documentElement.scrollWidth,
    ...Array.from(document.querySelectorAll('dialog[open]')).map(x=>x.scrollWidth-x.clientWidth)])
  assert.ok(m[1]<=m[0]+1 && (m[2]||0)<2,name+' overflow '+m)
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
  page.setDefaultTimeout(12000)
  page.on('pageerror',e=>errors.push(e.message))
  await page.setRequestInterception(true)
  page.on('request',async req=>{
    const url=new URL(req.url())
    if(url.origin!==base.origin)return req.abort()
    if(url.pathname.endsWith('.wav'))audioRequests++
    if(!url.pathname.startsWith('/local-font/'))return req.continue()
    const file=path.resolve(fonts,url.pathname.slice(12))
    if(!file.startsWith(fonts+'/')||!fs.existsSync(file))return req.abort()
    const css=file.endsWith('.css')
    const body=css ? fs.readFileSync(file,'utf8')+'\n:root,button,input{font-family:Outfit,"Noto Sans SC Variable",sans-serif!important}' : fs.readFileSync(file)
    return req.respond({body,contentType:css?'text/css':'font/woff2'})
  })
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}])
  const client=await page.createCDPSession()
  await client.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dir})
  for(const mode of ['classroom','essay']){
    await page.setViewport({width:1366,height:930})
    await page.goto(base.origin+'/'+mode+'/',{waitUntil:'load'})
    await page.addStyleTag({url:base.origin+'/local-font/index.css'})
    await click('#sample')
    if(mode==='classroom')await page.evaluate(()=>{
      document.querySelector('[name=topic]').value='二进制与十进制的互相转换'
      document.querySelector('[name=goal]').value='给出一个用8位数字表示整数的小实验'
    })
    await shot(mode+'-input')
    const reply=page.waitForResponse(r=>r.url().endsWith('/api/generate'),{timeout:105000})
    await click('#submit')
    const response=await reply
    console.log(mode,response.status())
    assert.equal(response.status(),200)
    await page.waitForSelector('#save')
    await shot(mode+'-result')
    if(mode==='classroom'){
      await click('.steps button:last-child')
      await click('.quiz button')
      await page.waitForSelector('#result [role=status] h3')
      await shot('quiz')
    }
    await click('#save')
    await page.setViewport({width:375,height:844})
    await page.evaluate(()=>document.querySelector('#result').scrollIntoView())
    await shot(mode+'-mobile')
  }
  assert.equal(fs.existsSync(path.join(dir,'我的课堂.html')),true)
  assert.equal(fs.existsSync(path.join(dir,'作文评阅报告.txt')),true)
  assert.deepEqual(errors,[])
  console.log('PASS')
}catch(e){
  console.error(e.message,errors)
  await page.screenshot({path:path.join(dir,'failed.png')})
  process.exitCode=1
}finally{await browser.close()}
