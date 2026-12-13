import {examples} from './demo.js'
import {view,operate,Fault} from './rules.js'
import {seed} from './seed.js'
const digest=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),v=>v.toString(16).padStart(2,'0')).join('')
export function localStorageForTests(){
 let row={revision:1,data:JSON.stringify(seed())},logs=[],tokens=new Map()
 return async b=>{
  if(b.type==='read')return {row,logs,person:tokens.get(b.digest)}
  if(b.type==='login'){tokens.delete(b.digest);tokens.set(b.next,b.person);return}
  if(b.type==='logout'){tokens.delete(b.digest);return}
  if(b.rev!==row.revision)return {ok:false}
  row={revision:row.revision+1,data:b.data};logs=b.events.concat(logs);return {ok:true}
 }
}
export async function handle(p,token,db){
 const login=p.op==='login'
 const example=login&&examples.find(a=>typeof p.email==='string'&&a.email===p.email.trim().toLowerCase()&&a.password===p.password)
 if(login&&!example)throw new Fault('E-mail ou senha incorretos. Selecione uma das quatro contas.',401)
 if(!login&&!token)throw new Fault('Faça login para continuar.',401)
 const hash=await digest(token)
 if(p.op==='logout'){
  await db({type:'logout',digest:hash})
  const next=examples.some(a=>a.id===p.next)?p.next:undefined
  return {ok:true,...(next===undefined?{}:{next})}
 }
 const {row,logs,person}=await db({type:'read',digest:hash})
 if(!row)throw new Fault('A base ainda não foi inicializada.',503)
 const d=JSON.parse(row.data),archive=d.logs
 d.logs=logs.concat(archive)
 const switching=p.op==='switch'
 if(switching&&(!person||person!==2||!Number.isInteger(p.person)||p.person<=4))throw new Fault('Troca não autorizada.',403)
 const u=d.users.find(x=>x.id===(login?example.id:switching?p.person:person))
 if(!u||(login&&u.email!==example.email))throw new Fault('Faça login novamente.',401)
 let session
 if(login||switching){
  if(switching&&u.role!==0)throw new Fault('Perfil indisponível.',403)
  session=crypto.randomUUID()+crypto.randomUUID()
  await db({type:'login',digest:hash,next:await digest(session),person:u.id})
 }else if(p.op!=='state'){
  if(p.revision!==row.revision)throw new Fault('Há dados novos. Atualize o painel antes de repetir a operação.',409)
  const count=d.logs.length
  operate(d,u,p)
  const events=d.logs.slice(0,d.logs.length-count)
  const data=JSON.stringify({...d,logs:archive})
  if(data.length>950000)throw new Fault('A demonstração atingiu o limite de registros.',409)
  const changed=await db({type:'commit',rev:row.revision,data,events})
  if(!changed.ok)throw new Fault('Dados alterados em outra sessão. Atualize a página.',409)
  row.revision++
 }
 return {...view(d,u),revision:row.revision,session}
}
