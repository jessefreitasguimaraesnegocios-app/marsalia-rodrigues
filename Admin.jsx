import React,{useState} from 'react'
const Editor=React.lazy(()=>import('./PainelLocal.jsx'))
function draft(data){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('marsalia-admin',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('rascunhos')
  req.onerror=()=>reject(Error('O navegador bloqueou o armazenamento local.'))
  req.onsuccess=()=>{
   const db=req.result, tx=db.transaction('rascunhos',data?'readwrite':'readonly')
   const store=tx.objectStore('rascunhos')
   const op=data?store.put(data,'catalogo'):store.get('catalogo')
   tx.oncomplete=()=>{db.close();resolve(op.result)}
   tx.onabort=()=>reject(Error('Não foi possível acessar o rascunho neste navegador.'))
  }
 })
}
export default function Admin(){
 const [session,set]=useState(null),[error,err]=useState('')
 async function login(e){
  e.preventDefault()
  const key=e.target.chave.value.trim()
  err('Verificando…')
  try{
   const response=await fetch('/api/catalogo',{headers:{Authorization:'Bearer '+key}})
   if(!response.ok)throw Error(response.status===401?'Chave inválida.':'Não foi possível abrir o catálogo. Tente novamente.')
   const data=await response.json()
   set({key,data:data.localOnly?(await draft()||data):data})
  }catch(e){err(e.message)}
 }
 if(!session)return <main className="min-h-screen grid place-items-center bg-[#fcf7f1] px-5"><form onSubmit={login} className="bg-white rounded-3xl p-8 shadow-sm w-full max-w-md"><small>Marsália Rodrigues</small><h2 className="text-center">Painel da loja</h2><label>Chave de acesso<input name="chave" required type="password" autoComplete="current-password"/></label><button className="btn w-full">Entrar</button><p role="status">{error}</p><a href="/">← Voltar à loja</a></form></main>
 async function save(data,progress){
  if(data.localOnly){await draft(data);return data}
  const send=async value=>{
   const res=await fetch('/api/catalogo',{method:'POST',headers:{Authorization:'Bearer '+session.key,'Content-Type':'application/json'},body:JSON.stringify(value)})
   if(!res.ok)throw Error(res.status===409?'O catálogo mudou. Reabra o painel para conferir.':res.status===413?'Escolha uma foto menor que 3 MB.':'Falha ao salvar. Confira os dados e tente de novo.')
   return res.json()
  }
  const produtos=[]
  for(const p of data.produtos){
   if(String(p.foto).startsWith('data:')){
    progress('Enviando foto '+(produtos.length+1)+' de '+data.produtos.length)
    const {url}=await send({foto:p.foto})
    produtos.push({...p,foto:url})
   }else produtos.push(p)
  }
  return send({catalogo:{...data,produtos}})
 }
 return <React.Suspense fallback={<p>Carregando painel…</p>}><Editor initial={session.data} save={save} exit={()=>{set(null);err('')}}/></React.Suspense>
}
