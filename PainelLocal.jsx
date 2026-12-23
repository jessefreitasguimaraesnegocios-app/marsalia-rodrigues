import React,{useState,useRef} from 'react'
import {getDocument,GlobalWorkerOptions} from 'pdfjs-dist'
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import dados from './dados.json'
import {Photo} from './main'
GlobalWorkerOptions.workerSrc=worker
async function render(pdf,num){
 const page=await pdf.getPage(num)
 const v=page.getViewport({scale:1})
 const viewport=page.getViewport({scale:1800/Math.max(v.width,v.height)})
 const canvas=document.createElement('canvas')
 canvas.width=viewport.width;canvas.height=viewport.height
 await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise
 page.cleanup()
 return canvas
}
export default function Editor({initial=dados,save,exit}){
 const [data,set]=useState(initial),[pdf,load]=useState(),[num,page]=useState(1),[busy,wait]=useState(''),[box,mark]=useState(null),[title,name]=useState('')
 const img=useRef(),start=useRef(),products=data.produtos
 const change=produtos=>set({...data,produtos})
 const add=(foto,nome)=>({foto,nome,categoria:'Tupperware',descricao:'Consulte valores e disponibilidade.'})
 async function run(fn){wait('Processando…');try{await fn()}catch(e){alert('Não foi possível concluir. '+e.message)}finally{wait('')}}
 async function show(doc,n){
 const canvas=await render(doc,n)
 img.current.src=canvas.toDataURL('image/jpeg',.92)
 page(n);mark(null);load(doc)
 }
 function point(e){let r=img.current.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top].map((v,i)=>Math.min(1,Math.max(0,v/(i?r.height:r.width))))}
 function crop(){
 const [x,y,w,h]=box||[0,0,1,1],im=img.current,c=document.createElement('canvas')
 c.width=w*im.naturalWidth;c.height=h*im.naturalHeight
 c.getContext('2d').drawImage(im,-x*im.naturalWidth,-y*im.naturalHeight)
 change([add(c.toDataURL('image/jpeg',.9),title+' • pág. '+num),...products]);mark(null)
 }
 return <main className="wrap pb-20"><div className="sticky top-0 bg-white z-10 py-4 flex flex-wrap items-center justify-between"><h3>Editor de Marsália</h3>{exit&&<button disabled={!!busy} onClick={exit}>Sair</button>}<a href="/" target="_blank">Ver site ↗</a><button disabled={!!busy} className="btn" onClick={()=>run(async()=>{
 if(products.some(p=>!p.nome.trim()||!p.categoria.trim()))throw Error('Preencha nome e categoria.')
 if(data.whatsapp&&!/^55\d{10,11}$/.test(data.whatsapp))throw Error('Use 55, DDD e número, somente dígitos.')
 if(save){
  const updated=await save(data,wait)
  set(updated)
  alert(data.localOnly?'Rascunho salvo somente neste navegador. A loja pública continua igual.':'Catálogo publicado! Abra a loja para conferir.')
  return
 }
 const res=await fetch('/salvar',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 if(!res.ok)throw Error('Confira o tamanho do catálogo (máximo de 80 MB).')
 alert('Alterações salvas no Mac. Gere a versão de publicação para atualizar a hospedagem.')
 })}>{busy||(data.localOnly?'Salvar rascunho':'Salvar alterações')}</button></div>
 <fieldset disabled={!!busy}>
 {data.localOnly&&<div className="rounded-xl bg-amber-50 p-5 my-4"><strong>Modo rascunho</strong><p>O armazenamento online ainda não está conectado. Os rascunhos ficam neste navegador e não alteram a vitrine pública. Baixe uma cópia antes de limpar seus dados.</p><button className="pill" onClick={()=>{
 const {localOnly,...catalogo}=data
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(catalogo,null,2)],{type:'application/json'}))
 a.download='dados.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }}>Baixar catálogo</button></div>}<div className="grid md:grid-cols-2 gap-4">{['whatsapp','email','instagram','facebook'].map(k=><label key={k} className="capitalize">{k}<input value={data[k]} placeholder={k==='whatsapp'?'55 + DDD + número':k==='email'?'Seu e-mail':'https://…'} onChange={e=>set({...data,[k]:e.target.value})}/></label>)}</div>
 <h3>Importar catálogo em PDF</h3><p>Arraste sobre a página para recortar um produto ou adicione páginas completas. Depois edite os nomes e preços abaixo. Salve antes de sair. {save&&!data.localOnly&&'Ao salvar, os produtos e contatos ficam públicos na loja.'}</p>
 <input type="file" accept="application/pdf" onChange={e=>{const f=e.target.files[0];if(f)run(async()=>{const doc=await getDocument({data:await f.arrayBuffer(),isEvalSupported:false}).promise;await show(doc,1);name(f.name.replace(/\.pdf$/i,''))})}}/>
 <div hidden={!pdf}><div className="flex gap-3 flex-wrap items-center my-4"><button disabled={num===1} onClick={()=>run(()=>show(pdf,num-1))}>← Anterior</button>{num} / {pdf?.numPages}<button disabled={num===pdf?.numPages} onClick={()=>run(()=>show(pdf,num+1))}>Próxima →</button><button className="btn" onClick={crop}>{box?'Adicionar recorte':'Adicionar página'}</button><button className="pill" onClick={()=>run(async()=>{
 let list=[]
 for(let n=1;n<=pdf.numPages;n++){wait('Página '+n+' de '+pdf.numPages);list.push(add((await render(pdf,n)).toDataURL('image/jpeg',.84),title+' • pág. '+n))}
 change([...list,...products])
 })}>Adicionar todas as páginas</button></div>
 <div className="relative w-fit mx-auto touch-none select-none" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);start.current=point(e);mark(null)}} onPointerMove={e=>{if(!start.current)return;let [a,b]=start.current,[x,y]=point(e);if(Math.abs(a-x)>.01&&Math.abs(b-y)>.01)mark([Math.min(x,a),Math.min(y,b),Math.abs(a-x),Math.abs(b-y)])}} onLostPointerCapture={()=>start.current=null}><img draggable="false" className="max-h-[75vh]" ref={img}/>{box&&<div className="absolute border-2 border-green-700 bg-green-400/20" style={{left:box[0]*100+'%',top:box[1]*100+'%',width:box[2]*100+'%',height:box[3]*100+'%'}}/>}</div></div>
 <h3>Produtos ({products.length})</h3><button className="pill" onClick={()=>change([add(0,'Novo produto'),...products])}>+ Novo produto</button>
 {products.map((p,i)=>{const patch=o=>change(products.map((a,j)=>i===j?{...a,...o}:a));return <div className="grid md:grid-cols-3 gap-4 border-b py-5" key={i}><div className="max-w-56"><Photo p={p}/><input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{let f=e.target.files[0];if(f){let reader=new FileReader();reader.onload=()=>patch({foto:reader.result});reader.readAsDataURL(f)}}}/></div><div>{['nome','categoria','descricao','preco'].map(k=><label className="capitalize" key={k}>{{descricao:'Descrição',preco:'Preço'}[k]||k}<input value={p[k]||''} onChange={e=>patch({[k]:e.target.value})}/></label>)}</div><div><select value={p.indicado?'sim':'nao'} onChange={e=>patch({indicado:e.target.value==='sim'})}><option value="nao">Meus produtos</option><option value="sim">Produtos que indico</option></select><button onClick={()=>change(products.filter((_,j)=>i!==j))}>Remover da vitrine</button></div></div>})}</fieldset></main>
}
