import tailwind from '@tailwindcss/vite'
import fs from 'node:fs'
export default {base:'./',plugins:[tailwind(),{name:'editor-local',configureServer(server){
 server.middlewares.use('/salvar',async(req,res)=>{
 if(req.method!=='POST'||req.headers.origin!=='http://127.0.0.1:5173'||req.headers['content-type']!=='application/json')return res.writeHead(403).end()
 try{
 let chunks=[],size=0
 for await(const chunk of req){if((size+=chunk.length)>80000000)throw Error();chunks.push(chunk)}
 const data=JSON.parse(Buffer.concat(chunks))
 fs.writeFileSync('dados.tmp',JSON.stringify(data,null,2))
 fs.renameSync('dados.tmp','dados.json')
 res.end('ok')
 }catch{res.writeHead(400).end()}
 })
}}],server:{host:'127.0.0.1',strictPort:true}}
