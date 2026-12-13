import {examples} from './demo.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {handle,localStorageForTests} from './service.js'
import {seed,day} from './seed.js'
const scenario=()=>{
 const db=localStorageForTests()
 let rev=1
 const login=async person=>{
  if(person>4){const admin=await login(2);return handle({op:'switch',person},admin.session,db)}
  return handle({...examples.find(x=>x.id===person),op:'login'},'',db)
 }
 async function act(s,op,p={}){
 const r=await handle({op,revision:rev,...p},s.session,db)
 rev=r.revision
 return r
 }
 return {db,login,act}
}
const rejected=(p,status=403)=>assert.rejects(p,e=>e.status===status)
const note='Justificativa fictícia para revisão.'
test('bloqueia sessões inválidas e reutilização após saída',async()=>{
 const {db,login,act}=scenario()
 await rejected(handle({op:'state'},'',db),401)
 const ana=await login(3)
 await act(ana,'logout')
 await rejected(act(ana,'state'),401)
})
test('menor privilégio e separação de escopo',async()=>{
 const {login,act}=scenario(),b=await login(3),m=await login(1),a=await login(2),o=await login(4)
 assert(b.grants.every(x=>x.user===3)&&b.requests.every(x=>x.user===3))
 assert(m.grants.every(x=>x.user===1||x.owner===1))
 for(const s of [b,m,o])await rejected(act(s,'create',{kind:'teams',name:'Teste',role:2}))
 for(const s of [b,o,a])await rejected(act(s,'approve',{id:401,note}))
 await rejected(act(o,'request'))
 await rejected(act(o,'revoke',{id:2,note}))
 await rejected(act(b,'review',{id:2,note}))
 await rejected(act(m,'review',{id:a.grants.find(x=>x.user===1).id,note}))
 await rejected(act(m,'request',{owner:1,system:1,profile:4,until:day(5),reason:note}))
})
test('decisão, recusa e prevenção de decisões duplicadas',async()=>{
 const {login,act}=scenario(),m=await login(1)
 const r=await act(m,'deny',{id:401,note})
 assert.equal(r.requests.find(r=>r.id===401).status,'Recusada')
 assert.equal(r.logs[0].actor,1);assert(r.logs[0].at)
 await rejected(act(m,'approve',{id:401,note}),409)
 await rejected(act(m,'approve',{id:402,note,revision:1}),409)
})
test('solicitar, aprovar, testar, alterar, revisar e revogar',async()=>{
 const {login,act}=scenario(),m=await login(1),b=await login(3)
 const args={system:1,owner:1,profile:1,reason:note,until:day(35)}
 await rejected(act(b,'request',{...args,until:day(-1)}),400)
 const id=(await act(b,'request',args)).requests[0].id
 await rejected(act(b,'request',args),409)
 await rejected(act(b,'approve',{id,note}))
 const g=(await act(m,'approve',{id,note})).grants[0]
 assert.equal(g.review,day(30))
 await act(b,'use',{id:g.id,action:0})
 await rejected(act(b,'use',{id:g.id,action:1}))
 await rejected(act(m,'use',{id:g.id,action:0}))
 const change=(await act(b,'change',{...args,id:g.id,profile:3})).requests[0]
 await rejected(act(b,'use',{id:g.id,action:2}))
 await act(m,'approve',{id:change.id,note})
 await act(b,'use',{id:g.id,action:2})
 assert.equal((await act(m,'review',{id:g.id,note})).grants[0].review,day(15))
 const end=await act(m,'revoke',{id:g.id,note})
 assert(end.grants[0].revoked)
 await rejected(act(b,'use',{id:g.id,action:0}))
 assert.equal(end.logs[0].action,'Revogou acesso')
})
test('cadastros e aplicação de matriz diferente por sistema',async()=>{
 const {login,act}=scenario(),a=await login(2)
 const add=(kind,name,p)=>act(a,'create',{kind,name,...p})
 const team=(await add('teams','Pesquisa')).teams.at(-1).id
 const u=(await add('users','Nara Souza',{team,email:'nara@limiara.example',role:2})).users.at(-1)
 assert.equal(u.role,0)
 const system=(await add('systems','Dados de testes',{team,owner:2})).systems.at(-1).id
 const profile=(await add('profiles','Controle parcial',{rights:[{system,actions:[0,1]},{system:2,actions:[0]}]})).profiles.at(-1).id
 const b=await login(u.id)
 const req={system,profile,owner:2,until:day(9),reason:note}
 await rejected(act(b,'request',{...req,system:3}),400)
 for(const n of [system,2]){
 const x=await act(b,'request',{...req,system:n})
 const id=(await act(a,'approve',{id:x.requests[0].id,note})).grants[0].id
 await act(b,'use',{id,action:0})
 if(n===2)await rejected(act(b,'use',{id,action:1}))
 else await act(b,'use',{id,action:1})
 }
})
test('acesso vencido não autoriza uso ou revisão',async()=>{
 const {login,act}=scenario(),m=await login(1),b=await login(3)
 await rejected(act(b,'use',{id:1,action:0}))
 await rejected(act(m,'review',{id:1,note}),409)
})
test('dados iniciais sem duplicidade e sem autoaprovação',()=>{
 const data=seed()
 assert.equal(new Set(data.grants.map(x=>x.user+'-'+x.system)).size,data.grants.length)
 assert(data.requests.every(x=>x.user!==x.owner))
})
test('entrada exige e-mail e senha e ignora o papel enviado pelo cliente',async()=>{
 const {db,login,act}=scenario()
 await rejected(handle({op:'login',person:2},'',db),401)
 await rejected(handle({op:'login',email:examples[0].email,password:'inválida'},'',db),401)
 const s=await handle({...examples[1],op:'login',person:2,role:2},'',db)
 assert.equal(s.me,3)
 await rejected(act(s,'switch',{person:2}))
 await rejected(act(s,'switch',{person:6}))
 const a=await login(2)
 await rejected(act(a,'switch',{person:1}))
 await act(a,'logout')
 await rejected(act(a,'state'),401)
})
test('saída preserva apenas o destino válido de um perfil demonstrativo',async()=>{
 const {db,login}=scenario(),a=await login(2)
 assert.deepEqual(await handle({op:'logout',next:3},a.session,db),{ok:true,next:3})
 const m=await login(1)
 assert.deepEqual(await handle({op:'logout',next:'/painel'},m.session,db),{ok:true})
})
