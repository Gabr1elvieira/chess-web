# Xadrez Web

Jogo de xadrez completo feito em HTML, CSS e JavaScript puros, sem necessidade de build ou backend.

## Funcionalidades

- **2 Jogadores Locais:** jogue no mesmo dispositivo com destaque de lances legais, último lance e alerta de xeque.
- **Contra Bot (IA):** motor próprio com **Minimax + poda Alfa-Beta + tabelas posicionais** em 3 níveis (Fácil, Médio e Difícil).
- **Online (Código de 4 números):** crie uma sala com código curto de 4 dígitos aleatórios e compartilhe com um amigo para jogar em tempo real via WebRTC (PeerJS) ou entre abas locais (`BroadcastChannel`).
- **Regras oficiais completas:** roque curto e longo, *en passant*, promoção de peão, xeque, xeque-mate, afogamento, regra dos 50 lances, repetição tripla e material insuficiente.
- **Extras:** relógio configurável (Sem limite, 3, 5 e 10 min), histórico de lances em notação algébrica, peças capturadas com saldo material, sons sintetizados via Web Audio API e 3 temas visuais (Esmeralda, Madeira e Azul).

## Como executar localmente

Abra o arquivo `index.html` diretamente no navegador ou sirva a pasta com qualquer servidor HTTP estático.

## Deploy no Google Cloud Run

Este projeto já inclui um `Dockerfile` (Nginx) configurado para a porta `8080`, pronto para deploy direto no Google Cloud Run:

```bash
gcloud run deploy chess-web --source . --region us-central1 --allow-unauthenticated
```
