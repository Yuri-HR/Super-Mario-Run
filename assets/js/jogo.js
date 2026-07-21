/*================ Proteção: sem nome -> volta ao login ===================*/

const playerName = (localStorage.getItem('player') || '').trim();
if (!playerName) {
    // usuário apagou o nome do localStorage (ou entrou direto): registra de novo
    location.replace('../index.html');
}

/*================ Elementos ===================*/

const spanPlayer   = document.querySelector('.player');
const timer        = document.querySelector('.timer');
const record       = document.querySelector('.record');
const mario        = document.querySelector('.mario');
const pipe         = document.querySelector('.pipe');
const floor        = document.querySelector('.floor');
const clouds       = document.querySelector('.clouds');
const board        = document.querySelector('.game-board');
const badge        = document.querySelector('.difficulty-badge');
const overlay      = document.getElementById('overlay');
const overlayTitle    = document.getElementById('overlay-title');
const overlayHint     = document.getElementById('overlay-hint');
const overlayControls = document.querySelector('.overlay__controls');

// modal de configurações
const modal          = document.getElementById('modal');
const btnName        = document.getElementById('btn-name');
const btnDifficulty  = document.getElementById('btn-difficulty');
const panelName      = document.getElementById('panel-name');
const panelDiff      = document.getElementById('panel-difficulty');
const nameInput      = document.getElementById('name-input');
const nameError      = document.getElementById('name-error');
const nameSave       = document.getElementById('name-save');

const audioStart    = new Audio('../assets/audio/theme.mp3');
const audioGameOver = new Audio('../assets/audio/gameover.mp3');
audioStart.loop = true;

/*================ Configuração de dificuldade ===================*/
/* Quanto menor a duração, mais rápido o cano cruza a tela = mais difícil. */

const DIFFICULTIES = {
    facil:   { label: 'Fácil',   pipe: 2.6, floor: 3.0 },
    medio:   { label: 'Médio',   pipe: 1.9, floor: 2.2 },
    dificil: { label: 'Difícil', pipe: 1.3, floor: 1.5 },
};

const difficultyKey = localStorage.getItem('difficulty') || 'facil';
const config = DIFFICULTIES[difficultyKey] || DIFFICULTIES.facil;

/*================ Recorde (por jogador) ===================*/

// recorde separado por jogador E por dificuldade (fácil/médio/difícil têm recordes próprios)
const recordKey = `highscore:${playerName}:${difficultyKey}`;
let highScore = +(localStorage.getItem(recordKey) || 0);

/*================ Estado ===================*/

let state = 'idle';   // idle | playing | paused | counting | over
let scoreLoop = null;
let collisionLoop = null;
let countdownLoop = null;

const animatedEls = [pipe, floor, clouds, mario];
const setAnimationPlay = (playState) => {
    animatedEls.forEach((el) => { el.style.animationPlayState = playState; });
};

/*================ Boot ===================*/

window.onload = () => {
    spanPlayer.innerHTML = playerName;
    record.innerHTML = highScore;
    badge.textContent = config.label;
    badge.classList.add(`badge--${difficultyKey}`);

    // aplica a velocidade da dificuldade escolhida
    pipe.style.animationDuration = `${config.pipe}s`;
    floor.style.animationDuration = `${config.floor}s`;
};

/*================ Início do jogo ===================*/

const start = () => {
    if (state !== 'idle') return;
    state = 'playing';

    overlay.classList.add('overlay--hidden');
    overlay.classList.remove('overlay--gameover');

    pipe.classList.add('pipe-animation');
    floor.classList.add('floor-animation');

    mario.src = '../assets/img/mario.gif';
    mario.classList.add('mario--running');

    audioStart.currentTime = 0;
    audioStart.play().catch(() => {});   // navegadores podem bloquear autoplay

    timer.innerHTML = '00';
    runScoreLoop();
    runCollisionLoop();
};

/*================ Pulo ===================*/

