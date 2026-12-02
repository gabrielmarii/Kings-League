# Kings Manager

Jogo de gestão de futebol 7 inspirado no formato da Kings League, misturando a profundidade de painéis do Football Manager com a rapidez do Brasfoot.

> Fase atual: **protótipo de interface**. Todos os clubes, jogadores e resultados são fictícios. A simulação de partidas vem na próxima etapa.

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

O progresso (clube, técnico e tática) fica salvo no navegador.

## Estrutura

```
src/
  data/        dados fictícios (clubes, jogadores, temporada, táticas)
  components/  peças de interface reutilizáveis
  screens/     telas do jogo
  App.jsx      navegação e estado do jogo
  styles.css   tema visual
```
