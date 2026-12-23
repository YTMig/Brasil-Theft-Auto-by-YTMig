# acréscimo.md — Expansões de Copacabana RP (WebGPU)

Este documento registra as expansões implementadas em `index.html`, mantendo estritamente as regras inegociáveis do projeto:
- **Arquivo único**: apenas `index.html` (HTML, CSS, WGSL e JavaScript embutidos).
- **Zero dependências externas**: nenhuma biblioteca, CDN ou fonte remota.
- **Zero arquivos de textura ou modelo**: toda a geometria, iluminação, reflexos e superfícies são 100% procedurais.
- **Zero alocação de memória por quadro**: buffers GPU, arrays tipados (`Float32Array`), pool de veículos (`MAX_POOL = 6`) e offsets de bind group (`MAX_SLOTS = 64`) são pré-alocados na inicialização e reutilizados em todo frame.

---

## 1. Mapa Gigante e Minimapa Dinâmico

### Expansão de Copacabana
- **Área jogável ampliada**: grade procedural estendida de `x: -192..448` e `z: -448..448` (mais de 3,5× o comprimento e 4× a área anterior), mantendo o calçadão português, ciclovia vermelha, quiosques, postes, areia e ondas na orla da Av. Atlântica.
- **Via Expressa**: corredor de 4 faixas em `x = 128`, com canteiro central, iluminação elevada e tráfego mais rápido.
- **Túneis procedurais dirigíveis**:
  - **Túnel Novo** (Via Expressa Norte, `z = 260..340`)
  - **Túnel Velho** (Via Expressa Sul, `z = -340..-260`)
  - **Túnel da Serra** (Av. secundária Norte, `z = 268..332`)
  - Com pórticos de concreto, sinalização, paredes laterais sólidas, calçadas internas e iluminação de sódio no teto. A câmera de perseguição se ajusta automaticamente dentro dos túneis.
- **Bordas ocultas**: anel de montanhas no estilo do Rio de Janeiro fechando os horizontes norte, leste e sul, combinado com névoa volumétrica/atmosférica reforçada sobre o mar distante (`seaFog`).

### Minimapa Dinâmico no HUD
- Posicionado no **canto inferior esquerdo** em formato radar circular (`168×168`).
- **Seta de direção centralizada**: representa o jogador apontando para frente.
- **Rotação em tempo real**: o mapa gira continuamente alinhado à direção da câmera/visão (`lastCamYaw`), com marcador cardinal `N` orbitando a borda.
- Exibe mar, praia, avenidas, Via Expressa, túneis, pontos de interesse (verde), missão ativa (amarelo), carros do trânsito/estacionados (cinza/ciano) e viatura policial (vermelho/azul piscante com anel de raio de visão).

---

## 2. Sair do Carro (`F`) e Spawn Rápido (`Garagem Expressa`)

### Modo a Pé
- Pressione **`F`** (ou **`B`** no controle; também funciona segurando **`Y`**) para sair do veículo atual.
- O carro abandonado é preservado no pool pré-alocado na posição exata em que foi estacionado.
- Câmera em **primeira pessoa** com leve *head-bob* ao caminhar (`WASD` / setas para andar e virar, `Shift` para correr, botão direito do mouse para girar a visão), com colisão contra prédios, paredes e veículos.

### Entrar em Carros
- Aproxime-se de qualquer carro (seu carro estacionado, veículos da Garagem Expressa, carros do trânsito ou até a Viatura Policial) e pressione **`F`**.
- Um indicador no HUD mostra o nome do veículo mais próximo quando estiver ao alcance.

### Celular (`P`) — Aba Garagem Expressa
- Adicionada a aba **`Garagem Expressa`** no aplicativo do celular (`P`).
- Quando estiver a pé, permite spawnar imediatamente **Uno Mille EP 1996**, **Fiat Fastback**, **Fiat Fastback Abarth** ou **Viatura Policial** à frente do jogador reutilizando slots do pool pré-alocado (zero vazamento de memória).

---

## 3. Novos Modelos de Carros, Interiores e Colisões Reais

### Frota Expandida (100% procedural)
- **Fiat Uno Mille EP 1996**: mantido com a clássica escada no teto, rack, faróis quadrados e interior completo.
- **Fiat Fastback**: SUV cupê moderno com teto inclinado aerodinâmico, molduras pretas, faróis afilados em LED, lanternas traseiras interligadas e **rodas de liga leve originais** de 5 raios duplos.
- **Fiat Fastback Abarth**: versão esportiva com grade escurecida, para-choque agressivo, **detalhes em vermelho renderizados diretamente via shader WGSL (`m = 13`)**, saias laterais esportivas, dupla saída de escapamento cromada, aerofólio sutil e teto escurecido.
- **Viatura Policial**: SUV equipado com giroflex, quebra-mato, faixa lateral e interior completo.

