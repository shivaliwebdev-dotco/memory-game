/* ==========================================
   EMOJI MEMORY GAME
   PART 3A
   VARIABLES + SHUFFLE + BOARD CREATION
========================================== */

// ==========================================
// DOM ELEMENTS
// ==========================================

const gameBoard = document.getElementById("gameBoard");

const cardTemplate = document.getElementById("cardTemplate");

const timerElement = document.getElementById("timer");

const movesElement = document.getElementById("moves");

const bestMovesElement = document.getElementById("bestMoves");

const bestTimeElement = document.getElementById("bestTime");

const restartBtn = document.getElementById("restartBtn");

const popup = document.getElementById("popup");

const playAgain = document.getElementById("playAgain");

const finalTime = document.getElementById("finalTime");

const finalMoves = document.getElementById("finalMoves");

// ==========================================
// GAME EMOJIS
// ==========================================

const emojis = [

    "😀",
    "😎",
    "🐶",
    "🐱",
    "🍕",
    "🍔",
    "🚀",
    "🚗",
    "⚽",
    "🏀",
    "🎈",
    "🎵",
    "🌈",
    "⭐",
    "🍓",
    "🍩"

];

// ==========================================
// GAME VARIABLES
// ==========================================

let cards = [];

let firstCard = null;

let secondCard = null;

let lockBoard = false;

let moves = 0;

let matchedPairs = 0;

let seconds = 0;

let timer = null;

let timerStarted = false;

// ==========================================
// CREATE CARD ARRAY
// ==========================================

function prepareCards() {

    cards = [];

    const selected = emojis.slice(0, 8);

    selected.forEach(emoji => {

        cards.push(emoji);
        cards.push(emoji);

    });

    shuffleCards(cards);

}

// ==========================================
// FISHER-YATES SHUFFLE
// ==========================================

function shuffleCards(array) {

    for (let i = array.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [array[i], array[j]] = [array[j], array[i]];

    }

}

// ==========================================
// CREATE GAME BOARD
// ==========================================

function createBoard() {

    gameBoard.innerHTML = "";

    cards.forEach((emoji, index) => {

        const card = cardTemplate.content.cloneNode(true);

        const cardElement = card.querySelector(".card");

        const cardBack = card.querySelector(".card-back");

        cardBack.textContent = emoji;

        cardElement.dataset.emoji = emoji;

        cardElement.dataset.index = index;

        cardElement.addEventListener("click", flipCard);

        gameBoard.appendChild(card);

    });

}

// ==========================================
// RESET GAME VALUES
// ==========================================

function resetGame() {

    clearInterval(timer);

    timer = null;

    timerStarted = false;

    seconds = 0;

    moves = 0;

    matchedPairs = 0;

    firstCard = null;

    secondCard = null;

    lockBoard = false;

    timerElement.textContent = "00:00";

    movesElement.textContent = "0";

    prepareCards();

    createBoard();

}

// ==========================================
// FORMAT TIMER
// ==========================================

function formatTime(totalSeconds) {

    const minutes = Math.floor(totalSeconds / 60);

    const secs = totalSeconds % 60;

    return String(minutes).padStart(2, "0") + ":" +
           String(secs).padStart(2, "0");

}

// ==========================================
// LOAD BEST SCORE
// ==========================================

function loadBestScore() {

    const bestMoves = localStorage.getItem("bestMoves");

    const bestTime = localStorage.getItem("bestTime");

    bestMovesElement.textContent = bestMoves || "--";

    bestTimeElement.textContent =

        bestTime
        ? formatTime(Number(bestTime))
        : "--";

}

// ==========================================
// INITIALIZE GAME
// ==========================================

loadBestScore();

resetGame();

/* ==========================================
   EMOJI MEMORY GAME
   PART 3B
   CARD FLIP + TIMER + MATCH LOGIC
========================================== */


// ==========================================
// FLIP CARD
// ==========================================

function flipCard(){

    if(lockBoard)
        return;


    // Prevent clicking same card twice

    if(this === firstCard)
        return;


    this.classList.add("flipped");


    // Start timer on first move

    if(!timerStarted){

        startTimer();

        timerStarted = true;

    }


    if(!firstCard){

        firstCard = this;

        return;

    }


    secondCard = this;


    increaseMoves();


    checkMatch();

}