const jump = () => {
    if (state !== 'playing') return;
    if (mario.classList.contains('jump')) return;   // evita pulo duplo no ar

    mario.classList.add('jump');
    setTimeout(() => mario.classList.remove('jump'), 700);
};

/*================ Loops (pontuação e colisão) ===================*/

const runScoreLoop = () => {
    scoreLoop = setInterval(() => {
        timer.innerHTML = +timer.innerHTML + 1;
    }, 1000);
};

const runCollisionLoop = () => {
    collisionLoop = setInterval(() => {
        const marioRect = mario.getBoundingClientRect();
        const pipeRect  = pipe.getBoundingClientRect();

        const pad = 12; // hitbox mais perdoável que os pixels visíveis
        const hit =
            marioRect.right  > pipeRect.left  + pad &&
            marioRect.left   < pipeRect.right - pad &&
            marioRect.bottom > pipeRect.top   + pad;

        if (hit) gameOver();
    }, 15);
};

const stopLoops = () => {
    clearInterval(scoreLoop);
    clearInterval(collisionLoop);
};

/*================ Pausa ao sair da guia ===================*/

const pause = () => {
    if (state !== 'playing' && state !== 'counting') return;
    state = 'paused';

    clearInterval(countdownLoop);
    stopLoops();
    setAnimationPlay('paused');
    audioStart.pause();

    overlayTitle.innerHTML = 'Pausado';
    overlayHint.innerHTML = 'Você saiu do jogo';
    overlayControls.innerHTML = 'Pressione <strong>Enter</strong> ou toque para continuar';
    overlay.classList.remove('overlay--hidden');
};

// quando o usuário confirma que voltou, faz a contagem de 5s antes de retomar
const startCountdown = () => {
    if (state !== 'paused') return;
    state = 'counting';

    overlay.classList.remove('overlay--hidden');
    overlayHint.innerHTML = 'Prepare-se!';
    overlayControls.innerHTML = '';

    let count = 5;
    const render = () => {
        overlayTitle.innerHTML = count;
        overlayTitle.classList.remove('overlay__count');
        void overlayTitle.offsetWidth;            // reinicia a animação de "pop"
        overlayTitle.classList.add('overlay__count');
    };
    render();

    countdownLoop = setInterval(() => {
        count -= 1;
        if (count <= 0) {
            clearInterval(countdownLoop);
            resume();
            return;
        }
        render();
    }, 1000);
};

const resume = () => {
    state = 'playing';
    overlayTitle.classList.remove('overlay__count');
    overlay.classList.add('overlay--hidden');

    setAnimationPlay('running');
    audioStart.play().catch(() => {});
    runScoreLoop();
    runCollisionLoop();
};

document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
});

// se o nome for removido do localStorage (ex.: em outra aba), volta ao login
window.addEventListener('storage', (event) => {
    if (event.key === 'player' && !(localStorage.getItem('player') || '').trim()) {
        location.replace('../index.html');
    }
});

/*================ Colisão / Game Over ===================*/

const gameOver = () => {
    if (state === 'over') return;
    state = 'over';

    // congela cano e chão na posição atual
    freeze(pipe);
    freeze(floor);

    mario.src = '../assets/img/game-over.png';
    mario.classList.remove('mario--running');
    mario.classList.add('mario--dead');

    stopLoops();

    audioStart.pause();
    audioGameOver.currentTime = 0;
    audioGameOver.play().catch(() => {});
    setTimeout(() => audioGameOver.pause(), 5000);

    // atualiza recorde se bateu o anterior
    const finalScore = +timer.innerHTML;
    const isRecord = finalScore > highScore;
    if (isRecord) {
        highScore = finalScore;
        localStorage.setItem(recordKey, highScore);
        record.innerHTML = highScore;
    }

    // atualiza o overlay para a tela de game over
    overlayTitle.innerHTML = 'Game Over';
    overlayHint.innerHTML = isRecord
        ? `Novo recorde! <strong>${finalScore}</strong> 🏆`
        : `${playerName}, seu score foi <strong>${finalScore}</strong>`;
    overlayControls.innerHTML = 'Pressione <strong>Enter</strong> ou toque para jogar de novo';
    overlay.classList.remove('overlay--hidden');
    overlay.classList.add('overlay--gameover');
};

