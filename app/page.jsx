'use client'

import { useState } from 'react'
import Image from 'next/image'
import {
  Activity, ArrowDown, ArrowRight, ArrowUpRight, Check, CheckCheck,
  ChevronDown, CircleCheck, ClipboardCheck, Clock3, FileClock, Fingerprint,
  History, KeyRound, Layers3, LockKeyhole, Menu, ShieldCheck, X
} from 'lucide-react'
import { Identity, Credit } from './entry'

const flow = [
  {
    label: '01 · Solicitação', title: 'O pedido começa com uma atividade.',
    copy: 'A pessoa escolhe o sistema e o perfil, explica o motivo e define por quanto tempo precisa do acesso.',
    who: 'Beatriz Lima', role: 'Colaboradora', avatar: 3, system: 'Financeiro', profile: 'Leitura',
    detail: 'Conferir os documentos do fechamento mensal.', icon: ClipboardCheck,
    phase: 'Aguardando decisão', badge: 'Pedido recebido', color: 'blue'
  },
  {
    label: '02 · Aprovação', title: 'A decisão fica com a pessoa responsável.',
    copy: 'A responsável recebe o pedido, avalia a justificativa e registra um parecer. Ninguém aprova o próprio acesso.',
    who: 'Marina Costa', role: 'Aprovadora', avatar: 1, system: 'Financeiro', profile: 'Leitura',
    detail: 'Acesso concedido para a conferência solicitada.', icon: ShieldCheck,
    phase: 'Decisão registrada', badge: 'Aprovado', color: 'green'
  },
  {
    label: '03 · Vigência', title: 'A permissão tem uma data para terminar.',
    copy: 'O acesso vale somente durante o período concedido. Quando vence, as operações protegidas deixam de ser aceitas.',
    who: 'Beatriz Lima', role: 'Acesso concedido', avatar: 3, system: 'Financeiro', profile: 'Leitura',
    detail: 'Consultar. Sem edição, aprovação ou administração.', icon: Clock3,
    phase: 'Válido até 31 mar', badge: 'Prazo definido', color: 'gold'
  },
  {
    label: '04 · Revisão', title: 'Acesso e decisão continuam visíveis.',
    copy: 'A equipe revisa os acessos, sinaliza privilégios e consulta quem pediu, aprovou, alterou ou revogou cada permissão.',
    who: 'Histórico de acesso', role: 'Auditoria', avatar: 4, system: 'Financeiro', profile: 'Leitura',
    detail: 'Solicitado por Beatriz · aprovado por Marina.', icon: History,
    phase: 'Registro auditável', badge: 'Histórico completo', color: 'blue'
  }
]

const capabilities = [
  { title: 'Permissão com limite claro', copy: 'Associe perfis a sistemas e ações. Um perfil pode consultar sem receber permissão para editar, aprovar ou administrar.', icon: KeyRound, tone: 'amber', sample: 's1.webp', alt: 'Moedas em uma mesa iluminada, representando o sistema financeiro' },
  { title: 'Decisão com contexto', copy: 'Justificativa, responsável, prazo e parecer acompanham cada solicitação do começo ao fim.', icon: ClipboardCheck, tone: 'periwinkle', sample: 's2.webp', alt: 'Duas pessoas revisam um projeto em conjunto' },
  { title: 'Revisão que chama atenção', copy: 'Acessos vencidos, revisões atrasadas e perfis privilegiados ganham destaque no painel.', icon: Activity, tone: 'peach', sample: 's3.webp', alt: 'Infraestrutura digital em uma sala de servidores' },
  { title: 'Histórico para conferir', copy: 'Filtre decisões, pessoas, sistemas e períodos. Exporte o resultado em CSV.', icon: FileClock, tone: 'mint', sample: 's7.webp', alt: 'Livros de referência em uma biblioteca iluminada' }
]

const faq = [
  ['Como acesso cada perfil?', 'Na página Entrar, escolha Marina, Rafael, Beatriz ou Otávio. Os campos de acesso são preenchidos automaticamente. Confirme para abrir a área correspondente ao perfil.'],
  ['O que muda de um perfil para outro?', 'A colaboradora solicita e consulta os próprios acessos. A gestora decide pedidos atribuídos a ela e revisa concessões sob sua responsabilidade. O administrador mantém cadastros e pode rever a equipe. O auditor consulta histórico e relatórios.'],
  ['O acesso vencido continua funcionando?', 'Não. A validade é verificada pelo servidor. Depois do vencimento, as ações protegidas são bloqueadas até uma nova concessão.'],
  ['Como as permissões são verificadas?', 'Cada ação é conferida no servidor de acordo com o perfil, o sistema e o prazo de acesso. As decisões também ficam registradas no histórico.'],
  ['Posso exportar relatórios?', 'Sim. A tela de Auditoria e os relatórios permitem filtrar os registros disponíveis ao perfil e exportá-los como CSV.']
]

