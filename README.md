# Kings Manager

Jogo de gestão de futebol 7 inspirado no formato da Kings League, misturando a profundidade de painéis do Football Manager com a rapidez do Brasfoot.

> Fase atual: **simulação das partidas da fase regular**. Todos os clubes, jogadores e resultados são fictícios. Mercado, finanças e playoffs vêm nas próximas etapas.

## Como rodar

```bash
npm install
npm run dev
```

Abra o endereço que o Vite mostrar (normalmente http://localhost:5173).

## O que já existe

- **Menu principal** e **escolha de clube** (12 clubes fictícios, nome do técnico).
- **Início**: próxima partida, situação na liga, caixa de entrada, artilheiros e diretoria.
- **Elenco**: tabela densa e ordenável (10 jogadores de draft + 2 curingas) e perfil com atributos.
- **Escalação**: campo de futebol 7 (goleiro + 6), cinco formações, trocas clicando nos jogadores, instruções de jogo e carta secreta.
- **Classificação**: pontuação sem empates (vitória 3, vitória nos pênaltis 2, derrota nos pênaltis 1) e artilharia.
- **Calendário**: jogos do seu clube ou rodada a rodada.

- **Dia de jogo**: o botão **Jogar Xª rodada** simula a rodada inteira e abre sua partida ao vivo, minuto a minuto (velocidade normal, rápida ou pular para o fim), com lances, estatísticas, escalações, outros jogos da rodada em tempo real, disputa de pênaltis e craque do jogo.
- **Avanço de rodada**: classificação, artilharia (com assistências), calendário, data e caixa de entrada se atualizam após cada rodada. Clique em um jogo já simulado no calendário para rever o resumo.

O progresso (clube, técnico, tática e resultados) fica salvo no navegador.

## Como a partida é simulada

- Dois tempos de 20 minutos, 7 contra 7. A força de cada time vem dos atributos dos titulares, ajustados pela posição em campo e pela condição física.
- Mentalidade, pressão e ritmo mudam posse de bola, número de chances e o quanto o time se expõe.
- **Cartas secretas**: pênalti extra, gol em dobro (2 minutos), expulsão temporária de um rival (2 minutos), roubo de carta (anula a do adversário) e shootout. A IA também escolhe as suas.
- Empate no tempo normal vai para os **pênaltis** (5 cobranças e depois alternadas). Pontuação: vitória 3, vitória nos pênaltis 2, derrota nos pênaltis 1, derrota 0.

O motor fica em `src/engine/` (`match.js` simula um jogo, `season.js` junta resultados e avança rodadas).

## Estrutura

```
src/
  data/        dados fictícios (clubes, jogadores, temporada, táticas)
  engine/      simulação das partidas e avanço de rodadas
  components/  peças de interface reutilizáveis
  screens/     telas do jogo
  App.jsx      navegação e estado do jogo
  styles.css   tema visual
```