// congela um elemento animado na posição em que está
const freeze = (el) => {
    const rect = el.getBoundingClientRect();
    const boardRect = board.getBoundingClientRect();
    el.style.animation = 'none';
    el.style.left = `${rect.left - boardRect.left}px`;
    el.style.right = 'auto';
};

/*================ Reinício ===================*/

const restart = () => location.reload();

/*================ Controles ===================*/

// ação principal do Enter / toque, conforme o estado atual do jogo
const primaryAction = () => {
    if (state === 'idle') start();
    else if (state === 'paused') startCountdown();
    else if (state === 'over') restart();
};

document.addEventListener('keydown', (event) => {
    // com o modal aberto, o teclado não controla o jogo (só fecha com Esc)
    if (modal.classList.contains('modal--open')) {
        if (event.code === 'Escape') closeModal();
        return;
    }

    switch (event.code) {
        case 'Space':
        case 'ArrowUp':
            event.preventDefault();
            jump();
            break;
        case 'Enter':
            primaryAction();
            break;
    }
});

// permite jogar/pular no toque (mobile) e clicar no overlay
board.addEventListener('pointerdown', () => {
    if (state === 'playing') jump();
    else primaryAction();
});

/*================ Modal: trocar nome / dificuldade ===================*/

let resumeAfterModal = false;

const openModal = (panel) => {
    // se estava jogando, congela enquanto o modal está aberto
    resumeAfterModal = (state === 'playing' || state === 'counting');
    if (resumeAfterModal) {
        clearInterval(countdownLoop);
        stopLoops();
        setAnimationPlay('paused');
        audioStart.pause();
    }

    panelName.classList.toggle('modal__panel--active', panel === panelName);
    panelDiff.classList.toggle('modal__panel--active', panel === panelDiff);
    modal.classList.add('modal--open');
};

const closeModal = () => {
    modal.classList.remove('modal--open');
    if (resumeAfterModal) {
        setAnimationPlay('running');
        audioStart.play().catch(() => {});
        runScoreLoop();
        runCollisionLoop();
        state = 'playing';
        resumeAfterModal = false;
    }
};

// abrir o modal de nome (input já preenchido com o nome atual)
btnName.addEventListener('click', () => {
    nameInput.value = playerName;
    nameError.textContent = '';
    openModal(panelName);
    nameInput.focus();
});

// salvar novo nome: valida (>3), guarda e recarrega para aplicar tudo
const saveName = () => {
    const value = nameInput.value.trim();
    if (value.length <= 3) {
        nameError.textContent = 'Use mais de 3 caracteres';
        return;
    }
    localStorage.setItem('player', value);
    location.reload();
};

nameSave.addEventListener('click', saveName);
nameInput.addEventListener('keydown', (event) => {
    if (event.code === 'Enter') saveName();
});

// abrir o modal de dificuldade (destaca a atual)
btnDifficulty.addEventListener('click', () => {
    panelDiff.querySelectorAll('.difficulty__button').forEach((b) => {
        b.classList.toggle('is-current', b.dataset.level === difficultyKey);
    });
    openModal(panelDiff);
});

// escolher dificuldade: guarda e recarrega
panelDiff.querySelectorAll('.difficulty__button').forEach((btn) => {
    btn.addEventListener('click', () => {
        localStorage.setItem('difficulty', btn.dataset.level);
        location.reload();
    });
});

// botões "Cancelar" e clique no fundo escuro fecham o modal
modal.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', closeModal);
});
modal.addEventListener('pointerdown', (event) => {
    if (event.target === modal) closeModal();
});
