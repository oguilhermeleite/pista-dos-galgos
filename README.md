# Pista dos Galgos — Demo

Demo jogável de corrida de galgos virtuais, feita para análise jurídica do modelo.

**Créditos fictícios, sem valor e sem saque.** Não há integração com USDT, Pix ou qualquer pagamento real.

## O que tem
- **Corrida ao vivo em 3D** (Three.js): pista noturna com refletores, boxes que abrem, lebre mecânica, apresentação dos galgos, câmeras TV/aérea/pista e narração
- **Meu canil** e **ficha do galgo** com retrato 3D, condição, fadiga, afiação, estilo, distância e piso preferidos, histórico
- **Treino** por atributo com barra de progresso
- **Programa de corridas** por grade (A1 a A6), com tratador e instruções de prova (largada, esforço, posição)
- **Leilão** com lances ao vivo contra outros jogadores
- **Pacotes** com chances publicadas
- **Instalações** do canil com obras (vagas, pista de treino, clínica, cozinha)
- Aba **Fluxo do dinheiro** com as taxas da plataforma e o extrato da sessão

### Versão 3: polimento com referências de design
- **Início** estilo landing: hero tipográfico com corrida 2D animada (câmera acompanhando), próxima prova, faixa rolante com o programa, "Como funciona" e resumo do canil
- **Fundo mesh + grão** animado (inspirado em backgrounds.supply e no shader background do beUI)
- **Pilha de notificações** que dá para arrastar e dispensar, e **saldo com contador animado** (beUI Toast Stack e Number Animation)
- **Ilha dinâmica** com status ao vivo da corrida (beUI Dynamic Island)
- **Abertura de pacote** com cartas que viram, brilho por raridade e faíscas (beUI Morphing Modal)
- **Tab bar e bottom sheet** no celular, com ícones de linha (padrões do Mobbin)
- **Rodapé tipográfico** gigante (footer.design) e transições entre telas com entrada escalonada (60fps.design)

### Versão 5: linguagem visual própria
Referências de grandes estúdios aplicadas:
- **Riot Games (Valorant):** contraste alto, botão principal em vermelho-sinal, texto branco-osso, formas simples
- **Supercell (Clash Royale):** ação principal dominante, botões com profundidade e três estados
- **Cygames (Umamusume):** atributos com nota em letra, de G a S
- **EA Sports FC:** cartas dos galgos por material (bronze, prata, ouro, especial)

Paleta grafite de pista com as seis cores oficiais dos boxes, tipografia de placar de estádio (Big Shoulders Display + Barlow) e Início com o programa da noite em formato de quadro de provas.

O progresso fica salvo no navegador.

## Rodar
Abra `index.html` no navegador. Ou ative o GitHub Pages (Settings → Pages → branch `main`).