function Eyebrow({ children, n }) {
  return <div className="lpEyebrow"><span>{n}</span><i />{children}</div>
}

function DemoCard({ item, index }) {
  const Icon = item.icon
  return <div className={'flowDemo tone-' + item.color} key={index}>
    <div className="flowDemoTop"><span className="liveTag"><i /> {item.badge}</span><span className="flowCode">LM · 0{index + 1}</span></div>
    <div className="flowSubject"><Image src={'/media/u' + item.avatar + '.webp'} alt="" width={180} height={180} sizes="39px"/><span><strong>{item.who}</strong><small>{item.role}</small></span><button aria-label="Ver registro"><ArrowUpRight size={17}/></button></div>
    <div className="flowRequest"><span className="flowIcon"><Icon size={18}/></span><span><small>SISTEMA · {item.profile.toUpperCase()}</small><strong>{item.system}</strong></span><span className="statusPill">{item.phase}</span></div>
    <div className="flowDetail"><span>JUSTIFICATIVA</span><p>{item.detail}</p></div>
    <div className="flowDemoBottom"><span><Clock3 size={14}/> Validade definida</span><span><LockKeyhole size={14}/> Acesso controlado</span></div>
    <div className="flowStamp"><Check size={18}/></div>
  </div>
}

export default function Home() {
  const [activeFlow, setActiveFlow] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)

  return <div className="landing">
    <header className="lpHeader">
      <div className="lpHeaderInner">
        <Identity/>
        <nav className={menuOpen ? 'lpNav isOpen' : 'lpNav'} aria-label="Navegação principal">
          <a href="#plataforma" onClick={()=>setMenuOpen(false)}>Plataforma</a>
          <a href="#fluxo" onClick={()=>setMenuOpen(false)}>Como funciona</a>
          <a href="#governanca" onClick={()=>setMenuOpen(false)}>Governança</a>
          <a href="#duvidas" onClick={()=>setMenuOpen(false)}>Dúvidas</a>
        </nav>
        <a href="/login" className="lpHeaderCta">Acessar o sistema <ArrowUpRight size={16}/></a>
        <button className="lpMenu" aria-label={menuOpen?'Fechar menu':'Abrir menu'} aria-expanded={menuOpen} onClick={()=>setMenuOpen(!menuOpen)}>{menuOpen?<X/>:<Menu/>}</button>
      </div>
    </header>

    <main>
      <section className="lpHero" aria-labelledby="hero-title">
        <div className="lpHeroText">
          <Eyebrow n="01">Governança de acessos</Eyebrow>
          <h1 id="hero-title">Cada acesso<br/>tem um motivo.<br/><em>E um limite.</em></h1>
          <p>Solicite, aprove e revise permissões com prazos definidos e histórico de decisões em um só lugar.</p>
          <div className="lpHeroActions"><a className="lpButton lpButtonGold" href="/login">Solicitar acesso <ArrowRight size={17}/></a><a className="lpTextLink" href="#fluxo">Entender o fluxo <ArrowDown size={16}/></a></div>
        </div>
        <div className="lpHeroVisual">
          <div className="heroPhoto"><Image src="/media/trabalho.webp" alt="Profissional em um escritório, analisando acessos" width={1254} height={1254} sizes="(max-width: 800px) 88vw, 538px" fetchPriority="high"/><span className="photoLabel">UM ACESSO DE CADA VEZ <i>·</i> Limiara</span></div>
          <div className="heroNote"><span className="heroNoteIcon"><ShieldCheck size={22}/></span><span><b>Acesso aprovado</b><small>Financeiro · Leitura</small></span><span className="heroCheck"><Check size={15}/></span></div>
          <div className="heroIndex"><span>POLÍTICA</span><b>01</b><i/></div>
        </div>
        <div className="heroFootnote"><span>CONTROLE DE ACESSO</span><span>01 — 04</span><span>Solicitar · decidir · revisar</span></div>
      </section>

      <section className="lpSequence" aria-label="Etapas de controle de acesso">
        <span className="sequenceLabel">UM CICLO COMPLETO</span>
        {['Solicitação','Justificativa','Aprovação','Validade','Revisão','Auditoria'].map((label,i)=><span className="sequenceItem" key={label}><i>{String(i+1).padStart(2,'0')}</i>{label}</span>)}
      </section>

      <section id="plataforma" className="lpSection lpIntro">
        <div className="lpIntroCopy"><Eyebrow n="02">A plataforma</Eyebrow><h2>Permissões organizadas.<br/><em>Responsabilidades visíveis.</em></h2></div>
        <div className="lpIntroAside"><p>A Limiara dá forma ao processo de acesso. Cada pedido tem uma pessoa responsável, uma justificativa, um perfil e um prazo que a equipe consegue revisar.</p><a href="/login" className="lpInlineLink">Acessar a plataforma <ArrowRight size={16}/></a></div>
      </section>

      <section id="fluxo" className="lpSection lpFlowSection">
        <div className="lpSectionHeader"><div><Eyebrow n="03">Do pedido ao registro</Eyebrow><h2>Um fluxo claro<br/>em cada etapa.</h2></div><p>Acompanhe como uma permissão é solicitada, aprovada, revisada e registrada.</p></div>
        <div className="lpFlowLayout">
          <div className="flowSteps" role="tablist" aria-label="Etapas da solicitação de acesso">
            {flow.map((item,i)=>{const Icon=item.icon;return <button role="tab" aria-selected={activeFlow===i} aria-controls="flow-preview" id={'flow-tab-'+i} className={activeFlow===i?'flowStep isActive':'flowStep'} onClick={()=>setActiveFlow(i)} key={item.label}>
              <span className="stepNumber">0{i+1}</span><span className="stepIcon"><Icon size={19}/></span><span className="stepCopy"><b>{item.label.split(' · ')[1]}</b><small>{item.title}</small></span><ArrowUpRight className="stepArrow" size={17}/>
            </button>})}
          </div>
          <div id="flow-preview" role="tabpanel" aria-labelledby={'flow-tab-'+activeFlow} className="flowStage"><div className="stageHeading"><span>TRILHA DE ACESSO <b>· 0{activeFlow+1}</b></span><span className="stageLock"><LockKeyhole size={14}/> Acesso controlado</span></div><DemoCard item={flow[activeFlow]} index={activeFlow}/><div className="stageCaption"><span className="stageStatus"><CircleCheck size={16}/>{flow[activeFlow].phase}</span><span>Uma trilha, do pedido à revisão</span></div></div>
        </div>
      </section>

      <section id="governanca" className="lpGovernance">
        <div className="govImage"><Image src="/media/escada.webp" alt="Escadaria iluminada por uma abertura circular no teto" width={1122} height={1402} sizes="(max-width: 800px) 90vw, 500px"/><div className="govImageLabel"><span>MENOR ACESSO</span><b>O necessário<br/>para a tarefa.</b></div><div className="govImageStamp"><Fingerprint size={18}/><span>PERFIS<br/>POR AÇÃO</span></div></div>
        <div className="govCopy"><Eyebrow n="04">Governança no detalhe</Eyebrow><h2>Permissão certa.<br/><em>Nem um passo além.</em></h2><p>O perfil determina quais ações estão disponíveis em cada sistema. A autorização é conferida também no servidor, a cada operação protegida.</p>
          <div className="permissionProfile"><div className="profileHeader"><span><Layers3 size={18}/> Perfil · Leitura</span><span className="profilePill">MENOR ACESSO</span></div>
            {[['Financeiro','Consultar'],['Contratos','Consultar'],['Projetos','Consultar']].map(([sys,perm])=><div className="permissionItem" key={sys}><span className="permissionDot"/><b>{sys}</b><span className="permissionChip"><Check size={13}/>{perm}</span><span className="permissionMuted">Editar <i/></span></div>)}
            <div className="profileFooter"><LockKeyhole size={14}/> Edição, aprovação e administração ficam fora deste perfil.</div>
          </div>
          <a className="lpInlineLink" href="/login?perfil=2">Ver a matriz no ambiente <ArrowRight size={16}/></a>
        </div>
      </section>

      <section className="lpCapabilities">
        <div className="lpCapabilitiesHeader"><div><Eyebrow n="05">O que a equipe consegue fazer</Eyebrow><h2>Controle que acompanha<br/><em>o trabalho real.</em></h2></div><p>Cadastros, decisões e revisões se conectam num painel feito para acompanhamento diário.</p></div>
        <div className="capabilityGrid">{capabilities.map((item,i)=>{const Icon=item.icon;return <article className={'capabilityCard cap-'+item.tone} key={item.title}>
          <div className="capImage"><Image src={'/media/'+item.sample} alt={item.alt} width={472} height={311} sizes="(max-width: 800px) 90vw, 300px"/><span className="capImageNo">0{i+1}</span></div>
          <div className="capText"><span className="capIcon"><Icon size={19}/></span><h3>{item.title}</h3><p>{item.copy}</p></div>
          <a href={i===3?'/login?perfil=4':'/login'} aria-label={'Explorar: '+item.title}><ArrowUpRight size={18}/></a>
        </article>})}</div>
      </section>

      <section className="lpAudit">
        <div className="auditText"><Eyebrow n="06">Rastreabilidade</Eyebrow><h2>Uma decisão deixa<br/><em>um rastro legível.</em></h2><p>Consulte autor, ação, item, sistema e horário. Filtre o histórico e exporte o que o seu perfil está autorizado a ver.</p><a href="/login?perfil=4" className="lpButton lpButtonLight">Abrir como auditor <ArrowRight size={16}/></a></div>
        <div className="auditPreview"><div className="auditTop"><span><History size={17}/> Histórico de acesso</span><span className="auditFilter">ÚLTIMOS EVENTOS <ChevronDown size={14}/></span></div>
          {[
            ['Acesso aprovado','Rafael Nunes','S-413 · Financeiro','Agora','u2.webp','green'],
            ['Solicitação recebida','Beatriz Lima','S-413 · Leitura','09:42','u3.webp','blue'],
            ['Revisão concluída','Marina Costa','A-69 · Portal de Pessoas','Ontem','u1.webp','gold']
          ].map(([action,person,detail,time,avatar,tone],i)=><div className="auditRow" key={action}><div className={'auditIcon '+tone}>{i===0?<CheckCheck size={17}/>:i===1?<ClipboardCheck size={17}/>:<FileClock size={17}/>}</div><Image src={'/media/'+avatar} alt="" width={180} height={180} sizes="34px"/><div className="auditEvent"><b>{action}</b><span>{person} <i>·</i> {detail}</span></div><time>{time}</time><ArrowUpRight size={15}/></div>)}
          <div className="auditBottom"><span><LockKeyhole size={14}/> Histórico por perfil</span><span>Exportar CSV <ArrowUpRight size={14}/></span></div>
        </div>
      </section>

      <section className="lpRoles">
        <div className="lpRolesHeading"><Eyebrow n="07">Quatro perfis. Uma visão completa.</Eyebrow><h2>Conheça cada papel<br/><em>e sua responsabilidade.</em></h2><p>Cada perspectiva reúne responsabilidades, permissões e ações próprias.</p></div>
        <div className="roleGrid">{[
          ['Marina Costa','Gestora','Decide solicitações atribuídas e revisa acessos sob sua responsabilidade.',1],
          ['Rafael Nunes','Administrador','Mantém usuários, equipes, sistemas e perfis de acesso.',2],
          ['Beatriz Lima','Colaboradora','Solicita acesso, acompanha pedidos e testa suas permissões.',3],
          ['Otávio Reis','Auditor','Consulta o histórico completo e exporta relatórios.',4]
        ].map(([name,role,copy,avatar],i)=><a className="roleCard" href={'/login?perfil='+avatar} key={name}>
          <span className="roleNo">0{i+1} / PERFIL</span><span className="rolePortrait"><Image src={'/media/u'+avatar+'.webp'} alt="" width={180} height={180} sizes="70px"/><i/></span><span className="roleName"><b>{name}</b><ArrowUpRight size={17}/></span><span className="roleTitle">{role}</span><p>{copy}</p>
        </a>)}</div>
      </section>

      <section id="duvidas" className="lpFaq"><div className="faqLead"><Eyebrow n="08">Dúvidas frequentes</Eyebrow><h2>Antes de<br/><em>entrar.</em></h2><p>Respostas rápidas sobre perfis, validade e relatórios.</p><a href="/login" className="lpInlineLink">Ir para o login <ArrowRight size={16}/></a></div><div className="faqList">{faq.map(([q,a],i)=><details key={q} open={i===0}><summary><span>{q}</span><ChevronDown size={18}/></summary><p>{a}</p></details>)}</div></section>

      <section className="lpClosing"><div className="closingOrb"><span/><i/><i/><i/></div><div className="closingContent"><span className="closingKicker">A PRÓXIMA DECISÃO COMEÇA AQUI</span><h2>Veja o fluxo<br/>em movimento.</h2><p>Escolha um perfil, acompanhe uma solicitação e veja cada decisão no histórico.</p><a className="lpButton lpButtonGold" href="/login">Entrar no sistema <ArrowRight size={17}/></a></div><div className="closingPhoto"><Image src="/media/s9.webp" alt="Maquete arquitetônica de escritório" width={472} height={311} sizes="(max-width: 800px) 90vw, 360px"/><span>ACESSO COM<br/>RESPONSABILIDADE</span></div></section>
    </main>

    <footer className="lpFooter"><div className="lpFooterInner"><div className="footerBrand"><Identity/><p>Governança de acessos<br/>com propósito e prazo.</p></div><nav className="footerNav" aria-label="Links do rodapé"><a href="#plataforma">Plataforma</a><a href="#fluxo">Como funciona</a><a href="#governanca">Governança</a><a href="#duvidas">Dúvidas</a><a href="/login">Entrar</a></nav><Credit as="div"/></div></footer>
  </div>
}
