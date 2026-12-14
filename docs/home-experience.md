# Home da Sartor Digital

A primeira dobra conserva o fundo de código, o gesto do mouse e o túnel de projetos. Os novos blocos usam grafite #101613, verde #b9f77a, marfim #f0f0e8, sálvia #e4e9dc e verde floresta #316a36. Manrope conduz a leitura e JetBrains Mono identifica as amostras do portal.

    [ hero centralizado e portfólio interativo ]
    [ Sartor Care e planos | portal de exemplo ]
    [ serviços por demanda e links técnicos    ]
    [ produtos da Sartor | interface escolhida ]
    [ equipe, processo, perguntas e contato    ]

O portfólio já tem um carrossel. Para evitar repetir esse gesto, a seção de produtos usa um índice expansível que troca a tela à direita. A demonstração do portal mostra o efeito de uma entrega sobre as horas do plano.

## Sequência em assets/home.js e assets/home.css

| Elemento | Papel | Início | Duração | Movimento | Relação |
| --- | --- | --- | --- | --- | --- |
| Traço de disponibilidade | Principal | portal visível | 1000 ms | desenho contínuo | leitura do histórico |
| Indicador final | Apoio | 850 ms | 150 ms | aparece | chega com o traço |
| Saldo de horas | Principal | escolha do chamado | 220 ms | largura | junto com a atualização do texto |
| Imagem do produto | Principal | seleção | 220 ms | opacidade e 8 px | troca única, sem fila |

Os preços e nomes ficam imóveis para comparação. Os textos dos chamados mudam de imediato. O CTA permanece acessível durante a animação. Pausa e movimento reduzido mantêm os dados visíveis. Conferir o traço entre 850 e 1000 ms e a troca rápida de imagens com teclado e toque.