// ==========================================
// CHECK MATCH
// ==========================================

function checkMatch(){

    let isMatch = 
    firstCard.dataset.emoji === secondCard.dataset.emoji;


    if(isMatch){

        disableCards();

        matchedPairs++;


        if(matchedPairs === 8){

            setTimeout(gameWon,700);

        }


    }
    else{

        unflipCards();

    }

}


// ==========================================
// KEEP MATCHED CARDS OPEN
// ==========================================

function disableCards(){

    firstCard.classList.add("matched");

    secondCard.classList.add("matched");


    resetTurn();

}


// ==========================================
// FLIP NON MATCHING CARDS BACK
// ==========================================

function unflipCards(){

    lockBoard = true;


    setTimeout(()=>{


        firstCard.classList.remove("flipped");

        secondCard.classList.remove("flipped");


        resetTurn();


    },1000);

}


// ==========================================
// RESET CARD SELECTION
// ==========================================

function resetTurn(){

    firstCard = null;

    secondCard = null;

    lockBoard = false;

}


// ==========================================
// MOVE COUNTER
// ==========================================

function increaseMoves(){

    moves++;


    movesElement.textContent = moves;


    animateCounter(movesElement);

}


// ==========================================
// COUNTER ANIMATION
// ==========================================

function animateCounter(element){

    element.classList.remove("counter-pop");


    void element.offsetWidth;


    element.classList.add("counter-pop");

}


// ==========================================
// TIMER START
// ==========================================

function startTimer(){

    timer = setInterval(()=>{


        seconds++;


        timerElement.textContent =
        formatTime(seconds);


        animateCounter(timerElement);


    },1000);

}


// ==========================================
// STOP TIMER
// ==========================================

function stopTimer(){

    clearInterval(timer);

    timer = null;

}

/* ==========================================
   EMOJI MEMORY GAME
   PART 3C
   WIN + CONFETTI + LOCAL STORAGE + RESTART
========================================== */


// ==========================================
// GAME WON
// ==========================================

function gameWon(){

    stopTimer();


    // Show final results

    finalTime.textContent = formatTime(seconds);

    finalMoves.textContent = moves;


    saveBestScore();


    launchConfetti();


    setTimeout(()=>{

        popup.classList.add("show");

    },500);

}


// ==========================================
// SAVE BEST SCORE
// ==========================================

function saveBestScore(){

    let oldBestMoves =
    localStorage.getItem("bestMoves");


    let oldBestTime =
    localStorage.getItem("bestTime");


    let isBetter = false;



    // First time player

    if(!oldBestMoves){

        isBetter = true;

    }


    else{


        /*
            Lower moves are better.
            If moves are same,
            lower time wins.
        */


        if(moves < Number(oldBestMoves)){

            isBetter = true;

        }


        else if(
            moves === Number(oldBestMoves) &&
            seconds < Number(oldBestTime)
        ){

            isBetter = true;

        }

    }



    if(isBetter){

        localStorage.setItem(
            "bestMoves",
            moves
        );


        localStorage.setItem(
            "bestTime",
            seconds
        );

    }


    loadBestScore();

}


// ==========================================
// CONFETTI ANIMATION
// ==========================================

function launchConfetti(){

    const duration = 3000;

    const end = Date.now() + duration;



    (function frame(){


        confetti({

            particleCount:80,

            spread:100,

            origin:{
                x:0.5,
                y:0.5
            }

        });



        if(Date.now() < end){

            requestAnimationFrame(frame);

        }


    })();

}


// ==========================================
// CLOSE POPUP
// ==========================================

function closePopup(){

    popup.classList.remove("show");

}


// ==========================================
// RESTART BUTTON
// ==========================================

restartBtn.addEventListener(
    "click",
    ()=>{


        closePopup();

        resetGame();


    }
);



// ==========================================
// PLAY AGAIN BUTTON
// ==========================================

playAgain.addEventListener(
    "click",
    ()=>{


        closePopup();

        resetGame();


    }
);



// ==========================================
// INITIAL GAME START
// ==========================================

// Reset button will create a fresh game
// when page is loaded

window.addEventListener(
    "load",
    ()=>{

        loadBestScore();

    }
);