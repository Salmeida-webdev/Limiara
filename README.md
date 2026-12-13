# Limiara

Aplicação demonstrativa de governança de acessos, publicada na Netlify e conectada a um Worker e banco D1 na Cloudflare.

## Escopo da demonstração

Todo o conteúdo usa pessoas, e-mails e registros fictícios. A seleção de perfis facilita a demonstração e não comprova identidade. O projeto não implementa SSO nem autenticação adequada para proteger sistemas de produção. Não inserir dados pessoais, credenciais ou informações confidenciais.

## Fluxos demonstráveis

1. Entre como Beatriz Lima e solicite acesso; use Marina Costa para decidir o pedido. Também existe o pedido inicial S-401.
2. Consulte acessos, faça uma alteração, revise ou revogue uma concessão e confira os eventos registrados.
3. Cadastre usuários, equipes, sistemas e perfis usando Rafael Nunes. Novos usuários não recebem permissões automaticamente.
4. Consulte Auditoria e exporte CSV como Otávio Reis. Os dados apresentados são compartilhados pela demonstração.

O sistema aplica autorização por perfil às operações da demonstração, valida a revisão antes de gravar mudanças concorrentes e limita sessões a oito horas. Eventos usam horário de Brasília. Os prazos de revisão são de 15 dias para aprovação/administração e 30 dias para os demais perfis.

## Arquitetura

- **Interface:** Next.js App Router, React e CSS responsivo.
- **Hospedagem:** Netlify, com a integração automática de Next.js.
- **API privada:** rota `POST /api/limiara` executada no servidor Node da Netlify.
- **Persistência:** Cloudflare Worker `limiara-api`, vinculado ao D1 `limiara-demo` pelo binding `DB`.
- **Segredos:** `LIMIARA_API_URL` e `LIMIARA_KEY` no ambiente de produção da Netlify; `KEY` como secret do Worker. Nenhum segredo é enviado ao navegador ou versionado.

O Worker legado `limiara-db` e sua chave podem continuar sendo usados pelo ambiente anterior. A implantação deste projeto usa um Worker próprio e uma nova chave, sem substituir os recursos existentes.

## Desenvolvimento

Requer Node.js 24 e npm. `npm run dev` inicia a interface com uma base de demonstração isolada em memória. `npm test` executa os testes das regras de acesso. `npm run lint` verifica o código e `npm run build` cria o build de produção.

Para implantar o Worker, confirme o binding D1 definido em `wrangler.jsonc`, configure o segredo com `npx wrangler secret put KEY` e execute `npm run worker:deploy`. Não use uma chave de demonstração em produção.

Fontes Bodoni Moda e Work Sans e respectivas informações de licença estão em `public/fonts`. Imagens de pessoas e ambientes são fictícias.

Desenvolvido por LMX Soluções Digitais/Segundo Almeida.
