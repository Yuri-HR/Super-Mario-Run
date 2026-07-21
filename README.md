# 🍄 Super Mario Run

> **Status:** Finalizado ✅ &nbsp;·&nbsp; **Linha do tempo:** iniciado em 2023, finalizado em 2026

Super Mario Run é um jogo *endless runner* inspirado no clássico dinossauro do Chrome (`chrome://dino`), só que com o Mario. Corra, pule os canos verdes e sobreviva o máximo possível. Feito 100% com **HTML, CSS e JavaScript puro**, sem bibliotecas nem frameworks.

![Super Mario Run Screenshot](Super%20Mario%20Run/assets/img/github/background.png)

## ✨ Funcionalidades

- 🎮 **Três dificuldades** (Fácil, Médio e Difícil) que mudam a velocidade real do jogo.
- 🏆 **Recorde salvo por jogador e por dificuldade** no `localStorage`. Cada combinação tem sua própria melhor pontuação.
- ⏸️ **Pausa automática ao sair da aba** e uma **contagem regressiva de 5 segundos** ao voltar, para você se preparar.
- ⚙️ **Botões dentro do jogo** para trocar o nome ou a dificuldade sem voltar à tela de login.
- 📱 **Suporte a toque**: dá para jogar e pular também no celular.
- 🔒 Se o nome for removido do `localStorage`, o jogo redireciona de volta à tela de login.

## 🚀 Como rodar

1. Clone o repositório:
   ```bash
   git clone https://github.com/Yuri-Hostins/Super-Mario-Run.git
   ```
2. Abra o arquivo `index.html` no seu navegador para acessar a tela de login.

> 💡 Alguns navegadores bloqueiam áudio até a primeira interação. O som começa a tocar assim que você inicia o jogo.

## 🕹️ Como jogar

1. Na tela de login, digite um nome com **mais de 3 caracteres** e escolha uma dificuldade. O botão **Play** só libera quando os dois estão preenchidos.
2. Pressione **Enter** (ou toque na tela) para começar.
3. Desvie dos canos verdes pulando. O jogo termina ao colidir, mostrando seu score.
4. No fim, pressione **Enter** ou toque para jogar de novo.

### Controles

| Ação | Tecla / Gesto |
|------|----------------|
| Iniciar / reiniciar / confirmar | `Enter` ou toque |
| Pular | `Espaço`, `↑` ou toque |
| Fechar o modal de configurações | `Esc` |

## 📁 Estrutura do projeto

```
Super Mario Run/
├── index.html              # tela de login (nome + dificuldade)
├── pages/
│   └── game.html           # tela do jogo
└── assets/
    ├── css/
    │   ├── reset.css        # base e variáveis de tema
    │   ├── login.css        # estilo da tela de login
    │   ├── difficulty.css   # botões de dificuldade
    │   └── game/            # estilos do jogo (board, HUD, mario, pulo, cano, chão...)
    ├── js/
    │   ├── login.js         # validação do login
    │   ├── difficulty.js    # seleção de dificuldade
    │   └── jogo.js          # lógica principal do jogo
    ├── img/                 # sprites (mario, cano, chão, nuvens...)
    └── audio/               # trilha e som de game over
```

## 🛠️ Tecnologias

- **HTML5**
- **CSS3** (animações, Flexbox, variáveis CSS)
- **JavaScript** (Vanilla, sem dependências)

Desenvolvido por **Yuri Hostins Raimundo**. Um dos meus primeiros projetos, começado em 2023 e finalizado em 2026. 🍄
