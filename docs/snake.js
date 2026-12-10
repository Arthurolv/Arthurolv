const board = document.querySelector('#board');
const context = board.getContext('2d');
const score = document.querySelector('#score');
const status = document.querySelector('#status');
const action = document.querySelector('#action');
const side = 16;
const cell = board.width / side;
const directions = {
  up: { x: 0, y: -1 },
  left: { x: -1, y: 0 },
  down: { x: 0, y: 1 },
  right: { x: 1, y: 0 },
};
const keys = new Map([
  ['arrowup', 'up'], ['w', 'up'], ['arrowleft', 'left'], ['a', 'left'],
  ['arrowdown', 'down'], ['s', 'down'], ['arrowright', 'right'], ['d', 'right'],
]);

let snake, fruit, direction, nextDirection, points, state, timer;

function reset() {
  snake = [{ x: 6, y: 8 }, { x: 5, y: 8 }, { x: 4, y: 8 }];
  fruit = { x: 10, y: 8 };
  direction = nextDirection = directions.right;
  points = 0;
  score.value = points;
  draw();
}

function draw() {
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      context.fillStyle = (x + y) % 2 === 0 ? '#1b372c' : '#204034';
      context.fillRect(x * cell, y * cell, cell, cell);
    }
  }

  if (fruit) {
    context.fillStyle = '#ffac79';
    context.beginPath();
    context.arc((fruit.x + .5) * cell, (fruit.y + .5) * cell, cell * .28, 0, 2 * Math.PI);
    context.fill();
  }

  for (const [index, segment] of snake.entries()) {
    const x = segment.x * cell;
    const y = segment.y * cell;
    context.fillStyle = index === 0 ? '#e4f5a6' : '#a8d66d';
    context.fillRect(x + 1, y + 1, cell - 2, cell - 2);
    if (index === 0) {
      context.fillStyle = '#1b372c';
      for (const offset of [-5, 5]) {
        const eyeX = x + cell / 2 + direction.x * 5 + direction.y * offset;
        const eyeY = y + cell / 2 + direction.y * 5 + direction.x * offset;
        context.fillRect(eyeX - 1.5, eyeY - 1.5, 3, 3);
      }
    }
  }
}

function placeFruit() {
  const freeCells = [];
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      if (!snake.some(segment => segment.x === x && segment.y === y)) {
        freeCells.push({ x, y });
      }
    }
  }
  return freeCells[Math.floor(Math.random() * freeCells.length)];
}

function tick() {
  direction = nextDirection;
  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y,
  };
  const eats = head.x === fruit.x && head.y === fruit.y;
  const body = eats ? snake : snake.slice(0, -1);
  const hitsWall = head.x < 0 || head.x >= side || head.y < 0 || head.y >= side;
  if (hitsWall || body.some(segment => segment.x === head.x && segment.y === head.y)) {
    finish(hitsWall ? 'Você bateu na parede.' : 'Você bateu na cauda.');
    return;
  }

  snake.unshift(head);
  if (eats) {
    score.value = ++points;
    fruit = placeFruit();
    if (!fruit) {
      draw();
      finish('Você completou o tabuleiro!');
      return;
    }
  } else {
    snake.pop();
  }
  draw();
  schedule();
}

function schedule() {
  timer = setTimeout(tick, Math.max(65, 160 - points * 4));
}

function finish(message) {
  state = 'finished';
  status.textContent = `${message} Pontuação final: ${points}.`;
  action.textContent = 'Jogar de novo';
}

function pause() {
  clearTimeout(timer);
  state = 'paused';
  status.textContent = 'Jogo pausado.';
  action.textContent = 'Continuar';
}

function play() {
  if (state === 'ready' || state === 'finished') reset();
  state = 'playing';
  status.textContent = 'Partida em andamento.';
  action.textContent = 'Pausar';
  schedule();
}

function turn(name) {
  if (state === 'ready') play();
  if (state !== 'playing' || nextDirection !== direction) return;
  const choice = directions[name];
  if (choice.x + direction.x !== 0 || choice.y + direction.y !== 0) {
    nextDirection = choice;
  }
}

action.addEventListener('click', () => {
  if (state === 'playing') pause();
  else play();
});

for (const button of document.querySelectorAll('[data-direction]')) {
  button.addEventListener('click', () => turn(button.dataset.direction));
}

document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const name = keys.get(event.key.toLowerCase());
  if (!name) return;
  event.preventDefault();
  turn(name);
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && state === 'playing') pause();
});

state = 'ready';
reset();