### Interiores Detalhados
Todos os veículos dirigíveis possuem geometria interna renderizada:
- Painel com quadro de instrumentos / multimídia
- Console central e alavanca de câmbio
- Bancos dianteiros com apoios de cabeça e banco traseiro
- Colunas A, B e C e forros de porta
- Espelho retrovisor interno refletivo
- **Volante em malha separada** com rotação física animada

### Colisão Veicular Física
- Colisão circular/elíptica completa (`collideCars`) entre:
  - Carro do jogador × carros do trânsito / estacionados / spawnados
  - Carro do jogador × viatura policial
  - Carros do pool entre si (separação contínua)
- Respostas físicas reais: resolução de penetração (carros nunca atravessam uns aos outros), perda de velocidade, empurrão proporcional ao impacto e áudio sintetizado de batida (`crashSound`).

---

## 4. Câmera Interna (Cockpit)

- Adicionada à rotação de câmeras pelas teclas **`C`** e **`Q`** (ou botão **`Y`** no controle).
- Posicionada na altura dos olhos no banco do motorista de cada modelo (`Uno`, `Fastback`, `Abarth` e `Viatura`).
- **Volante animado**: gira fisicamente acompanhando o esterçamento (`A`/`D` ou analógico esquerdo) via matriz composta `steerMatrix` sem alocação por quadro.
- **Para-brisa realista**: o vidro transparente (`m = 7`) permanece renderizado na visão interna de todos os veículos, exibindo iluminação externa de fim de tarde, reflexos Fresnel do céu e brilho solar.

---

## 5. Balanceamento do Sistema de Polícia

- Removida a sensibilidade excessiva que disparava estrelas em qualquer batida no mapa.
- **Condição de visão (`POLICE_VISION = 75 m`)**: o nível de procurado só sobe se uma viatura policial estiver dentro do raio de visão (visível no minimapa).
- Infrações que geram procurado **apenas se avistadas pela viatura**:
  - Excesso absurdo de velocidade (`> 119 km/h`)
  - Colisão violenta contra outro veículo (`relV > 8,5 m/s`)
  - Batida forte contra estrutura (`> 11 m/s`)
- Pequenas batidas, manobras e condução normal fora do alcance da viatura permitem um roleplay fluido sem acionamento indevido.

---

## 6. Refinamento de Controles, Personagem 3D, Interior e Partículas

### Mapeamento de Controles Corrigido (sem conflitos)
| Tecla | Ação |
| --- | --- |
| **`Z`** | Seta Esquerda |
| **`C`** | **Apenas** Seta Direita (desvinculada da câmera) |
| **`X`** | Pisca-alerta |
| **`V`** | Trocar câmera (Perseguição, Capô, Primeira Pessoa/Cockpit, Fixa) |
| **`B`** | Segurar para olhar para trás |
| **`F`** | Sair / entrar em veículos e interação geral |

### Spawn Inicial Obrigatório
- Ao iniciar o jogo após o menu, o jogador sempre começa dirigindo o **Fiat Uno Mille EP 1996 azul-claro com a escada de alumínio no teto** (`SV.car = 0`, `SV.col = 0`).

### Personagem 3D Articulado em 3ª Pessoa
- Ao pressionar **`F`** para sair do carro, um personagem *low-poly/blocky* procedural articulado é renderizado com **tronco/cabeça (`Mesh 23`)**, **braços (`Mesh 24`)** e **pernas (`Mesh 25`)** em slots pré-alocados (`46..50`).
- **Câmera em 3ª pessoa** orbitando o personagem (controlada pelo mouse com botão direito).
- Animações procedurais: **caminhada** (braços e pernas alternando) e **idle** (respiração suave no tronco).
- Cápsula de colisão impede atravessar prédios, muros, postes ou outros carros.

### Interior, Painel e Vidros
- **Câmera Cockpit** ajustada na altura dos olhos para mostrar simultaneamente a rua, o volante animado e o painel.
- **Painel procedural com glow LED** (`m = 11`): marcadores brilham mais intensamente durante aceleração e dentro dos túneis.
- **Vidros com sujeira e reflexo procedural** (`m = 7`): efeito sutil de poeira e reflexo Fresnel visto de dentro para fora.

### Suspensão e Pool de Fumaça de Pneu (Zero GC)
- **Suspensão limitada** (`cPit`/`cRol`): o carro mergulha em freadas bruscas e inclina em curvas sem capotar facilmente, enquanto as rodas acompanham o relevo via `hgt(x, z)`.
- **Pool fixo pré-alocado (`MAX_SMOKE = 24`, slots `52..75`)**: partículas de fumaça de pneu (`Mesh 26`, `m = 14`) são reativadas e reutilizadas na derrapagem/freio de mão sem nenhuma alocação por quadro.

