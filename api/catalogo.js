const {createHash,timingSafeEqual,randomUUID}=require('node:crypto')
const initial=require('../dados.json')
const path='catalogo.json'
const access='private'
const prefix='/api/catalogo?foto='
module.exports=async function(req,res){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 const fail=status=>res.status(status).json({erro:status})
 if(!['GET','POST'].includes(req.method))return fail(405)
 if(req.method==='POST'||req.headers.authorization){
  const hash=Buffer.from(process.env.ADMIN_DIGEST||'','hex')
  const key=req.headers.authorization?.match(/^Bearer ([a-zA-Z0-9_-]{43})$/)?.[1]
  if(!key||hash.length!==32||!timingSafeEqual(hash,createHash('sha256').update(key).digest()))return fail(401)
 }
 try{
  if(!process.env.BLOB_READ_WRITE_TOKEN){
   if(req.method==='POST')return fail(503)
   return res.json({...initial,localOnly:true})
  }
  const {put,get}=await import('@vercel/blob')
  if(req.method==='POST'&&req.body?.foto){
   const match=/^data:image\/(jpeg|png|webp);base64,([a-zA-Z0-9+/=]+)$/.exec(req.body.foto)
   if(!match)return fail(400)
   const bytes=Buffer.from(match[2],'base64')
   if(bytes.length>3000000)return fail(413)
   const id=randomUUID()+'.'+match[1]
   await put('imagens/'+id,bytes,{access,contentType:'image/'+match[1],addRandomSuffix:false})
   return res.json({url:prefix+id})
  }
  const current=await get(path,{access,useCache:false})
  const data=current?await new Response(current.stream).json():initial
  if(req.method==='GET'){
   const id=req.query.foto
   if(id===undefined)return res.json(data)
   if(typeof id!=='string'||!data.produtos.some(p=>p.foto===prefix+id))return fail(404)
   const img=await get('imagens/'+id,{access})
   if(!img)return fail(404)
   res.setHeader('Content-Type',img.blob.contentType)
   return res.end(Buffer.from(await new Response(img.stream).arrayBuffer()))
  }
  const next=req.body?.catalogo
  if(!Array.isArray(next?.produtos)||!next.produtos.every(p=>typeof p.nome==='string'&&typeof p.categoria==='string'&&([0,1,2,3].includes(p.foto)||/^\/api\/catalogo\?foto=[a-f0-9-]{36}\.(jpeg|png|webp)$/.test(p.foto))))return fail(400)
  if(next.revisao!==data.revisao)return fail(409)
  const saved={...data,produtos:next.produtos,revisao:randomUUID()}
  for(const k of ['whatsapp','email','facebook','instagram']){
   if(typeof next[k]!=='string')return fail(400)
   saved[k]=next[k]
  }
  await put(path,JSON.stringify(saved),{access,contentType:'application/json',addRandomSuffix:false,allowOverwrite:!!current,ifMatch:current?.blob.etag})
  return res.json(saved)
 }catch(error){console.error(error.name);return fail(503)}
}
