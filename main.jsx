import React,{useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Menu,X,ArrowDown,ArrowRight,PackageOpen,Utensils,Flower2,Plus,Heart} from 'lucide-react'
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-600.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/cormorant-garamond/latin-600-italic.css'
import './style.css'
import base from './dados.json'
let d=base
const nav=['Início','Produtos','Serviços','Consultorias','Sobre','Contato']
function Logo(){return <a href="#Início" className="logo"><svg width="40" height="48" viewBox="0 0 40 48" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M5 46Q23 30 25 14M23 21Q14 9 29 2Q30 15 23 21M17 31Q2 27 5 13Q17 19 17 31M18 30Q24 17 37 19Q32 30 18 30M10 41Q20 30 32 35Q24 44 10 41"/></svg>Marsália Rodrigues</a>}
function WA(){return <svg width="1.35em" height="1.35em" viewBox="0 0 24 24" fill="currentColor"><path fill="none" stroke="currentColor" strokeWidth="1.8" d="M3.8 17A10 10 0 1 1 7 20.7L2 22Z"/><path d="M8 6.5Q6 8 7 10.7Q9 15.4 14 17Q17.7 18 18 14.5L15 13L13.5 14.5Q11 13.5 9.8 11L11 9.5L9.7 6.5Z"/></svg>}
const link=msg=>'https://wa.me/'+d.whatsapp.replace(/\D/g,'')+'?text='+encodeURIComponent('Olá, Marsália! '+msg)
function Chat({children='Falar no WhatsApp',msg='Gostaria de saber mais sobre seus produtos e serviços.',cls=''}){return <a className={'btn '+cls} href={link(msg)} target="_blank" rel="noreferrer" aria-label={children||'WhatsApp'}><WA/>{children}</a>}
function Links({close}){return nav.map(n=><a key={n} onClick={close} href={'#'+n}>{n}</a>)}
function Header(){const [open,set]=useState(false);return <header><div className="wrap flex items-center justify-between"><Logo/><nav className={open?'show':''}><Links close={()=>set(false)}/></nav><Chat/><button className="lg:hidden" aria-label="Menu" aria-expanded={open} onClick={()=>set(!open)}>{open?<X/>:<Menu/>}</button></div></header>}
const aluguel=p=>/^cer[âa]micas?$/i.test(p.categoria.trim())
function Pedido({p,cls}){
 return aluguel(p)?<Chat cls={cls} msg={'Gostaria de alugar '+p.nome+'. Posso consultar valores e disponibilidade para a data do meu evento?'}>Quero alugar</Chat>:<Chat cls={cls} msg={'Quero esse produto: '+p.nome+'. Pode confirmar a disponibilidade?'}>Quero esse</Chat>
}
function Products(){
 const [ind,filter]=useState(d.produtos.length>0&&d.produtos.every(p=>p.indicado)),[cat,set]=useState('Todos'),[item,view]=useState(null)
 return <section id="Produtos" className="wrap"><small>Seleção ilustrativa</small><h2>Produtos</h2>
 {d.produtos.some(p=>p.indicado)&&<div className="flex justify-center gap-6">{['Meus produtos','Produtos que indico'].map((t,i)=><button className={ind===!!i?'underline underline-offset-8':''} key={t} onClick={()=>{filter(!!i);set('Todos')}}>{t}</button>)}</div>}
 <div className="flex flex-wrap justify-center gap-2 my-7">{['Todos',...new Set(d.produtos.filter(p=>!!p.indicado===ind).map(p=>p.categoria))].map(c=><button key={c} className="pill" aria-pressed={cat===c} onClick={()=>set(c)}>{c}</button>)}</div>
 <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 text-left">{d.produtos.filter(p=>!!p.indicado===ind&&(cat==='Todos'||p.categoria===cat)).map((p,i)=><article key={i}><button aria-label={'Ampliar '+p.nome} onClick={()=>view(p)} className="w-full"><Photo p={p}/></button><b>{aluguel(p)?'Para aluguel':p.indicado?'Produtos que indico':'Meus produtos'}</b><h3>{p.nome}</h3><p>{p.descricao}</p><strong>{p.preco}</strong><Pedido p={p} cls="buy"/></article>)}</div>
 {item&&<dialog ref={el=>{if(el&&!el.open)el.showModal()}} onClose={()=>view(null)}><button className="float-right" aria-label="Fechar" onClick={()=>view(null)}><X/></button><h3>{item.nome}</h3>{typeof item.foto==='string'?<img src={item.foto} alt={item.nome}/>:<Photo p={item}/>}<Pedido p={item}/></dialog>}</section>}
export function Photo({p}){return typeof p.foto==='string'?<img className="photo object-contain" src={p.foto} alt={p.nome}/>:<div role="img" aria-label={p.nome} className="photo" style={{background:'url(./a46.jpg) '+(p.foto%2*100)+'% '+(p.foto>1?100:0)+'% / 200%'}}/>}
function Contact(){return <section id="Contato" className="tint"><div className="wrap split"><div><small>Contato</small><h2>Vamos conversar?</h2><Chat/>{d.email&&<a className="block mt-4" href={'mailto:'+d.email}>{d.email}</a>}</div><form onSubmit={e=>{e.preventDefault();window.open(link('Meu nome é '+e.target.nome.value+'. '+e.target.msg.value),'_blank','noopener')}}><label>Nome<input required name="nome"/></label><label>Mensagem<textarea required name="msg"/></label><button className="btn">Enviar pelo WhatsApp <ArrowRight size={18}/></button></form></div></section>}
function App(){return <><Header/><main><div id="Início" className="hero"><div className="wrap"><div className="copy"><small>Casa • Mesa posta • Casamentos</small><h1>Mais encanto<br/>para a sua casa<br/>e <em>o seu sim.</em></h1><p>Tupperware, aluguel de cerâmicas e consultoria para noivos. Uma seleção feita com carinho para o dia a dia e os momentos especiais.</p><div className="flex gap-3 flex-wrap"><Chat/><a href="#Produtos" className="btn outlineBtn">Ver produtos <ArrowDown size={17}/></a></div></div></div><img src="./a15.jpg" alt="Imagem ilustrativa de uma mesa com cerâmicas e potes"/></div>
 <Products/>
 <section id="Serviços" className="tint"><small>Serviços</small><h2>Como posso ajudar</h2><div className="wrap cards">{d.servicos.map(([t,s],i)=>{let Icon=[PackageOpen,Utensils,Flower2][i]||Heart;return <article key={t}><Icon/><h3>{t}</h3><p>{s}</p><Chat cls="buy" msg={t.startsWith('Aluguel')?'Gostaria de consultar o aluguel de cerâmicas para meu evento.':'Quero saber mais sobre '+t+'.'}>{t.startsWith('Aluguel')?'Consultar aluguel':'Tenho interesse'}</Chat></article>})}</div></section>
 <section id="Consultorias" className="wrap split"><Photo p={{foto:3,nome:'Arranjo de casamento'}}/><div><small>Consultorias</small><h2>Para os noivos</h2><p>Da lista de presentes à mesa da festa, ajudo vocês a fazer escolhas que respeitem o orçamento e tenham a cara do casal.</p><ol className="list-decimal pl-5 my-6 space-y-3"><li>Conversamos sobre a data, os convidados e as prioridades.</li><li>Montamos uma seleção de cores, louças e enfeites.</li><li>Revisamos juntos as quantidades, os custos e os prazos.</li></ol><Chat msg="Quero agendar uma consultoria para noivos.">Agendar pelo WhatsApp</Chat></div></section>
 <section id="Sobre" className="tint"><div className="wrap split"><div><small>Sobre mim</small><h2>Sou Marsália Rodrigues</h2><p>Adoro quando a mesa vira ponto de encontro. Foi desse gosto por receber que nasceu meu trabalho com cerâmicas, Tupperware e casamentos.</p><p>Em cada atendimento, começo ouvindo como você vive e o que deseja celebrar. Depois, comparo opções, confiro medidas e acompanho seu pedido até a entrega.</p></div><img className="rounded-3xl max-h-96 w-full object-cover object-top" src="./marsalia-sobre.jpg" alt="Retrato ilustrativo de Marsália Rodrigues sorrindo para a câmera"/></div></section>
 <section className="wrap"><small>Depoimentos fictícios para demonstração</small><h2>Histórias de clientes</h2><div className="cards">{d.depoimentos.map(([n,t])=><article key={n}><p>“{t}”</p><h3>{n}</h3></article>)}</div></section>
 <section className="wrap max-w-3xl! pt-0!"><h2>Perguntas frequentes</h2>{d.faq.map(([q,a])=><details key={q} name="faq"><summary>{q}<Plus size={19}/></summary><p>{a}</p></details>)}</section><Contact/></main>
 <footer className="wrap flex flex-wrap items-center justify-between gap-5 py-10"><Logo/><Links/>{['instagram','facebook'].map(k=>/^https:\/\//.test(d[k])&&<a className="capitalize" key={k} href={d[k]}>{k}</a>)}<span>© {new Date().getFullYear()} Marsália Rodrigues</span></footer><Chat cls="float">{null}</Chat></>}
const root=createRoot(document.getElementById('root'))
if(import.meta.env.DEV&&location.pathname==='/editor') import('./PainelLocal.jsx').then(({default:Editor})=>root.render(<Editor/>))
else if(/^\/admin\/?$/.test(location.pathname)){
 document.title='Painel | Marsália Rodrigues'
 import('./Admin.jsx').then(({default:Admin})=>root.render(<Admin/>))
}else{
 root.render(<App/>)
 if(import.meta.env.PROD&&location.protocol==='https:'){
 fetch('/api/catalogo').then(r=>r.json()).then(data=>{
 if(Array.isArray(data.produtos)){d=data;root.render(<App key={data.revisao}/>)}
 }).catch(()=>{})
 }
}
