'use client'
import {useState,useSyncExternalStore} from 'react'
import Link from 'next/link'
import Image from 'next/image'
import {Eye,EyeOff,Mail,LockKeyhole,Check,House} from 'lucide-react'
import {examples} from '../../backend/demo'
import {Identity,Credit} from '../entry'
const subscribeSearch=listener=>{window.addEventListener('popstate',listener);return()=>window.removeEventListener('popstate',listener)}
const getSearch=()=>window.location.search
const getServerSearch=()=>''
export default function Login(){
 const search=useSyncExternalStore(subscribeSearch,getSearch,getServerSearch)
 const params=new URLSearchParams(search),initial=examples.find(a=>a.id===Number(params.get('perfil')))
 const [email,emailTo]=useState(null),[pass,passTo]=useState(null),[visible,show]=useState(false),[waiting,busy]=useState(false),[msg,say]=useState(null)
 const emailValue=email??initial?.email??'',passValue=pass??initial?.password??''
 const message=msg??(params.has('expirada')?'Sua sessão expirou. Entre novamente.':'')
 function choose(a){emailTo(a.email);passTo(a.password);show(false);say('')}
 async function submit(e){
  e.preventDefault()
  if(waiting)return
  if(!emailValue.trim().toLowerCase().endsWith('@limiara.example'))return say('Escolha um dos perfis disponíveis acima.')
  busy(true);say('')
  try{
   const r=await fetch('/api/limiara',{method:'POST',headers:{'content-type':'application/json','x-limiara':sessionStorage.getItem('lm')||''},body:JSON.stringify({op:'login',email:emailValue,password:passValue})})
   const body=await r.json()
   if(!r.ok||!body.session){say(body.error||'Verifique os dados e tente novamente.');busy(false);return}
   sessionStorage.setItem('lm',body.session);sessionStorage.removeItem('out')
   location.replace('/painel')
  }catch{busy(false);say('A conexão falhou. Tente novamente.')}
 }
 return <div className="entry doorway"><div className="mast"><Identity/><Link href="/" className="backHome"><House size={17}/>Início</Link></div>
 <main className="enterGrid">
 <div className="photoLogin"><Image src="/media/escada.webp" alt="Luz natural sobre uma escadaria dourada" width={1122} height={1402} sizes="(max-width: 800px) 1px, 48vw"/><div>Quem acessa,<br/><em>até quando?</em></div></div>
 <form className="signinForm" autoComplete="off" onSubmit={submit}>
 <h1>Fazer login</h1><p>Selecione um perfil para preencher os dados de acesso.</p>
 <div className="people">{examples.map(a=><button type="button" key={a.id} aria-pressed={emailValue===a.email} disabled={waiting} onClick={()=>choose(a)}><Image src={'/media/u'+a.id+'.webp'} alt="" width={180} height={180} sizes="36px"/><span><b>{a.name}</b><small>{a.role}</small></span>{emailValue===a.email&&<Check size={15}/>}</button>)}</div>
 <label htmlFor="mail">E-mail</label><div className="loginField"><Mail/><input id="mail" type="email" value={emailValue} readOnly={waiting} onChange={e=>{emailTo(e.target.value);say('')}} autoComplete="off" required placeholder="nome@limiara.example"/></div>
 <label htmlFor="pass">Senha</label><div className="loginField"><LockKeyhole/><input id="pass" type={visible?'text':'password'} value={passValue} readOnly={waiting} onChange={e=>{passTo(e.target.value);say('')}} autoComplete="new-password" required placeholder="Senha do perfil"/><button disabled={waiting} type="button" aria-label={visible?'Ocultar senha':'Mostrar senha'} onClick={()=>show(!visible)}>{visible?<EyeOff/>:<Eye/>}</button></div>
 {message&&<p role="alert">{message}</p>}
 <button disabled={waiting} className="entryBtn">{waiting?'Entrando…':'Entrar'}</button>
 </form>
 </main><Credit/></div>
}
