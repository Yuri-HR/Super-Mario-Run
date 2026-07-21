/*================ Seleção de dificuldade ===================*/

const difficultyGroup = document.getElementById('myDIV');
const difficultyButtons = difficultyGroup.querySelectorAll('.difficulty__button');

difficultyButtons.forEach((button) => {
    button.addEventListener('click', () => {
        // remove o destaque de todos e destaca só o clicado
        difficultyButtons.forEach((b) => b.classList.remove('active__difficulty-button'));
        button.classList.add('active__difficulty-button');

        // guarda a dificuldade escolhida para o jogo usar
        localStorage.setItem('difficulty', button.dataset.level);

        // avisa o login.js para reavaliar se o botão Play pode ser liberado
        if (typeof window.refreshPlayButton === 'function') {
            window.refreshPlayButton();
        }
    });
});
