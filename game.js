/**
 * 카드 뒤집기 게임 - Canvas API + JavaScript
 * moves·시간 측정, 클리어 시 gameApi.onWin(moves, timeSeconds) 호출
 */
(function () {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const restartBtn = document.getElementById('restartBtn');

  const COLS = 4;
  const ROWS = 4;
  const CARD_W = 90;
  const CARD_H = 110;
  const PADDING = 12;
  const RADIUS = 10;
  const SYMBOLS = ['🌸', '🍀', '🌟', '🎵', '🎨', '🔥', '💎', '🚀'];

  let cards = [];
  let flipped = [];
  let lock = false;
  let flipProgress = [];
  let moves = 0;
  let gameStartTime = null;
  let timerInterval = null;

  function toCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  }

  function startTimer() {
    if (timerInterval) return;
    gameStartTime = Date.now();
    if (window.gameApi && window.gameApi.setTime) window.gameApi.setTime(0);
    timerInterval = setInterval(function () {
      var sec = Math.floor((Date.now() - gameStartTime) / 1000);
      if (window.gameApi && window.gameApi.setTime) window.gameApi.setTime(sec);
    }, 500);
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function updateMoves() {
    if (window.gameApi && window.gameApi.setMoves) window.gameApi.setMoves(moves);
  }

  function createCards() {
    stopTimer();
    moves = 0;
    gameStartTime = null;
    updateMoves();
    if (window.gameApi && window.gameApi.setTime) window.gameApi.setTime(0);

    const pairs = SYMBOLS.map((s, i) => ({ id: i, symbol: s }));
    const deck = [...pairs, ...pairs];
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    const startX = (canvas.width - (COLS * (CARD_W + PADDING) - PADDING)) / 2;
    const startY = (canvas.height - (ROWS * (CARD_H + PADDING) - PADDING)) / 2;

    cards = [];
    let idx = 0;
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        cards.push({
          x: startX + col * (CARD_W + PADDING),
          y: startY + row * (CARD_H + PADDING),
          w: CARD_W,
          h: CARD_H,
          pairId: deck[idx].id,
          symbol: deck[idx].symbol,
          matched: false,
          faceUp: false,
          flipT: 0
        });
        idx++;
      }
    }
    flipped = [];
    flipProgress = [];
    lock = false;
  }

  function drawCardBack(card) {
    const { x, y, w, h } = card;
    ctx.save();
    ctx.fillStyle = '#2d4059';
    ctx.strokeStyle = '#3d6a99';
    ctx.lineWidth = 2;
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, RADIUS);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillRect(x, y, w, h);
      ctx.strokeRect(x, y, w, h);
    }
    ctx.fillStyle = '#3d6a99';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', x + w / 2, y + h / 2);
    ctx.restore();
  }

  function drawCardFront(card) {
    const { x, y, w, h, symbol } = card;
    ctx.save();
    ctx.fillStyle = '#e8e8e8';
    ctx.strokeStyle = '#2d4059';
    ctx.lineWidth = 2;
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, RADIUS);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillRect(x, y, w, h);
      ctx.strokeRect(x, y, w, h);
    }
    ctx.fillStyle = '#1a1a2e';
    ctx.font = '42px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(symbol, x + w / 2, y + h / 2);
    ctx.restore();
  }

  function drawFlip(card, t) {
    const { x, y, w, h, symbol } = card;
    ctx.save();
    const midX = x + w / 2;
    const drawW = Math.max(2, Math.abs(Math.cos(t * Math.PI)) * w);
    const left = midX - drawW / 2;
    if (drawW <= 2) {
      ctx.fillStyle = '#2d4059';
      ctx.strokeStyle = '#3d6a99';
    } else {
      ctx.fillStyle = '#e8e8e8';
      ctx.strokeStyle = '#2d4059';
    }
    ctx.lineWidth = 2;
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(left, y, drawW, h, RADIUS);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillRect(left, y, drawW, h);
      ctx.strokeRect(left, y, drawW, h);
    }
    if (drawW > 20) {
      ctx.fillStyle = t < 0.5 ? '#3d6a99' : '#1a1a2e';
      ctx.font = (t < 0.5 ? '28px' : '42px') + ' sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t < 0.5 ? '?' : symbol, midX, y + h / 2);
    }
    ctx.restore();
  }

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (flipProgress.length > 0) {
      flipProgress.forEach(entry => drawFlip(entry.card, entry.t));
    }
    cards.forEach(card => {
      if (card.matched) return;
      if (flipProgress.some(e => e.card === card)) return;
      if (card.faceUp) drawCardFront(card);
      else drawCardBack(card);
    });
  }

  function hitTest(x, y) {
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i];
      if (c.matched || c.faceUp) continue;
      if (x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h) return i;
    }
    return -1;
  }

  function animateFlip(card, showFront, onDone) {
    return new Promise(resolve => {
      const duration = 220;
      const start = performance.now();
      const from = card.faceUp ? 1 : 0;
      const to = showFront ? 1 : 0;
      function tick(now) {
        const elapsed = now - start;
        const t = Math.min(1, elapsed / duration);
        const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const value = from + (to - from) * ease;
        const entry = flipProgress.find(e => e.card === card);
        if (entry) entry.t = value;
        render();
        if (t < 1) requestAnimationFrame(tick);
        else {
          const idx = flipProgress.findIndex(e => e.card === card);
          if (idx !== -1) flipProgress.splice(idx, 1);
          card.faceUp = showFront;
          render();
          if (onDone) onDone();
          resolve();
        }
      }
      flipProgress.push({ card, t: from });
      requestAnimationFrame(tick);
    });
  }

  function onCardClick(index) {
    if (lock) return;
    const card = cards[index];
    if (!card || card.matched || card.faceUp) return;
    if (flipProgress.some(e => e.card === card)) return;

    startTimer();
    lock = true;
    flipped.push(index);

    animateFlip(card, true, function () {
      if (flipped.length === 2) {
        moves++;
        updateMoves();
        const [a, b] = flipped;
        const cardA = cards[a];
        const cardB = cards[b];
        if (cardA.pairId === cardB.pairId) {
          cardA.matched = true;
          cardB.matched = true;
          flipped.length = 0;
          lock = false;
          render();
          if (cards.every(c => c.matched)) {
            stopTimer();
            var timeSeconds = gameStartTime ? Math.floor((Date.now() - gameStartTime) / 1000) : 0;
            setTimeout(function () {
              if (window.gameApi && window.gameApi.onWin) window.gameApi.onWin(moves, timeSeconds);
            }, 300);
          }
          return;
        }
        setTimeout(function () {
          animateFlip(cardA, false).then(function () {
            return animateFlip(cardB, false);
          }).then(function () {
            flipped.length = 0;
            lock = false;
            render();
          });
        }, 500);
      } else {
        lock = false;
      }
    });
  }

  canvas.addEventListener('click', function (e) {
    const { x, y } = toCanvasCoords(e);
    const index = hitTest(x, y);
    if (index !== -1) onCardClick(index);
  });

  restartBtn.addEventListener('click', function () {
    createCards();
    render();
  });

  createCards();
  render();
})();
