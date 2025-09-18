const selectors = {
  boardContainer: document.querySelector('.board-container'),
  board: document.querySelector('.board'),
  moves: document.querySelector('.moves'),
  timer: document.querySelector('.timer'),
  start: document.querySelector('.start'),
  restart: document.querySelector('.restart'),
  win: document.querySelector('.win')
};

const state = {
  gameStarted: false,
  flippedCards: 0,
  totalFlips: 0,
  totalTime: 0,
  loop: null,
  busy: false
};

// Shuffle array
const shuffle = array => {
  const cloned = [...array];
  for (let i = cloned.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cloned[i], cloned[j]] = [cloned[j], cloned[i]];
  }
  return cloned;
};

// Pick random items from array
const pickRandom = (array, count) => {
  const cloned = [...array];
  const picked = [];
  for (let i = 0; i < count; i++) {
    const index = Math.floor(Math.random() * cloned.length);
    picked.push(cloned[index]);
    cloned.splice(index, 1);
  }
  return picked;
};

// Generate game board
const generateGame = () => {
  const dim = parseInt(selectors.board.getAttribute('data-dimension')) || 4;
  if (dim % 2 !== 0) throw new Error("Board dimension must be even");

  const emojis = ['🥔', '🍒', '🥑', '🌽', '🥕', '🍇', '🍉', '🍌'];
  const picks = pickRandom(emojis, (dim * dim) / 2);
  const items = shuffle([...picks, ...picks]);

  const boardHTML = `
    <div class="board" data-dimension="${dim}" style="grid-template-columns: repeat(${dim}, auto)">
      ${items.map(item => `
        <div class="card">
          <div class="card-front"></div>
          <div class="card-back">${item}</div>
        </div>
      `).join('')}
    </div>
  `;

  const parser = new DOMParser().parseFromString(boardHTML, 'text/html');
  selectors.board.replaceWith(parser.querySelector('.board'));
  selectors.board = document.querySelector('.board'); // update reference
};

// Start the game timer
const startGame = () => {
  if (state.gameStarted) return;
  state.gameStarted = true;
  selectors.start.classList.add('disabled');
  state.loop = setInterval(() => {
    state.totalTime++;
    selectors.moves.innerText = `${state.totalFlips} moves`;
    selectors.timer.innerText = `Time: ${state.totalTime} sec`;
  }, 1000);
};

// Flip unmatched cards back
const flipBackCards = () => {
  document.querySelectorAll('.card.flipped:not(.matched)').forEach(card => card.classList.remove('flipped'));
  state.flippedCards = 0;
  state.busy = false;
};

// Flip a card
const flipCard = card => {
  if (state.busy || card.classList.contains('flipped') || card.classList.contains('matched')) return;

  card.classList.add('flipped');
  state.flippedCards++;
  state.totalFlips++;

  if (!state.gameStarted) startGame();

  if (state.flippedCards === 2) {
    state.busy = true;
    const flipped = document.querySelectorAll('.card.flipped:not(.matched)');
    if (flipped[0].innerText === flipped[1].innerText) {
      flipped[0].classList.add('matched');
      flipped[1].classList.add('matched');
      state.flippedCards = 0;
      state.busy = false;
      checkWin();
    } else {
      setTimeout(flipBackCards, 1000);
    }
  }
};

// Check if all cards are matched
const checkWin = () => {
  if (document.querySelectorAll('.card.matched').length === selectors.board.children.length) {
    clearInterval(state.loop);
    selectors.boardContainer.classList.add('flipped');
    selectors.win.innerHTML = `
      <span class="win-text">
        You won!<br/>
        with <span class="highlight">${state.totalFlips}</span> moves<br/>
        under <span class="highlight">${state.totalTime}</span> seconds
      </span>
    `;
  }
};

// Restart the game
const restartGame = () => {
  clearInterval(state.loop);
  state.gameStarted = false;
  state.flippedCards = 0;
  state.totalFlips = 0;
  state.totalTime = 0;
  state.busy = false;

  selectors.moves.innerText = `0 moves`;
  selectors.timer.innerText = `Time: 0 sec`;
  selectors.win.innerHTML = ``;
  selectors.boardContainer.classList.remove('flipped');
  selectors.start.classList.remove('disabled');

  generateGame();
};

// Attach event listeners
const attachEventListeners = () => {
  document.addEventListener('click', e => {
    const target = e.target;
    const parent = target.parentElement;

    if (parent?.classList.contains('card')) {
      flipCard(parent);
    } else if (target.classList.contains('start') && !target.classList.contains('disabled')) {
      startGame();
    } else if (target.classList.contains('restart')) {
      restartGame();
    }
  });
};

// Initialize
generateGame();
attachEventListeners();
