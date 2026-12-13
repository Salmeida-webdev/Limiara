import Link from 'next/link'
import Image from 'next/image'

export function Identity(){return <Link className="signature" href="/" aria-label="Limiara · Início"><Image src="/media/limiara.png" alt="Limiara" width={186} height={40} sizes="(max-width: 540px) 132px, 186px"/></Link>}
export function Credit({as:Tag='footer'}){return <Tag className="credit"><span>Desenvolvido por LMX Soluções Digitais/Segundo Almeida</span><span className="footerNote">Demonstração · dados fictícios · não use dados reais · sem SSO, integrações reais ou serviços pagos · não é provedor de identidade de produção.</span></Tag>}
