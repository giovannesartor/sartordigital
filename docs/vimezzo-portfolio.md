# Vimezzo Studio no portfólio

Verificação editorial e visual: 30 de novembro de 2026.

## Conteúdo e evidências

- Produto próprio da Sartor Digital, em desenvolvimento, inicialmente para macOS Apple Silicon.
- Capturas reais da biblioteca e da revisão editorial, e filmes localizados do aplicativo de QA, provenientes dos materiais oficiais do Vimezzo. As legendas deixam claro que são testes internos.
- Estado técnico conferido no PROJECT_STATUS.md e nas evidências de transcrição, reenquadramento e legendas do projeto Vimezzo. As capacidades de laboratório são diferenciadas de disponibilidade pública.
- Site e documentação públicos verificados por HTTPS. `/download` não existia; os links usam as rotas localizadas oficiais `/pt-br/download`, `/en-us/download` e `/es-es/descargar`.
- Não há link administrativo, oferta estruturada de compra ou promessa de recursos futuros concluídos. Preços, avaliação e serviços opcionais são identificados como previstos. Nenhuma venda é iniciada pelo portfólio.

## Integração

- Entrada em primeiro lugar nas homes PT, EN e ES; filtro Audiovisual/Video. Os 17 projetos anteriores são preservados integralmente nos dados.
- Páginas estáticas `/portfolio/vimezzo-studio/`, `/en/portfolio/vimezzo-studio/` e `/es/portfolio/vimezzo-studio/`.
- Navegação e controles de tema/movimento reutilizados do site. Estilos do projeto isolados em `assets/vimezzo/case.css`.
- Canonical, hreflang, sitemap, dados estruturados e Open Graph 1200 × 630 em cada idioma, sem avaliações ou números comerciais inventados.
- Vídeos sem autoplay e com preload none. Animações respeitam reduced motion e o controle Pausar movimento.

## Validação local

- Comparação dos 17 projetos anteriores com HEAD: conteúdo preservado nas três línguas.
- 18 opções, índices consecutivos, contadores e novo filtro verificados.
- Links locais, imagens, metadados, JSON-LD e ausência de URLs administrativas verificados.
- JavaScript validado com `node --check` e diff com `git diff --check`.
- Inspeção no Chrome em desktop e viewport 390 × 844, PT/EN/ES, claro/escuro: sem overflow horizontal; títulos, imagens e navegação corretos.
- Menu mobile, pausa da onda animada, filtro do Vimezzo, CTA para a página e modal de AgentCore exercitados.
- Vídeo PT reproduzido no Chrome: readyState 4, 18 s, 1920 px, sem erro de mídia. Console sem erros na página do projeto.

## Atualizações futuras

Edite `docs/vimezzo-content.json` e execute `python3 scripts/build-vimezzo.py` (Python 3 + BeautifulSoup). Para as imagens sociais, use `node scripts/build-vimezzo-og.cjs` com Sharp disponível. Revise status, evidências e traduções antes de publicar. Os geradores não alteram os outros projetos.
