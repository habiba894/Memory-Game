const board = document.getElementById("board");
    const movesEl = document.getElementById("moves");
    const matchedEl = document.getElementById("matched");
    const totalEl = document.getElementById("total");
    const timerEl = document.getElementById("timer");
    const resetBtn = document.getElementById("resetBtn");
    let messageEl = document.getElementById("message");

    let totalCards = 12; 
    let moves = 0;
    let matchedPairs = 0;
    let timeLeft = 300; // 5 minutes
    let timerInterval = null;
    let firstCard = null, secondCard = null;
    let lockBoard = false;

    const symbols = ["🍎","🍌","🍇","🍉","🍒","🍓"];

    function resetState(){
      if (timerInterval) clearInterval(timerInterval);

      board.innerHTML = "";
      moves = 0;
      matchedPairs = 0;
      timeLeft = 300;
      firstCard = null;
      secondCard = null;
      lockBoard = false;

      movesEl.textContent = moves;
      matchedEl.textContent = matchedPairs;
      totalEl.textContent = totalCards/2;
      timerEl.textContent = timeLeft;
      messageEl.style.display = "none";

      timerInterval = setInterval(()=>{
        timeLeft--;
        timerEl.textContent = timeLeft;
        if (timeLeft <= 0){
          clearInterval(timerInterval);
          showScore();
        }
      }, 1000);
    }

    function shuffleArray(array) {
      for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
      }
    }

    function renderBoard(){
      let cards = [...symbols, ...symbols];
      shuffleArray(cards);

      for (const sym of cards) {
        const card = document.createElement("div");
        card.className = "card";
        card.dataset.symbol = sym;

        const inner = document.createElement("div");
        inner.className = "card-inner";

        const front = document.createElement("div");
        front.className = "face front";
        front.textContent = sym;

        const back = document.createElement("div");
        back.className = "face back";

        inner.appendChild(front);
        inner.appendChild(back);
        card.appendChild(inner);
        board.appendChild(card);

        card.addEventListener("click", ()=> onCardClick(card));
      }
    }

    function onCardClick(card){
      if (lockBoard) return;
      if (card.classList.contains("flipped") || card.classList.contains("matched")) return;

      card.classList.add("flipped");

      if (!firstCard){
        firstCard = card;
        return;
      }

      secondCard = card;
      moves++;
      movesEl.textContent = moves;

      if (firstCard.dataset.symbol === secondCard.dataset.symbol){
        firstCard.classList.add("matched");
        secondCard.classList.add("matched");
        matchedPairs++;
        matchedEl.textContent = matchedPairs;
        resetTurn();
        checkWin();
      } else {
        lockBoard = true;
        setTimeout(()=>{
          firstCard.classList.remove("flipped");
          secondCard.classList.remove("flipped");
          resetTurn();
        }, 700);
      }
    }

    function resetTurn(){
      [firstCard, secondCard] = [null, null];
      lockBoard = false;
    }

    function checkWin(){
      if (matchedPairs === totalCards/2){
        showScore();
      }
    }

    function showScore(){
      clearInterval(timerInterval);
      let perfectMoves = totalCards / 2; 
      let stars = 1;

      if (moves === perfectMoves) stars = 5;
      else if (moves <= perfectMoves + 2) stars = 4;
      else if (moves <= perfectMoves + 4) stars = 3;
      else if (moves <= perfectMoves + 6) stars = 2;

      messageEl.innerHTML = `
         Game Over! <br>
        Moves: ${moves} <br>
        Time Left: ${timeLeft} sec <br>
        ⭐ Rating: ${"⭐".repeat(stars)}
      `;
      messageEl.style.display = "block";
    }

    function start(){
      resetState();
      renderBoard();
    }

    resetBtn.addEventListener("click", start);
    document.getElementById("submitBtn").addEventListener("click", showScore);
    start();

    window.addEventListener('error', (e)=>{
      console.error(e.message, e.filename, e.lineno);
      messageEl.textContent = `Error: ${e.message}`;
      messageEl.style.display = "block";
    });