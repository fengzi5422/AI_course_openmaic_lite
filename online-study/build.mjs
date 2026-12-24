import {build} from 'esbuild'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import path from 'node:path'
await mkdir('dist',{recursive:true})
for(const [name,title] of Object.entries({study:'学习空间 · Fengzi',classroom:'互动课堂 · OpenMAIC Lite',essay:'作文研习室 · AI 作文评分助手'})){
 const markup=(await readFile('web/index.html','utf8')).replaceAll('APP_MODE',name).replaceAll('APP_TITLE',title)
 await writeFile('dist/'+name+'.html',markup)
}
await build({entryPoints:['web/app.js'],outfile:'dist/app.js',minify:true,bundle:true,target:'es2020',alias:{'@':path.resolve('course')}})
await writeFile('dist/pptx.js',await readFile('node_modules/pptxgenjs/dist/pptxgen.bundle.js'))
