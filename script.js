const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const nextCanvas = document.getElementById("nextBubbleCanvas");
const nextCtx = nextCanvas.getContext("2d");
const radius = 20;
const colors = ["red", "green", "blue", "yellow", "purple"];
const rows = 10;
const cols = 16;
let bubbles = [];
let shootBubble = null;
let nextBubble = null;
let score = 0;
let shooting = false;
let velocity = { x: 0, y: 0 };

function createBubble(x, y, color) {
  return { x, y, color };
}

function init() {
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < cols; col++) {
      const x = col * radius * 2 + radius;
      const y = row * radius * 2 + radius;
      const color = colors[Math.floor(Math.random() * colors.length)];
      bubbles.push(createBubble(x, y, color));
    }
  }
  shootBubble = createBubble(canvas.width / 2, canvas.height - 30, colors[Math.floor(Math.random() * colors.length)]);
  nextBubble = createBubble(25, 25, colors[Math.floor(Math.random() * colors.length)]);
  draw();
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let b of bubbles) drawBubble(ctx, b);
  if (shootBubble) {
    drawBubble(ctx, shootBubble);
    if (shooting) {
      shootBubble.x += velocity.x;
      shootBubble.y += velocity.y;

      // Collision check
      for (let i = 0; i < bubbles.length; i++) {
        const b = bubbles[i];
        const dx = b.x - shootBubble.x;
        const dy = b.y - shootBubble.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < radius * 2) {
          bubbles.push(shootBubble);
          checkAllClusters();
          prepareNextBubble();
          break;
        }
      }

      // Wall bounce
      if (shootBubble.x < radius || shootBubble.x > canvas.width - radius) {
        velocity.x *= -1;
      }

      // Top reached
      if (shootBubble.y < radius) {
        bubbles.push(shootBubble);
        checkAllClusters();
        prepareNextBubble();
      }
    }
  }
  drawNextBubble();
  requestAnimationFrame(draw);
}

function drawBubble(context, bubble) {
  context.beginPath();
  context.arc(bubble.x, bubble.y, radius, 0, Math.PI * 2);
  context.fillStyle = bubble.color;
  context.fill();
  context.stroke();
}

function drawNextBubble() {
  nextCtx.clearRect(0, 0, nextCanvas.width, nextCanvas.height);
  if (nextBubble) drawBubble(nextCtx, nextBubble);
}

canvas.addEventListener("click", function (e) {
  if (shooting) return;
  const rect = canvas.getBoundingClientRect();
  const mouseX = e.clientX - rect.left;
  const mouseY = e.clientY - rect.top;
  const angle = Math.atan2(mouseY - shootBubble.y, mouseX - shootBubble.x);
  velocity.x = Math.cos(angle) * 5;
  velocity.y = Math.sin(angle) * 5;
  shooting = true;
});

function prepareNextBubble() {
  shootBubble = createBubble(canvas.width / 2, canvas.height - 30, nextBubble.color);
  nextBubble = createBubble(25, 25, colors[Math.floor(Math.random() * colors.length)]);
  shooting = false;
}

function getConnectedBubbles(startBubble, color, visited = new Set()) {
  let cluster = [];
  for (let b of bubbles) {
    const dx = b.x - startBubble.x;
    const dy = b.y - startBubble.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance < radius * 2.1 && b.color === color && !visited.has(b)) {
      visited.add(b);
      cluster.push(b);
      cluster = cluster.concat(getConnectedBubbles(b, color, visited));
    }
  }
  return cluster;
}

function checkAllClusters() {
  const visited = new Set();
  let anyPopped = false;

  for (let i = 0; i < bubbles.length; i++) {
    const b = bubbles[i];
    if (!visited.has(b)) {
      const cluster = getConnectedBubbles(b, b.color, visited);
      if (cluster.length >= 3) {
        cluster.forEach(bubbleToPop => {
          const index = bubbles.indexOf(bubbleToPop);
          if (index !== -1) {
            bubbles.splice(index, 1);
            score += 10;
          }
        });
        anyPopped = true;
      }
    }
  }

  if (anyPopped) {
    document.getElementById("score").innerText = score;
    setTimeout(() => checkAllClusters(), 200);
  }
}

init();
