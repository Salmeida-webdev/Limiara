import {day,actions} from './seed.js'
export class Fault extends Error {constructor(message,status=400){super(message);this.status=status}}
const check=(ok,msg='Operação não autorizada para este perfil.',code=403)=>{if(!ok)throw new Fault(msg,code)}
const field=(s,min=2,max=70)=>{check(typeof s==='string'&&s.trim().length>=min&&s.trim().length<=max,'Confira os campos e a justificativa.',400);return s.trim()}
const pick=(list,id)=>{let v=list.find(x=>x.id===id);check(v,'Item não encontrado.',404);return v}
const idFor=list=>Math.max(0,...list.map(x=>x.id))+1
const active=g=>!g.revoked&&g.until>=day()
const rights=(d,g)=>pick(d.profiles,g.profile).rights.find(r=>r.system===g.system)?.actions||[]
const scope=(u,x)=>u.role>=2||x.user===u.id||(u.role===1&&x.owner===u.id)
const canHandle=(u,x)=>u.id!==x.user&&((u.role===1&&x.owner===u.id)||u.role===2)
export function view(d,u){
 const grants=d.grants.filter(x=>scope(u,x)),requests=d.requests.filter(x=>scope(u,x))
 const people=new Set([...grants,...requests].map(x=>x.user))
 const logs=d.logs.filter(l=>u.role>=2||l.user===u.id||l.actor===u.id||(u.role===1&&l.owner===u.id))
 const users=d.users.filter(x=>u.role>=2||x.role===1||x.role===2||people.has(x.id)||x.id===u.id).map(x=>u.role>=2||u.id===x.id?x:{...x,email:undefined})
 return {...d,me:u.id,today:day(),grants,requests,users,logs}
}
export function operate(d,u,p){
 const now=new Date().toISOString(),what=p.op
 const record=(action,item,x,note)=>{d.logs.unshift({at:now,actor:u.id,action,item,user:x.user,system:x.system,note,owner:x.owner})}
 if(what==='create'){
  check(u.role===2)
  const {kind}=p
  const labels={users:'usuário',teams:'equipe',profiles:'perfil',systems:'sistema'}
  check(Object.hasOwn(labels,kind))
  const list=d[kind],name=field(p.name,2,52)
  check(!list.some(x=>x.name.toLowerCase()===name.toLowerCase()),'Esse nome já está em uso.',409)
  const obj={id:idFor(list),name}
  if(kind==='users'||kind==='systems')obj.team=pick(d.teams,p.team).id
  if(kind==='users'){
   obj.email=field(p.email,5,90).toLowerCase()
   check(/^[a-z0-9._+-]+@[a-z0-9.-]+\.example$/.test(obj.email)&&!list.some(x=>x.email===obj.email),'Use um e-mail fictício único terminado em .example.',400)
   obj.role=0
  }
  if(kind==='systems'){
   const owner=pick(d.users,p.owner);check([1,2].includes(owner.role));obj.owner=p.owner
   d.profiles.find(x=>x.id===1).rights.push({system:obj.id,actions:[0]})
  }
  if(kind==='profiles'){
   const seen=new Set()
   check(Array.isArray(p.rights)&&p.rights.length>0&&p.rights.length<=d.systems.length,'Defina pelo menos uma permissão.',400)
   obj.rights=p.rights.map(r=>{
    check(r&&Array.isArray(r.actions)&&r.actions.length>0&&r.actions.length<=4&&r.actions.every(a=>[0,1,2,3].includes(a))&&!seen.has(r.system),'Matriz inválida.',400)
    seen.add(r.system);return {system:pick(d.systems,r.system).id,actions:[...new Set(r.actions)]}
   })
  }
  list.push(obj)
  record('Cadastrou '+labels[kind],name,kind==='users'?{user:obj.id}:kind==='systems'?{system:obj.id}:{},obj.rights?obj.rights.map(r=>pick(d.systems,r.system).name+' • '+r.actions.map(a=>actions[a]).join(', ')).join(' / '):name)
  return
 }
 if(what==='request'||what==='change'){
  check(u.role!==3)
  const old=what==='change'?pick(d.grants,p.id):null
  if(old)check((old.user===u.id||canHandle(u,old))&&active(old))
  const user=old?.user??u.id,system=old?.system??pick(d.systems,p.system).id
  const owner=pick(d.users,p.owner)
  check(owner.id!==user&&[1,2].includes(owner.role)&&(!old||owner.id!==u.id||old.user===u.id),'Escolha outro aprovador autorizado.',403)
  const r={id:idFor(d.requests),user,system,profile:pick(d.profiles,p.profile).id,owner:owner.id,at:now,until:p.until,reason:field(p.reason,6,420),status:'Pendente',previous:old?.id,requestedBy:u.id}
  check(rights(d,r).length,'Este perfil não se aplica ao sistema.',400)
  check(typeof r.until==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(r.until)&&r.until>day()&&r.until<=day(365)&&new Date(r.until+'T00:00:00Z').toJSON()?.slice(0,10)===r.until,'A validade deve ser de 1 a 365 dias.',400)
  check(!d.requests.some(x=>x.user===user&&x.system===system&&x.status==='Pendente'&&x.until>=day()),'Já existe uma solicitação pendente para este sistema.',409)
  if(!old)check(!d.grants.some(g=>active(g)&&g.user===user&&g.system===system),'Você já possui acesso. Use a opção Alterar em Acessos.',409)
  else check(old.until!==r.until||old.profile!==r.profile,'Modifique a validade ou o perfil.',400)
  d.requests.unshift(r)
  record(old?'Solicitou alteração':'Solicitou acesso','S-'+r.id,r,pick(d.profiles,r.profile).name+' • '+r.until+' • '+r.reason)
  return
 }
 if(['approve','deny','cancel'].includes(what)){
  const r=pick(d.requests,p.id)
  if(what==='cancel')check((r.requestedBy??r.user)===u.id&&u.role!==3)
  else check(canHandle(u,r)&&u.id===r.owner&&r.requestedBy!==u.id)
  check(r.status==='Pendente','Esta solicitação já teve uma decisão.',409)
  const accepted=what==='approve'
  if(accepted){
   check(r.until>=day(),'O prazo solicitado já terminou.',409)
   const before=r.previous&&pick(d.grants,r.previous)
   check(!before||active(before),'O acesso original não está mais ativo.',409)
   check(!d.grants.some(g=>active(g)&&g.user===r.user&&g.system===r.system&&g.id!==r.previous),'Acesso duplicado.',409)
   check(rights(d,r).length)
   const g={user:r.user,system:r.system,profile:r.profile,until:r.until,owner:r.owner,id:before?.id??idFor(d.grants),review:day(rights(d,r).some(a=>a>=2)?15:30),revoked:false}
   if(before)Object.assign(before,g);else d.grants.unshift(g)
   r.grant=g.id
  }
  r.status=accepted?'Aprovada':what==='deny'?'Recusada':'Cancelada'
  r.decision=field(p.note,3,420);r.decided=now;r.decider=u.id
  record(accepted?(r.previous?'Alterou acesso':'Aprovou acesso'):what==='deny'?'Recusou acesso':'Cancelou pedido','S-'+r.id+(r.grant?' / A-'+r.grant:''),r,pick(d.profiles,r.profile).name+' • '+r.until+' • '+r.decision)
  return
 }
 if(['review','revoke','use'].includes(what)){
  const g=pick(d.grants,p.id)
  if(what==='use'){
   check(g.user===u.id&&active(g)&&rights(d,g).includes(p.action),'Ação bloqueada pela matriz ou pela validade do acesso.')
   record('Simulou ação','A-'+g.id,g,actions[p.action]+' • ambiente fictício')
   return
  }
  check(canHandle(u,g))
  check(!g.revoked,'O acesso já foi revogado.',409)
  if(what==='review'){
   check(active(g),'Acesso vencido. Solicite uma nova concessão.',409)
   g.review=day(rights(d,g).some(a=>a>=2)?15:30);g.reviewed=now
  }else{
   g.revoked=true;g.revokedAt=now
   for(const r of d.requests)if(r.previous===g.id&&r.status==='Pendente'){r.status='Cancelada';r.decision='Acesso revogado';r.decided=now;r.decider=u.id;record('Cancelou alteração','S-'+r.id,r,r.decision)}
  }
  record(what==='review'?'Revisou acesso':'Revogou acesso','A-'+g.id,g,field(p.note,3,420))
  return
 }
 throw new Fault('Operação desconhecida.')
}
