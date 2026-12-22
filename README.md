# Painel de Voos (FIDS) — Aeroporto de São Bernardo do Campo

Painel informativo de voos interativo e responsivo desenvolvido em **HTML5, CSS3 e JavaScript**, inspirado na identidade visual dos painéis aeroportuários da **Aena** (Chegadas / Arrivals e Partidas / Departures).

## Funcionalidades
- **Alternância automática:** Troca periódica entre as telas de **Chegadas (Arrivals)** e **Partidas (Departures)** com barra de progresso superior.
- **Gestão completa de voos:** Adição, edição e exclusão de voos diretamente pela interface, com salvamento automático no navegador (`localStorage`).
- **Status personalizados:** Indicadores visuais para *No horário*, *Embarque Próximo*, *Embarque Imediato*, *Última Chamada*, *Embarque Encerrado*, *Pousou / Desembarque*, *Atrasado* e *Cancelado*.
- **Modo TV (Tela Cheia):** Oculta os controles de edição para exibição limpa em monitores e painéis.
- **Rodapé informativo bilíngue:** Faixa rolante contínua com avisos operacionais em português e inglês.
- **Design responsivo:** Adaptado para smartphones, tablets, notebooks e telas Full HD / 4K.

## Estrutura do Projeto
- `index.html` — Estrutura do painel e modal de cadastro/edição.
- `style.css` — Estilização no padrão Aena e regras de responsividade.
- `script.js` — Lógica do relógio, alternância de telas, persistência local e carregamento de logotipos.
- `azul.jpg`, `latam.jpg`, `avianca.jpg`, `gol.jpg` — Logotipos das companhias aéreas.
