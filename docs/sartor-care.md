# Sartor Care

A página usa o grafite #101613, verde #b9f77a, marfim #f0f0e8, floresta #316a36 e sálvia #e4e9dc do site. Manrope para leitura, JetBrains Mono nos tempos de resposta. O título fica à esquerda e a demonstração do portal à direita. No celular o gráfico vem logo depois dos botões.

    [ proposta + ação   |  curva de latência e eventos ]
    [ comparação alinhada por serviço e capacidade     ]
    [ adicionais        |  estimativa e diagnóstico     ]

Quatro cartões repetiriam o mesmo conteúdo. Uma base comum com quatro linhas de escolha permite comparar custo e atendimento. O gráfico usa dados fictícios identificados e a curva lembra as linhas do S.

## Movimento em assets/care.css

| Elemento | Papel | Início | Duração | Movimento | Relação |
| --- | --- | --- | --- | --- | --- |
| .care-trace | Principal | 0 ms | 1400 ms | desenho da curva | entrada |
| .care-marker | Apoio | 1250 ms | 200 ms | opacidade | acompanha a ponta |
| .care-signal | Apoio | 1450 ms | 3200 ms | pulso | após o desenho |
| .care-choice | Principal da seleção | clique | 160 ms | cor | junto com o novo total |

Título e botões ficam imóveis para leitura imediata. Preços e campos ficam fixos para comparar valores. Conferir o encontro do ponto com a curva aos 1,3 s e alternar opções rapidamente. Pausar ou reduzir o movimento deve exibir o gráfico completo.

## Operação comercial

As rotas /care, /en/care e /es/care usam a API em api.vexium.pro/care. O preço é validado no servidor. Mantenha os valores das três páginas sincronizados com o catálogo da API e os atalhos no painel do Vexium.

- Diagnósticos entram em Negociações. Confira os dados antes de converter o contato e revise a proposta.
- Os três planos fixos aceitam um mês antecipado de projetos da Sartor. Antes de contratar para um projeto externo, avalie os acessos, a implantação e a compatibilidade técnica.
- Confirme um pagamento pelo financeiro do Asaas e do Vexium. O webhook é autenticado por token e o servidor consulta o provedor antes de lançar o recebimento.
- Confira a titularidade e eventuais cadastros duplicados antes de compartilhar dados ou gerar o link privado em Clientes. No pagamento avulso não há renovação. Na assinatura mensal, o checkout do Asaas recebe o cartão de crédito e cria a recorrência após a conclusão. A confirmação do pagamento gera a mensalidade no Vexium. Não duplique a assinatura. Para cancelar, use Mensalidades → Encerrar no Asaas.
- Em Manutenção, revise a franquia por mês. Registre as horas em Horas, sem acumular. Combine o excedente por proposta antes de executar. Em Relatórios, revise o resumo e escolha publicar no portal. O assistente de IA é opcional.
- Em Sites e serviços, vincule o domínio ao cliente, confirme o TXT indicado, execute a primeira verificação e habilite o compartilhamento. O Vexium consulta o HTTPS a cada 15 minutos. O histórico exibe até 96 medições. Configure o backup diário na infraestrutura do cliente, teste a restauração e registre a data do último backup confirmado. Só publique dados confirmados.
- A implantação por cliente inclui mapear os dados, definir retenção, destino criptografado e responsáveis pelos alertas, revisar dependências e testar atualizações antes de produção. Não inclua senhas ou chaves nas descrições compartilhadas.
