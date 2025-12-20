
let pipeSpeed = 1.2;      // velocidade inicial do cano
let cloudsSpeed = 15;    // velocidade das nuvens
const minPipeSpeed = 0.6; // limite máximo de dificuldade

if (window.innerWidth <= 600) {
    pipeSpeed = 1.0;
}

function updateSpeed() {
    document.documentElement.style.setProperty(
        '--pipe-speed',
        `${pipeSpeed}s`
    );
    document.documentElement.style.setProperty(
        '--clouds-speed',
        `${cloudsSpeed}s`
    );
    
}

//sons do jogo
const jumpSound = new Audio('Jump.mp3');
const gameOverSound = new Audio('Game Over.mp3');
const deathSound = new Audio('Death.mp3');
const menuSound = new Audio('Menu.mp3');
const backgroundMusic = new Audio('Theme.mp3');

//configurações dos sons
backgroundMusic.loop = true;
backgroundMusic.volume = 1.0;
function fadeOut(audio, duration = 2000) {
    let step = audio.volume / (duration / 100); // calcula o passo de redução do volume
    let fadeAudio = setInterval(() => {
        if (audio.volume - step > 0) {
            audio.volume -= step;
        } else {
            audio.volume = 0;
            audio.pause();
            audio.currentTime = 0;
            clearInterval(fadeAudio);
        }
    }, 100);
}

//elementos do jogo
const mario = document.querySelector('.mario');
const pipe = document.querySelector('.pipe');
const clouds = document.querySelector('.clouds');
const scoreElement = document.querySelector('.score');
const startButton = document.getElementById('start-button');
const restartButton = document.getElementById('restart-button');

let highScore = localStorage.getItem('highScore') || 0;
let gameStarted = false;
let isGameOver = false;
let score = 0;
let loop;

//exibe o recorde
document.querySelector('.high-score').textContent = `Recorde: ${highScore}`;

// funçao para resetar o cenário
function resetGame() {
    score = 0;
    scoreElement.textContent = `Pontuação: ${score}`;

    // reset visual mario
    mario.src = 'mario.gif';
    mario.style.marginLeft = '0px';
    mario.style.bottom = '0px';
    mario.style.animation = '';
    mario.classList.remove('mario-dead');


    // reset visual pipe
    pipe.style.animation = '';
    pipe.style.left = '';
    pipe.style.right = '-80px';
    pipe.classList.remove('running');
    void pipe.offsetWidth;
    pipe.classList.add('running');
    pipeSpeed = window.innerWidth <= 600 ? 1.0 : 1.2; // reset pipe speed based on screen size

    // reset visual clouds
    clouds.style.animation = '';
    clouds.style.right = '0px';
    clouds.classList.remove('running');
    void clouds.offsetWidth;
    clouds.classList.add('running');
    cloudsSpeed = 15; // reset clouds speed

    backgroundMusic.currentTime = 0;
    backgroundMusic.play();

    updateSpeed();
}

//inicia o jogo ao clicar no botão iniciar
startButton.addEventListener('click', () => {
    gameStarted = true;
    isGameOver = false;
    score = 0;
    scoreElement.textContent = `Pontuação: ${score}`;
    document.querySelector('.high-score').textContent = `Recorde: ${highScore}`;
    startButton.classList.add('hidden'); // esconde o botão de iniciar
    resetGame();
    startLoop();
});

//reinicia o jogo ao clicar no botão reiniciar
restartButton.addEventListener('click', () => {
    gameStarted = true;
    isGameOver = false;
    restartButton.classList.add('hidden'); // esconde o botão de reiniciar
    document.querySelector('.high-score').textContent = `Recorde: ${highScore}`;
    resetGame();
    startLoop();
});

//função de pulo do mario
const jump = () => {
    if (!gameStarted || isGameOver) return;
    mario.classList.add('jump');
    jumpSound.currentTime = 0;
    jumpSound.play();
    setTimeout(() => {
        mario.classList.remove('jump') 
    }, 500);
};

///detecção de pulo via teclado
document.addEventListener('keydown', (e) => {
    if (!gameStarted || isGameOver) return;
    if (e.code === 'Space' || e.code === 'ArrowUp') {
        jump();
    }
});

///detecção de pulo via clique
document.addEventListener('click', (e) => {
    if (
        e.target.id === 'start-button' ||
        e.target.id === 'restart-button'
    ) return;

    jump();
});

//inicia a música de fundo ao pressionar qualquer tecla
document.addEventListener('keydown', () => {
    if (backgroundMusic.paused && !isGameOver) {
        backgroundMusic.play();
    }
});
//loop principal do jogo
function startLoop() {
    loop = setInterval(() => {
        if (!gameStarted || isGameOver) return;
        const pipePosition = pipe.offsetLeft;
        const marioPosition = +window.getComputedStyle(mario).bottom.replace('px', '');

        score++;
        scoreElement.textContent = `Pontuação: ${score}`;

        ///ajusta distância de colisão para dispositivos móveis
        const collisionDistance = window.innerWidth <= 600 ? 55 : 75;

        // verifica colisão
        if (pipePosition <= collisionDistance && pipePosition > 0 && marioPosition < 100) {
            isGameOver = true;

            //atualiza recorde
            if (score > highScore) {
                highScore = score;
                localStorage.setItem('highScore', highScore);
            }

                document.querySelector('.high-score').textContent = `Recorde: ${highScore}`; 

            deathSound.currentTime = 0;
            deathSound.play();
            fadeOut(backgroundMusic, 2000);

            setTimeout(() => {
                gameOverSound.currentTime = 0;
                gameOverSound.play();
            }, 1900);

            pipe.style.animation = 'none';
            pipe.style.left = `${pipePosition}px`;

            mario.style.animation = 'none';
            mario.style.bottom = `${marioPosition}px`;

            const cloudsPosition = window.getComputedStyle(clouds).right.replace('px', '');
            clouds.style.animation = 'none';
            clouds.style.right = `${cloudsPosition}px`;

            mario.src = 'game-over.png';

            const isMobile = window.innerWidth <= 600;


            mario.classList.add('mario-dead');


            clearInterval(loop);
            restartButton.classList.remove('hidden'); // mostra o botão de reiniciar
        }
    }, 45);

    pipe.addEventListener('animationiteration', () => {
        if (!gameStarted || isGameOver) return;

        if (pipeSpeed > minPipeSpeed) {
            pipeSpeed -= 0.03;
            cloudsSpeed -= 0.3;
            updateSpeed();
        }
    });
}