export const day=(delta=0)=>new Date(Date.now()+delta*86400000-10800000).toISOString().slice(0,10)
export const actions=['Consultar','Editar','Aprovar','Administrar']
export const roles=['Colaborador','Gestora','Administrador','Auditor']
export function seed(){
 const teams=['Operações','Tecnologia','Financeiro','Governança','Comercial','Pessoas','Jurídico','Atendimento'].map((name,id)=>({id:id+1,name}))
 const users=['Marina Costa','Rafael Nunes','Beatriz Lima','Otávio Reis','Alice Tanaka','Lucas Almeida','Sofia Lopes','Caio Motta','Camila Duarte','Renato Aoki','Isabela Santos','André Melo','Fernanda Luz','Bruno Castro','Helena Prado','Daniel Ramos'].map((name,i)=>({id:i+1,name,team:[1,2,3,4,6,2,5,7,1,2,8,3,1,5,7,4][i],role:[1,2,0,3][i]??0,email:name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(' ','.')+'@limiara.example'}))
 const systems=['Financeiro','Portal de Pessoas','Infraestrutura','Logística','CRM Comercial','Inteligência de Dados','Contratos','Central de Suporte','Projetos'].map((name,i)=>({name,id:i+1,owner:i===2||i===5?2:1,team:[3,6,2,1,5,4,7,8,1][i]}))
 const profiles=['Leitura','Edição','Aprovação','Administração'].map((name,i)=>({name,id:i+1,rights:systems.map(s=>({system:s.id,actions:[[0],[0,1],[0,2],[0,1,2,3]][i]}))}))
 const grants=[],requests=[],logs=[]
 function record(at,actor,action,item,user,system,note){
  logs.push({owner:grants.find(g=>g.user===user&&g.system===system)?.owner??requests.find(r=>r.user===user&&r.system===system)?.owner,at:new Date(at).toISOString(),actor,action,item,user,system,note})
 }
 const people=[3,5,6,7,8,9,10,11,12,13,14,15,16,1,2]
 const reasons=['Conferir os documentos do fechamento mensal.','Atualizar os dados da equipe durante a substituição.','Validar as entregas previstas para o trimestre.','Acompanhar a implantação do novo processo.','Revisar os indicadores da unidade regional.','Conferir os registros da migração de dados.','Atender às demandas da auditoria interna.','Dar suporte à integração de novos colaboradores.']
 for(let i=0;i<68;i++){
 const user=people[i%15],system=1+(i%15*5+Math.floor(i/15)*2)%9,profile=i%17===0?4:i%7===0?3:i%3===1?2:1,owner=user===1?2:user===2?1:systems[system-1].owner
 const at=Date.now()-(15+i)*86400000-2412000*(i%19)
 const g={id:i+1,user,system,profile,owner,until:day(i%14===0?-4:10+i%60),review:day(i%8===2?-3:1+i%27),revoked:false}
 grants.push(g)
 record(at-6600000,user,'Solicitou acesso','S-'+(301+i),user,system,reasons[i%8])
 record(at,owner,'Aprovou acesso','A-'+g.id,user,system,profiles[profile-1].name+' até '+g.until)
 requests.push({...g,id:301+i,at:new Date(at-6600000).toISOString(),status:'Aprovada',reason:reasons[i%8],grant:g.id,decision:'Acesso limitado ao período solicitado.'})
 }
 const queue=[[3,5,2],[6,1,3],[5,7,1],[12,2,1],[15,1,2],[7,4,2],[11,5,1],[8,2,3],[13,3,1],[14,6,2],[10,7,2],[16,8,1]]
 queue.forEach(([user,system,profile],i)=>{
 while(grants.some(g=>g.user===user&&g.system===system))system=system%9+1
 const owner=i===8||i===9?2:1,at=Date.now()-(i*i*61+12+i*8)*60000,reason=reasons[(i+3)%8]
 const r={id:401+i,user,system,profile,owner,reason,until:day(12+i*2),at:new Date(at).toISOString(),status:i>=10?'Recusada':'Pendente'}
 record(at,user,'Solicitou acesso','S-'+r.id,user,system,reason)
 if(i>=10){r.decision='A atividade está coberta pelo perfil atual.';record(at+300000,owner,'Recusou acesso','S-'+r.id,user,system,r.decision)}
 requests.push(r)
 })
 return {users,teams,systems,profiles,requests:requests.sort((a,b)=>b.at.localeCompare(a.at)),grants,logs:logs.sort((a,b)=>b.at.localeCompare(a.at))}
}
