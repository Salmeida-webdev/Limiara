import "./globals.css"
import "./entrada.css"
import "./landing.css"
export const metadata={title:'Limiara · Governança de acessos',description:'Gerencie permissões, acompanhe solicitações e revise acessos da equipe.',icons:{icon:'/media/icon.png'}}
export default function Root({children}:{children:React.ReactNode}){return <html lang="pt-BR"><body>{children}</body></html>}
