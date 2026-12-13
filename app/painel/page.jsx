'use client'
import {useCallback,useEffect,useState,useRef} from 'react'
import Image from 'next/image'
import {actions,roles} from '../../backend/seed'
const pages=[
 ['Visão geral','layout-dashboard'],['Solicitações','inbox'],['Acessos','key-round'],['Revisões','shield-check'],
 ['Usuários','user-round'],['Equipes','users-round'],['Sistemas','panels-top-left'],['Perfis de acesso','layers-3'],
 ['Auditoria','history'],['Relatórios','chart-no-axes-combined']]
const demo=['Marina Costa','Rafael Nunes','Beatriz Lima','Otávio Reis']
const intents=['Solicite acessos para as suas atividades.','Decida pedidos atribuídos a você e revise os acessos sob sua gestão.','Cadastre pessoas, equipes, sistemas e perfis. Revise e revogue acessos de terceiros.','Consulte o histórico completo e exporte relatórios. Acesso somente para leitura.']
const names=['Usuário','Equipe','Sistema','Perfil de acesso'],kinds=['users','teams','systems','profiles']
const colors=['#d8a900','#7388c4','#d77a57','#63896a','#a78450','#876c55']
const fmt=s=>s?.slice(0,10).split('-').reverse().join('/')
const zone='America/Sao_Paulo'
const dateLabel=s=>new Date(s).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short',timeZone:zone})
const plusDay=(s,k)=>new Date(Date.parse(s)+k*86400000).toISOString().slice(0,10)
const fold=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const textMatch=(q,...values)=>fold(values.join(' ')).includes(fold(q.trim()))
const logo=<Image className="logo" src="/media/limiara.png" alt="Limiara" width={1041} height={222} sizes="190px"/>
function PngIcon({name,size=20,className=''}){
 const slug=String(name||'').replace(/[^a-z0-9-]/gi,'')
 return <span className={'pngIcon '+className} aria-hidden="true" style={{'--png-icon-size':size+'px','--png-icon-image':`url("/media/icons/${slug}.png")`}}/>
}
function Portrait({u,size=42}){
 return u?.id<=16?<Image className="portrait" style={{width:size,height:size}} src={'/media/u'+u.id+'.webp'} alt="" width={180} height={180} sizes={`${size}px`}/>:<span className="portrait initials" style={{width:size,height:size}}>{u?.name?.slice(0,2).toUpperCase()||'LM'}</span>
}
function Tag({children,tone}){return <span className={'tag '+(tone||({'Aprovada':'green','Pendente':'yellow','Recusada':'red','Ativo':'green','Vencido':'red','Atrasada':'red','Privilegiado':'purple','Em dia':'blue','Revogado':'gray'}[children]||'gray'))}>{children}</span>}
function csv(title,rows){
 const quote=v=>{let t=String(v??'').replace(/[\r\n]+/g,' ');if(/^\s*[=+@-]/.test(t))t="'"+t;return '"'+t.replaceAll('"','""')+'"'}
 const out=rows.map(row=>row.map(quote).join(';')).join('\r\n')
 const a=document.createElement('a');a.download='Limiara-'+title+'.csv';a.href=URL.createObjectURL(new Blob(['\ufeff',out],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function Dialog({children,close,title}){
 const ref=useRef()
 useEffect(()=>{let el=ref.current;el.showModal();document.body.style.overflow='hidden';return()=>{el.close();document.body.style.overflow=''}},[])
 return <dialog ref={ref} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}} aria-label={title}><div className="dialogBody"><div className="between"><h2>{title}</h2><button className="icon" aria-label="Fechar" onClick={close}><PngIcon name="x"/></button></div>{children}</div></dialog>
}
function Select({items,...rest}){return <div className="select"><select {...rest}>{items.map(i=>Array.isArray(i)?<option value={i[0]} key={i[0]}>{i[1]}</option>:<option key={i}>{i}</option>)}</select><PngIcon name="chevron-down" size={16}/></div>}
const options=arr=>arr.map(a=>[a.id,a.name])
function Empty({title='Nenhum resultado encontrado'}){return <div className="empty"><span className="emptyMark"><PngIcon name="package-open" size={25}/></span><span>{title}</span></div>}
function Footer(){return <footer><span>Desenvolvido por LMX Soluções Digitais/Segundo Almeida</span><span className="footerNote">Demonstração · dados fictícios · não use dados reais · sem SSO, integrações reais ou serviços pagos · não é provedor de identidade de produção.</span></footer>}
function Section({title,children,onClick,label='Ver todas',cls=''}){return <section className={'panel '+cls}><div className="between sec"><h2>{title}</h2>{onClick&&<button className="link" onClick={onClick}>{label}<PngIcon name="chevron-right" size={16}/></button>}</div>{children}</section>}
function Contour({i}){return <svg className={'contour c'+i} viewBox="0 0 140 120" fill="none" aria-hidden="true">{Array.from({length:16},(_,k)=><path key={k} d={['M-20 144 Q56 125 68 55 T168 -12','M-15 131 C37 12 60 126 115 26 Q124 7 157 3','M-20 120 C80 116 23 10 180 37','M18 148 Q41 50 100 74 T159 -6'][i]} transform={`translate(${k*4} ${k*2})`} stroke="currentColor" strokeWidth="1.2"/>)}</svg>}
function ModalAccounts({choose,me,users=[]}){
 return <div className="stack"><p>Selecione um perfil para voltar ao login com os campos preenchidos.</p>{[1,3,2,4].map((id,i)=>{const role=[1,0,2,3][i];return <button className="account" key={id} onClick={()=>choose(id)}><Portrait u={{id}} size={52}/><span><b>{demo[id-1]} · {roles[role]}</b><small>{intents[role]}</small></span>{me===id?<PngIcon name="check"/>:<PngIcon name="chevron-right"/>}</button>})}{users.length>4&&<form className="stack" onSubmit={e=>{e.preventDefault();choose(+e.target.person.value)}}><label>Outros colaboradores<Select name="person" items={options(users.filter(x=>x.id>4))}/></label><button className="soft">Entrar como colaborador</button></form>}</div>
}
export default function App(){
 const [d,setD]=useState(null),[page,P]=useState(0),[filter,F]=useState({}),[modal,M]=useState(null),[error,E]=useState(''),[toast,T]=useState(''),[busy,B]=useState(false),[drawer,D]=useState(false),[compact,C]=useState(false),[limit,L]=useState(12),[edit,V]=useState({}),[query,Q]=useState(''),[slice,H]=useState(null)
 const pending=useRef(false),timer=useRef()
 const close=useCallback(()=>{M(null);E('');V({});Q('')},[M,E,V,Q])
 function go(n,f={}){P(n);F(f);L(12);close();D(false);H(null);window.scrollTo(0,0)}
 const pop=useCallback((type,x={},fields={})=>{E('');M({type,x});V(fields);Q('');D(false)},[E,M,V,Q,D])
 const flash=s=>{T(s);clearTimeout(timer.current);timer.current=setTimeout(()=>T(''),3500)}
 async function run(body,msg){
  if(pending.current)return
  pending.current=true;B(true);E('')
  try{
   const r=await fetch('/api/limiara',{method:'POST',headers:{'Content-Type':'application/json','x-limiara':sessionStorage.getItem('lm')||''},body:JSON.stringify({...body,revision:d?.revision})})
   const data=await r.json()
   if(!r.ok){if(r.status===401){sessionStorage.removeItem('lm');location.replace('/login?expirada=1');return}throw Error(data.error||'Erro ao salvar.')}
   if(body.op==='logout'){sessionStorage.removeItem('lm');setD(null);location.replace(body.next?'/login?perfil='+body.next:'/login');return}
   if(data.session){sessionStorage.setItem('lm',data.session);go(0);delete data.session}
   setD(data);close()
   if(msg)flash(msg)
  }catch(e){E(e.message?.includes('JSON')?'Falha de conexão. Tente novamente.':e.message)}
  finally{pending.current=false;B(false)}
 }
 const choose=id=>id<=4?run({op:'logout',next:id}):run({op:'switch',person:id})
 const init=useCallback(async()=>{
  if(pending.current)return
  const session=sessionStorage.getItem('lm')
  if(!session){location.replace('/login');return}
  pending.current=true
  try{
   const r=await fetch('/api/limiara',{method:'POST',headers:{'Content-Type':'application/json','x-limiara':session},body:JSON.stringify({op:'state'})})
   const data=await r.json()
   if(!r.ok){if(r.status===401){sessionStorage.removeItem('lm');location.replace('/login?expirada=1');return}throw Error(data.error||'Não foi possível carregar o painel.')}
   setD(data);E('')
  }catch(e){E(e.message?.includes('JSON')?'Falha de conexão. Tente novamente.':e.message)}
  finally{pending.current=false}
 },[E])
 useEffect(()=>{void Promise.resolve().then(init);const restore=e=>{if(e.persisted)location.reload()};window.addEventListener('pageshow',restore);const key=e=>{if(e.key==='Escape')D(false);if((e.ctrlKey||e.metaKey)&&e.key==='k'){e.preventDefault();pop('search')}};window.addEventListener('keydown',key);return()=>{window.removeEventListener('keydown',key);window.removeEventListener('pageshow',restore)}},[D,init,pop])
 if(!d)return <main className="loading">{logo}{!error&&<span className="spinner"/>}{error&&<><p role="alert">{error}</p><button className="primary" onClick={init}>Tentar novamente</button></>}<footer>Desenvolvido por LMX Soluções Digitais/Segundo Almeida</footer></main>
 const {users,teams,systems,profiles,grants,requests,logs,today}=d
 const get=(list,id)=>list.find(x=>x.id===id)||{id,name:id?'Usuário '+id:'—'}
 const user=id=>get(users,id),system=id=>get(systems,id).name,profile=id=>get(profiles,id).name,team=id=>get(teams,id).name
 const me=user(d.me),admin=me.role===2,audit=me.role===3,staff=!!me.role
 const rights=x=>get(profiles,x.profile).rights?.find(a=>a.system===x.system)?.actions||[]
 const risk=x=>rights(x).some(a=>a>=2)
 const expired=x=>!x.revoked&&x.until<today,active=x=>!x.revoked&&!expired(x),late=x=>active(x)&&x.review<today
 const status=x=>x.status==='Pendente'&&x.until<today?'Expirada':x.status|| (x.revoked?'Revogado':expired(x)?'Vencido':'Ativo')
 const handle=x=>x.user!==me.id&&(admin||(me.role===1&&x.owner===me.id))
 const decide=x=>x.owner===me.id&&handle(x)&&x.requestedBy!==me.id
 const waiting=requests.filter(x=>status(x)==='Pendente'),inbox=waiting.filter(decide)
 const revs=grants.filter(active).sort((a,b)=>a.review.localeCompare(b.review))
 const overdue=revs.filter(late),privileged=revs.filter(risk),ended=grants.filter(expired)
 const metrics=[['Solicitações pendentes',waiting,'inbox',1,'Pendente'],['Revisões atrasadas',overdue,'clock-alert',3,'Atrasada'],['Acessos privilegiados',privileged,'shield-alert',2,'Privilegiado'],['Acessos vencidos',ended,'calendar-x-2',2,'Vencido']]
 const hide=i=>!staff&&[3,4,5,8,9].includes(i)
 const counts=profiles.map((p,i)=>({...p,color:colors[i%colors.length],n:revs.filter(g=>g.profile===p.id).length})).filter(x=>x.n)
 let deg=0
 const segments=counts.map(x=>{const a=deg;deg+=360*x.n/revs.length;return x.color+' '+a+'deg '+Math.max(a,deg-2)+'deg, white '+Math.max(a,deg-2)+'deg '+deg+'deg'}).join(',')
 const show=x=>pop(x.status?'request':'grant',x)
 function ask(x){const owners=users.filter(t=>[1,2].includes(t.role)&&t.id!==me.id&&t.id!==x?.user)
 const sys=x?.system||systems.find(s=>![...revs,...waiting].some(g=>g.system===s.id&&g.user===me.id))?.id||1
 pop('ask',x||{},{system:sys,profile:x?.profile||1,owner:owners.find(t=>t.id===get(systems,sys).owner)?.id||owners[0]?.id,until:plusDay(today,30)})}
 const newButton=!audit?<button className="primary" onClick={()=>ask()}><PngIcon name="plus" size={18}/>Nova solicitação</button>:<button className="primary" onClick={()=>go(9)}><PngIcon name="chart-no-axes-combined" size={18}/>Ver relatórios</button>
 function Line({x,review=false}){return <button className="line" onClick={()=>show(x)}><Portrait u={user(x.user)}/><span className="grow"><b>{user(x.user).name}</b><small>{system(x.system)} · {profile(x.profile)}</small></span>{review?<Tag tone={late(x)?'red':'blue'}>{fmt(x.review)}</Tag>:<Tag>{status(x)}</Tag>}<PngIcon name="chevron-right" size={16}/></button>}
 function dashboard(){
 const recent=[...waiting,...requests.filter(x=>!waiting.includes(x))].slice(0,4)
 return <><div className="hero"><div className="date"><PngIcon name="calendar-days" size={16}/>{new Date(today+'T12:00Z').toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:zone})}</div><h1>Olá, {me.name.split(' ')[0]}!</h1><p>{audit?'Consulte o histórico e acompanhe os riscos de acesso.':!staff?'Acompanhe seus pedidos e permissões.':inbox.length?'Você tem '+inbox.length+(inbox.length===1?' solicitação para analisar.':' solicitações para analisar.'):'Suas decisões estão em dia.'}</p>{newButton}</div>
 <div className="metrics">{metrics.map(([title,arr,icon,to,k],i)=><button key={title} className={'metric m'+i} onClick={()=>go(to,{status:k})}><Contour i={i}/><div className="between"><span className="symbol"><PngIcon name={icon} size={23}/></span><PngIcon className="metricArrow" name="chevron-right" size={16}/></div><strong>{arr.length}</strong><span>{title}</span></button>)}</div>
 <div className="duo"><Section title="Solicitações recentes" onClick={()=>go(1)}>{recent.length?recent.map(x=><Line x={x} key={x.id}/>):<Empty title="Você ainda não tem solicitações."/>}</Section>
 <Section title="Acessos por perfil" cls="chartPanel">{revs.length?<div className="chart"><button aria-label="Ver acessos ativos" className="donut" style={{background:'conic-gradient('+segments+')'}} onClick={()=>go(2,{status:'Ativo'})}><span><strong>{slice?.n??revs.length}</strong><small>{slice?.name||'Ativos'}</small></span></button><div className="legend">{counts.map(x=><button key={x.id} onMouseEnter={()=>H(x)} onMouseLeave={()=>H(null)} onFocus={()=>H(x)} onBlur={()=>H(null)} onClick={()=>go(2,{profile:x.id,status:'Ativo'})}><i style={{background:x.color}}/>{x.name}<b>{x.n}</b></button>)}</div></div>:<Empty title="Nenhum acesso ativo"/>}<button className="all" onClick={()=>go(2)}>Ver todos os acessos<PngIcon name="chevron-right" size={16}/></button></Section></div>
 <Section title="Sistemas internos" onClick={()=>go(6)} label="Ver todos"><div className="systems">{systems.slice(0,4).map(s=><button key={s.id} className="thumb" onClick={()=>pop('entity',s,{index:6})}><Image src={'/media/s'+s.id+'.webp'} alt="" width={472} height={311} sizes="(max-width: 740px) 44vw, 220px"/><b>{s.name}</b></button>)}</div></Section></>
 }

 const tab=page===9?+(filter.type||2):page
 const dataset=tab===1?requests:tab===2?grants:tab===3?revs:tab===8?logs:d[kinds[tab-4]]||[]
 const entity=page>=4&&page<=7
 const pickDate=x=>x.at?new Date(Date.parse(x.at)-10800000).toISOString().slice(0,10):tab===3?x.review:x.until
 const matches=x=>{
  const who=user(x.user)
  if(filter.q&&!textMatch(filter.q,x.name,x.email,team(x.team),x.role!=null?roles[x.role]:'',who.name,system(x.system),profile(x.profile),x.reason,x.item,x.note,x.action,user(x.actor).name,user(x.owner).name,x.id))return false
  if(entity)return true
  if(filter.system&&x.system!==+filter.system||filter.profile&&x.profile!==+filter.profile||filter.team&&who.team!==+filter.team||filter.actor&&x.actor!==+filter.actor||filter.action&&x.action!==filter.action)return false
  if(filter.from&&pickDate(x)<filter.from||filter.to&&pickDate(x)>filter.to)return false
  switch(filter.status){
   case 'Privilegiado':return active(x)&&risk(x)
   case 'Atrasada':return late(x)
   case 'Em dia':return !late(x)
   case 'Meus acessos':return x.user===d.me
   case 'Minha decisão':return decide(x)&&status(x)==='Pendente'
   case 'Meus pedidos':return x.user===d.me
   default:return !filter.status||status(x)===filter.status
  }
 }
 const filtered=dataset.filter(matches)
 const update=props=>{L(12);F({...filter,...props})}
 function exportCSV(){
 const rows=tab===8?[['Data e hora (Brasília)','Responsável','Ação','Item','Pessoa','Sistema','Detalhe'],...filtered.map(x=>[dateLabel(x.at),user(x.actor).name,x.action,x.item,user(x.user).name,system(x.system),x.note])]:
 [['Código','Pessoa','Equipe','Sistema','Perfil','Permissões','Aprovador','Situação','Risco','Validade','Revisão','Solicitado em','Justificativa','Parecer'],...filtered.map(x=>[(x.status?'S-':'A-')+x.id,user(x.user).name,team(user(x.user).team),system(x.system),profile(x.profile),rights(x).map(a=>actions[a]).join(', '),user(x.owner).name,tab===3?(late(x)?'Atrasada':'Em dia'):status(x),risk(x)?'Privilegiado':'Regular',fmt(x.until),fmt(x.review),x.at&&dateLabel(x.at),x.reason,x.decision])]
 csv(pages[tab][0],rows);flash('CSV gerado com '+filtered.length+' registros.')
 }
 function filters(){
 const optionsFor=(k,label,items)=><Select key={k} aria-label={label} value={filter[k]||''} onChange={e=>update({[k]:e.target.value})} items={[[ '',label],...items]}/>
 const states=tab===1?['Pendente','Aprovada','Recusada','Cancelada','Expirada','Meus pedidos',...(staff&&!audit?['Minha decisão']:[])]:tab===2?['Ativo','Vencido','Privilegiado','Revogado','Meus acessos']:['Atrasada','Em dia','Privilegiado']
 return <><div className="filters"><label className="inputIcon"><PngIcon name="search" size={17}/><input aria-label="Filtrar resultados" value={filter.q||''} placeholder="Pesquisar..." onChange={e=>update({q:e.target.value})}/></label>
 {!entity&&<>{tab!==8?optionsFor('status','Todas as situações',states):optionsFor('action','Todas as ações',[...new Set(logs.map(x=>x.action))])}{optionsFor('system','Todos os sistemas',options(systems))}
 {tab!==8?optionsFor('profile','Todos os perfis',options(profiles)):optionsFor('actor','Responsável',options(users))}
 {staff&&tab!==8&&optionsFor('team','Todas as equipes',options(teams))}
 {(page===8||page===9)&&<div className="ranges"><span>{tab===8?'Data do evento':tab===1?'Data do pedido':tab===3?'Revisão':'Validade'}</span>{['from','to'].map((k,i)=><label key={k}>{i?'Até':'De'}<input type="date" value={filter[k]||''} onChange={e=>update({[k]:e.target.value})}/></label>)}</div>}</>}
 <button className="soft" onClick={()=>F({type:tab})}>Limpar</button></div>
 <div className="count">{filtered.length} {filtered.length===1?'resultado':'resultados'}</div></>
 }
 function tiles(x){
 const kind=page===4?roles[x.role]:page===5?users.filter(u=>u.team===x.id).length+' pessoas':page===6?team(x.team):x.rights.length+' sistemas'
 const icon=pages[page][1]
 return <button className="tile" key={x.id} onClick={()=>pop('entity',x,{index:page})}>{page===6&&x.id<=9?<Image src={'/media/s'+x.id+'.webp'} alt="" className="cover" width={472} height={311} sizes="(max-width: 740px) 90vw, 300px"/>:page===4?<Portrait u={x} size={64}/>:<span className={'bigIcon m'+(x.id%4)}><PngIcon name={icon} size={27}/></span>}<div className="between"><h3>{x.name}</h3><PngIcon name="chevron-right" size={16}/></div><span>{kind}</span>
 {page===5?<div className="pile">{users.filter(u=>u.team===x.id).slice(0,5).map(u=><Portrait key={u.id} u={u} size={34}/>)}</div>:<small>{page===4?team(x.team):page===6?'Responsável · '+user(x.owner).name:'Consultar permissões'}</small>}</button>
 }
 function card(x,i){
 if(tab===8)return <article key={i} className="tile log"><div className="between"><Tag tone="blue">{x.item}</Tag><small>{dateLabel(x.at)}</small></div><h3>{x.action}</h3><div className="who"><Portrait u={user(x.actor)} size={32}/>{user(x.actor).name}</div><p>{[x.user&&user(x.user).name,x.system&&system(x.system)].filter(Boolean).join(' · ')}</p><small>{x.note}</small></article>
 const review=tab===3
 return <button className="tile" key={x.id} onClick={()=>show(x)}><div className="between"><small>{(x.status?'S-':'A-')+x.id}</small><Tag>{review?(late(x)?'Atrasada':'Em dia'):status(x)}</Tag></div><div className="who"><Portrait u={user(x.user)} size={46}/><span><b>{user(x.user).name}</b><small>{team(user(x.user).team)}</small></span></div><h3>{system(x.system)}</h3><div className="wrap"><Tag>{profile(x.profile)}</Tag>{risk(x)&&<Tag>Privilegiado</Tag>}{x.previous&&<Tag>Alteração</Tag>}</div><div className="end"><span>{review?'Revisão em ':'Válido até '}{fmt(review?x.review:x.until)}</span><PngIcon name="chevron-right" size={16}/></div></button>
 }
 function listing(){
 const add=entity&&admin,download=page>=8
 return <><div className="between listing"><h1>{pages[page][0]}</h1>{add?<button className="primary" onClick={()=>pop('create',{}, {rights:{}})}><PngIcon name="plus" size={18}/>Cadastrar {names[page-4].toLowerCase()}</button>:download?<button className="primary" onClick={exportCSV} disabled={!filtered.length}><PngIcon name="download" size={18}/>Exportar CSV</button>:page===1||page===2?newButton:null}</div>
 {page===9&&<div className="wrap">{[2,1,3,8].map(i=><button key={i} className={tab===i?'dark':'soft'} onClick={()=>go(9,{type:i})}>{pages[i][0]}</button>)}</div>}
 {filters()}
 {filtered.length?<div className="grid">{filtered.slice(0,limit).map((x,i)=>entity?tiles(x):card(x,i))}</div>:<Empty/>}
 {limit<filtered.length&&<button className="soft more" onClick={()=>L(limit+18)}>Mostrar mais ({filtered.length-limit})</button>}</>
 }
 function field(name,txt,items,extra={}){return <label>{txt}<Select required name={name} items={items} {...extra}/></label>}
 function askForm(x){
 const optionsSys=systems.filter(s=>x.id?s.id===x.system:![...revs,...waiting].some(g=>g.user===me.id&&g.system===s.id))
 const valid=profiles.filter(p=>p.rights.some(r=>r.system===edit.system))
 const owners=users.filter(u=>[1,2].includes(u.role)&&u.id!==me.id&&u.id!==x.user)
 if(!optionsSys.length)return <Empty title="Todos os sistemas já têm um pedido ou acesso ativo."/>
 if(!owners.length)return <Empty title="Peça ao titular para solicitar a alteração. Não há outro aprovador elegível."/>
 const selected=valid.find(y=>y.id===edit.profile)||valid[0]
 return <form className="stack" onSubmit={e=>{e.preventDefault();const f=new FormData(e.target);run({op:x.id?'change':'request',id:x.id,system:edit.system,profile:selected.id,until:f.get('until'),reason:f.get('reason'),owner:+f.get('owner')},'Pedido enviado para aprovação.')}}>
 {x.id&&<p>{user(x.user).name} · O acesso atual permanece até a aprovação.</p>}
 {field('system','Sistema',options(optionsSys),{value:edit.system,disabled:!!x.id,onChange:e=>{let system=+e.target.value;V({...edit,system,profile:1,owner:owners.find(y=>y.id===get(systems,system).owner)?.id||owners[0].id})}})}
 {field('profile','Perfil solicitado',options(valid),{value:selected.id,onChange:e=>V({...edit,profile:+e.target.value})})}
 <div className="wrap">{rights({profile:selected.id,system:edit.system}).map(n=><Tag tone="blue" key={n}>{actions[n]}</Tag>)}</div>
 {field('owner','Responsável pela aprovação',options(owners),{value:edit.owner,onChange:e=>V({...edit,owner:+e.target.value})})}
 <label>Validade<input required type="date" name="until" defaultValue={edit.until} min={plusDay(today,1)} max={plusDay(today,365)}/></label>
 <label>Justificativa<textarea name="reason" required minLength={6} maxLength={420} placeholder="Descreva a atividade que exige o acesso."/></label>
 <button disabled={busy} className="primary">Enviar solicitação</button></form>
 }
 function createForm(){
 const kind=kinds[page-4]
 function submit(e){
 e.preventDefault();const f=Object.fromEntries(new FormData(e.target))
 const rights=Object.entries(edit.rights).filter(([,v])=>v.length).map(([k,v])=>({system:+k,actions:v}))
 run({op:'create',kind,name:f.name,email:f.email,team:+f.team,owner:+f.owner,rights},'Cadastro concluído.');L(500)
 }
 return <form className="stack" onSubmit={submit}><label>Nome<input required name="name" minLength={2} maxLength={52}/></label>
  {page===4&&<><label>E-mail<input name="email" type="email" required maxLength={90} placeholder="nome@limiara.example"/></label><small>Novos usuários começam como colaboradores sem acessos. Use o domínio limiara.example.</small></>}
 {(page===6||page===4)&&field('team','Equipe',options(teams))}
 {page===6&&<>{field('owner','Responsável',options(users.filter(u=>[1,2].includes(u.role))))}<small>O sistema inicia com o perfil Leitura disponível. Crie outros perfis para ampliar as ações.</small></>}
 {page===7&&<><p>Marque somente as ações necessárias em cada sistema.</p>{systems.map(s=><fieldset key={s.id}><legend>{s.name}</legend><div className="checks">{actions.map((a,i)=><label key={a}><input type="checkbox" onChange={e=>{const v=edit.rights[s.id]||[];V({rights:{...edit.rights,[s.id]:e.target.checked?[...v,i]:v.filter(k=>k!==i)}})}}/>{a}</label>)}</div></fieldset>)}</>}
 <button className="primary" disabled={busy}>Salvar cadastro</button></form>
 }
 function detail(x){
 const req=!!x.status,mine=x.user===me.id,open=x.status==='Pendente',ok=active(x)
 const decideBtn=(name,op,style='primary')=><button className={style} onClick={()=>pop('confirm',x,{op,name})}>{name}</button>
 return <div className="stack"><div className="who"><Portrait u={user(x.user)} size={52}/><span><b>{user(x.user).name}</b><small>{team(user(x.user).team)} · {(req?'S-':'A-')+x.id}</small></span><Tag>{status(x)}</Tag></div>
 <div className="detail"><h3>{system(x.system)} · {profile(x.profile)}</h3><div className="wrap">{rights(x).map(a=><Tag key={a} tone="blue">{actions[a]}</Tag>)}{risk(x)&&<Tag>Privilegiado</Tag>}</div>
 <p>Aprovador · {user(x.owner).name}</p><p>Validade · {fmt(x.until)}</p>{req?<><p>Solicitado por {user(x.requestedBy||x.user).name} em {dateLabel(x.at)}</p>{x.previous&&<p>Alteração do acesso A-{x.previous}</p>}</>:<><p>Revisão · {fmt(x.review)} {late(x)&&<Tag>Atrasada</Tag>}</p><small>Ciclo de {risk(x)?15:30} dias, limitado à vigência do acesso.</small></>}</div>
 {req&&<><b>Justificativa</b><p>{x.reason}</p>{x.decision&&<><b>Parecer {x.decider?'· '+user(x.decider).name:''}</b><p>{x.decision}</p></>}</>}
 <div className="wrap">{req?(open&&<>{decide(x)&&<>{!expired(x)&&decideBtn('Aprovar','approve')}{decideBtn('Recusar','deny','danger')}</>}{(x.requestedBy||x.user)===me.id&&decideBtn('Cancelar pedido','cancel','soft')}</>):<>
 {ok&&handle(x)&&decideBtn('Revisar','review')}
 {ok&&(mine||handle(x))&&<button className="soft" onClick={()=>ask(x)}>Alterar</button>}
 {!x.revoked&&handle(x)&&decideBtn('Revogar','revoke','danger')}
 </>}</div>
  {!req&&ok&&mine&&<><b>Permissões deste acesso</b><div className="wrap">{actions.map((a,i)=><button key={a} className="soft" disabled={!rights(x).includes(i)} onClick={()=>run({op:'use',id:x.id,action:i},'Ação autorizada e registrada · '+a)}>{a}</button>)}</div></>}
 {req&&open&&!decide(x)&&<small>Somente {user(x.owner).name} pode decidir este pedido.</small>}</div>
 }

 function dialogContent({type,x}){
 if(type==='ask')return askForm(x)
 if(type==='create')return createForm()
 if(type==='request'||type==='grant')return detail(x)
 if(type==='confirm')return <form className="stack" onSubmit={e=>{e.preventDefault();run({op:edit.op,id:x.id,note:e.target.note.value},'Decisão registrada no histórico.')}}><p>{user(x.user).name} · {system(x.system)} · {profile(x.profile)}</p>{edit.op==='review'&&<p>Manter a permissão e agendar nova revisão em {risk(x)?15:30} dias. A validade permanece a mesma.</p>}{edit.op==='revoke'&&<p>O acesso será encerrado imediatamente.</p>}<label>Parecer<textarea autoFocus name="note" placeholder="Registre o motivo da decisão." required minLength={3} maxLength={420} /></label><button disabled={busy} className={['deny','revoke'].includes(edit.op)?'danger':'primary'}>{edit.op==='review'?'Manter acesso':edit.name}</button></form>
 if(type==='account')return <><ModalAccounts choose={choose} users={admin?users:[]} me={me.id}/><button className="soft logout" onClick={()=>run({op:'logout'})}><PngIcon name="log-out" size={17}/>Sair</button></>
  if(type==='help')return <div className="stack"><p>Os perfis organizam diferentes níveis de responsabilidade. Ao escolher um deles no login, os campos de acesso são preenchidos automaticamente.</p><p>Não insira informações pessoais, segredos ou credenciais.</p><h3>Fluxo de acesso</h3><p>Entre como Beatriz e solicite acesso. Escolha Marina para decidir. Troque para Marina, abra Solicitações e aprove ou recuse com um parecer.</p><p>Em Acessos, revise ou revogue a permissão. Use Rafael para criar cadastros e Otávio para conferir a auditoria e exportar o histórico filtrado.</p><p>A revisão é feita a cada 15 dias para perfis com aprovação ou administração e 30 dias para os demais. O vencimento bloqueia o uso mesmo sem revisão. Horário de Brasília.</p><button className="primary" onClick={()=>pop('account')}>Trocar perfil</button></div>
 if(type==='notifications')return <div className="stack">{metrics.map(([title,list,icon,n,k])=><button key={title} className="account" onClick={()=>go(n,{status:k})}><span className="accountIcon"><PngIcon name={icon} size={21}/></span><span>{title}</span><b>{list.length}</b><PngIcon name="chevron-right" size={16}/></button>)}</div>
 if(type==='entity'){
 const idx=edit.index,related=revs.filter(g=>[g.user,user(g.user).team,g.system,g.profile][idx-4]===x.id)
 return <div className="stack">{idx===6&&x.id<=9&&<Image src={'/media/s'+x.id+'.webp'} alt="" className="wide" width={472} height={311} sizes="(max-width: 545px) 88vw, 500px"/>}
 {idx===4&&<div className="who"><Portrait u={x} size={60}/><span><b>{roles[x.role]} · {team(x.team)}</b><small>{x.email}</small></span></div>}
 {idx===4&&<p>{intents[x.role]}</p>}
 {idx===5&&users.filter(u=>u.team===x.id).map(u=><button className="account" key={u.id} onClick={()=>pop('entity',u,{index:4})}><Portrait u={u}/>{u.name}<PngIcon name="chevron-right" size={16}/></button>)}
 {idx===6&&<p>{team(x.team)} · Responsável {user(x.owner).name}</p>}
 {idx>=6&&<><h3>Matriz de permissões</h3>{(idx===7?x.rights.map(r=>[system(r.system),r.actions]):profiles.map(p=>[p.name,rights({system:x.id,profile:p.id})]).filter(r=>r[1].length)).map(([label,a])=><div className="detail" key={label}><b>{label}</b><div className="wrap">{a.map(v=><Tag tone={v>=2?'purple':'blue'} key={v}>{actions[v]}</Tag>)}</div></div>)}</>}
 <h3>Acessos ativos ({related.length})</h3>{related.map(g=><Line key={g.id} x={g} review/>)}
 </div>}
 if(type==='search'){
 const list=pages.flatMap(([name],i)=>hide(i)?[]:[{name,open:()=>go(i)}])
 for(const [index,arr] of [[4,users],[5,teams],[6,systems],[7,profiles]])if(!hide(index))for(const a of arr)list.push({name:a.name,caption:pages[index][0],open:()=>pop('entity',a,{index})})
 for(const a of [...requests,...grants])list.push({name:user(a.user).name+' · '+system(a.system),caption:(a.status?'S-':'A-')+a.id+' · '+status(a),open:()=>show(a)})
 const matches=list.filter(a=>textMatch(query,a.name,a.caption)).slice(0,12)
 return <div className="stack"><input autoFocus aria-label="Buscar" placeholder="Nome, sistema ou código" value={query} onChange={e=>Q(e.target.value)}/>{matches.length?matches.map((a,i)=><button key={i} className="account" onClick={a.open}><PngIcon name="search" size={17}/><span>{a.name}<small>{a.caption}</small></span><PngIcon name="chevron-right" size={16}/></button>):<Empty/>}</div>
 }
 }
  const titles={ask:modal?.x.id?'Alterar acesso':'Nova solicitação',request:'Solicitação de acesso',grant:'Detalhes do acesso',confirm:edit.name,account:'Trocar perfil',notifications:'Central de avisos',entity:modal?.x.name,create:'Cadastrar '+names[page-4]?.toLowerCase(),help:'Ajuda da Limiara',search:'Busca rápida'}
 const errorBar=error&&<div className="error" role="alert">{error}<button onClick={()=>run({op:'state'})}>Atualizar dados</button></div>
 return <div className={'shell'+(drawer?' opened':'')+(compact?' compact':'')} aria-busy={busy}>
 {drawer&&<button className="shade" aria-label="Fechar menu" onClick={()=>D(false)}/>}
 <aside><div className="brand"><button onClick={()=>go(0)} aria-label="Página inicial">{logo}<Image className="mark" src="/media/icon.png" alt="" width={96} height={106} sizes="39px"/></button><button className="mobile icon" onClick={()=>D(false)} aria-label="Fechar menu"><PngIcon name="x"/></button></div>
 <nav>{pages.map(([label,icon],i)=>hide(i)?null:<div key={i}>{[0,4,8].includes(i)&&<div className="navtitle">{{0:'Principal',4:'Gestão',8:'Controle'}[i]}</div>}<button title={label} aria-label={label} aria-current={page===i?'page':undefined} onClick={()=>go(i)}><PngIcon name={icon}/><span>{label}</span>{i===1&&waiting.length>0&&<b>{waiting.length}</b>}</button></div>)}</nav>
 <div className="bottom"><button onClick={()=>pop('help')} title="Ajuda"><PngIcon name="help-circle"/><span>Ajuda</span></button><button onClick={()=>pop('account')} title="Trocar perfil"><PngIcon name="user-round-cog"/><span>Trocar perfil</span></button><button onClick={()=>run({op:"logout"})} title="Sair"><PngIcon name="log-out"/><span>Sair</span></button></div>
 </aside>
 <div className="content"><header><button className="mobile icon" aria-label="Abrir menu" onClick={()=>D(true)}><PngIcon name="menu"/></button><button className="desktop icon" aria-label="Alternar menu" onClick={()=>C(!compact)}>{compact?<PngIcon name="panel-left-open"/>:<PngIcon name="panel-left-close"/>}</button>
 <div className="mobileBrand">{logo}</div><b className="crumb">{pages[page][0]}</b>
 <button className="search" aria-label="Buscar" onClick={()=>pop('search')}><PngIcon name="search" size={18}/><span>Buscar...</span><kbd>Ctrl K</kbd></button>
 <button className="icon bell" onClick={()=>pop('notifications')} aria-label="Avisos"><PngIcon name="bell" size={20}/>{!!(waiting.length+overdue.length)&&<i/>}</button>
 <button className="identity" aria-label="Meu perfil" onClick={()=>pop('account')}><Portrait u={me} size={40}/><span><b>{me.name}</b><small>{roles[me.role]}</small></span><PngIcon name="chevron-down" size={16}/></button></header>
 <main>{!modal&&errorBar}{page===0?dashboard():listing()}</main><Footer/></div>
 {modal&&<Dialog key={modal.type} title={titles[modal.type]} close={close}>{dialogContent(modal)}{errorBar}</Dialog>}
 {toast&&<div role="status" className="toast"><PngIcon name="check-check" size={18}/>{toast}</div>}
 {busy&&<div className="progress"/>}
 </div>
}

