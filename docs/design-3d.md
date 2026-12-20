# Sartor Digital em movimento

Abertura para quem precisa contratar desenvolvimento e quer ver o que o estúdio já entregou. A Instrument apresenta trabalho logo na entrada, a Locomotive reduz a navegação e a Work & Co abre com uma afirmação direta. Na Sartor, cada escolha leva a um produto que pode ser explorado. Os textos de serviços e os projetos vêm das três páginas atuais.

    Marca      Projetos    Serviços   Care   Estúdio      Idioma   Tema   Conversar
    Título e autoria                   S em lâminas, moldado pelo cursor
    Projetos e planos                  Controle de movimento
    Seleção de quatro produtos com capturas e nomes
    Projeto ampliado com índice completo e navegação
    Serviços, planos mensais, estúdio, processo, perguntas e contato

A alternativa de empilhar miniaturas em perspectiva repetiria a abertura do site atual. A dobra do S da marca permite outra direção. O desenho tem seção elíptica, lâminas de metal verde com acabamento polido, largura variável e bordas que revelam a curva no giro. Texto e ações ficam alinhados à esquerda, a peça tem seu próprio espaço à direita. No celular a forma fica abaixo da chamada. Tipografia DM Sans com espaçamento fechado no título e corpo em 17 px. Tinta #091811, porcelana #f4f7ee, jade #0a613f, lima #bcf781, eucalipto #c6d5ca e musgo #39584a.

## Movimento

| Elemento | Papel | Início | Duração | Mudança | Relação |
| --- | --- | --- | --- | --- | --- |
| assets/evolve/sculpture.js · Malha do S | Principal | primeiro quadro | contínua enquanto visível | luz e torção leve | acompanha o ponteiro e gira com a rolagem |
| assets/evolve/site.css · Texto do hero | Apoio | abertura | 550 ms | sobe 14 px | junto da primeira luz na marca |
| assets/evolve/portfolio.js · Projeto em detalhe | Principal | troca | 260 ms | desloca 15 px na direção escolhida e aparece | texto e imagem se movem juntos |
| assets/evolve/site.css · Botão | Apoio | pressão | 140 ms | comprime 3% | resposta imediata |
| assets/evolve/site.css · Navegação, perguntas, preços | Estáticos | — | — | sem deslocamento | leitura e comparação estáveis |

Conferir a dobra central no início, no meio e no fim do giro. Verificar se uma troca rápida mantém imagem e texto juntos. O controle de movimento e a preferência do sistema devem manter o S visível, sem movimento. Sem WebGL, mostrar a marca em SVG.

## Publicação

As páginas HTML são estáticas, com textos e links de destino em cada idioma. A página inicial lê as 18 entradas de `#explorer-data` para os filtros, miniaturas e navegação. Cada item continua acessível como link no índice se o navegador não carregar o JavaScript. O caso Vimezzo usa `scripts/build-vimezzo.py` e a estrutura de navegação da página de serviços correspondente. Os campos de pagamento pertencem exclusivamente ao Care.

A preferência de tema e a pausa de movimento são locais. Na troca de idioma, apenas a rota, a seção e o plano compatível são levados para a outra página. Não transferir identificadores pessoais nem consentimento de pagamento.

Referências de composição e navegação consultadas em 15 de dezembro de 2026

- [Instrument](https://www.instrument.com/) dá acesso aos trabalhos logo na apresentação.
- [Locomotive](https://locomotive.ca/en) concentra a navegação em poucas opções e facilita a conversa.
- [Work & Co](https://work.co/) abre com uma mensagem curta sobre a atividade do estúdio.
- [Web Animation Design](https://github.com/vercel-labs/open-agents/tree/71cac9f3874b3fcd0082a3f3db7ce63db87feafd/.agents/skills/web-animation-design) orientou as transições e a resposta à interrupção.

## Transição entre a marca e os projetos

| Elemento | Papel | Início | Duração | Mudança | Relação |
| --- | --- | --- | --- | --- | --- |
| S em assets/evolve/sculpture.js | Principal | 0% | 12% da rolagem | enquadra a curva superior e atravessa a abertura | usa o mesmo progresso suavizado da câmera |
| Texto, miniaturas e pausa em assets/immersive.js | Apoio | 0% | 4% | somem juntos | liberam espaço para o S |
| Câmera do portfólio em assets/immersive.js | Principal | 5% | até a saída | entra no túnel original | ganha nitidez enquanto as fitas passam pelas bordas |
| Legendas dos três destaques | Apoio | aproximação de cada tela | conforme a rolagem | acompanham a parada | saem antes do próximo projeto |
| Atalho e pausa | Estáticos | dentro do túnel | até a saída | mantêm a mesma posição | independem do movimento do mouse |

A navegação fica fixa para manter os atalhos acessíveis. O índice e os filtros continuam disponíveis sem WebGL. Com movimento reduzido, a abertura permanece estática.

Revisar entre 5% e 12% da rolagem, inclusive ao inverter o sentido. A curva deve revelar as telas sem um quadro vazio nem um corte no contorno da marca. Conferir as três paradas e a passagem para o índice.
