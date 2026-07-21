/*================ Login ===================*/

const input = document.querySelector('.login__input');
const button = document.querySelector('.login__button');
const form = document.querySelector('.login-form');

// O Play só libera quando o nome tem mais de 3 letras E uma dificuldade foi escolhida.
const isNameValid = () => input.value.trim().length > 3;
const isDifficultyChosen = () => !!localStorage.getItem('difficulty');

const refreshPlayButton = () => {
    if (isNameValid() && isDifficultyChosen()) {
        button.removeAttribute('disabled');
    } else {
        button.setAttribute('disabled', '');
    }
};

// exposto para o difficulty.js chamar quando o jogador escolher a dificuldade
window.refreshPlayButton = refreshPlayButton;

const handleSubmit = (event) => {
    event.preventDefault();
    if (!isNameValid() || !isDifficultyChosen()) return;

    localStorage.setItem('player', input.value.trim());
    window.location = 'pages/game.html';
};

input.addEventListener('input', refreshPlayButton);
form.addEventListener('submit', handleSubmit);

// começa sempre sem dificuldade escolhida
localStorage.removeItem('difficulty');
refreshPlayButton();
