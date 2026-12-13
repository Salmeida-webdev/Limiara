# Limiara — interface interna

## Direção visual

O painel combina uma navegação em creme e areia, superfícies em papel marfim e acentos dourados. Azul, verde e coral marcam estados distintos de informação; cada estado também mantém seu rótulo textual. O resultado deve parecer uma ferramenta de governança confiável, sem ornamentos que concorram com os dados.

## Tokens

| Papel | Cor |
| --- | --- |
| Tinta / texto forte | `#301B10` |
| Barra lateral | `#FFF8EA` → `#F2E6D1` |
| Texto secundário | `#655449` |
| Fundo da aplicação | `#F7F3EA` |
| Superfície | `#FFFEFA` |
| Dourado de ação | `#FFCD19` |
| Azul de informação | `#DCE6FF` |
| Verde de acesso ativo | `#D9EEE0` |
| Coral de alerta | `#FFE3D7` |
| Linha | `#E8DFD1` |

## Componentes e composição

- **Barra lateral:** superfície em creme e areia para a marca PNG transparente se integrar sem placa de fundo; texto café, títulos de seção em tom de madeira e item ativo dourado. No modo compacto, usa o monograma PNG transparente.
- **Navegação:** ícones PNG monocromáticos, 18–20 px, alinhados ao centro das áreas de 40–44 px; estados de hover e foco preservam contraste.
- **Cards de indicador:** quatro tonalidades semânticas suaves, com filete de cor, número em destaque e selo de ícone de 38–40 px. A imagem PNG ocupa aproximadamente dois terços do selo.
- **Cards de conteúdo:** superfície clara, linha fina, sombra curta, título marcado por detalhe dourado e hierarquia de dados constante. Evitar bordas pesadas e dimensões excessivas.
- **Ícones:** ativos PNG transparentes, monocromáticos, gerados a partir do pacote Lucide já instalado e aplicados como máscara CSS para herdar a cor de cada estado. A linguagem evita ilustrações com aparência de emoji.
- **Estados:** dourado para ação/pendência, azul para informação, verde para autorização válida e coral para risco/atraso. O texto continua nomeando cada estado.
- **Responsividade:** manter a barra lateral recolhível, transformar navegação em gaveta no celular e preservar leitura dos cards, filtros e tabelas em uma coluna quando necessário.
