const GAME_WIDTH = 360;
const GAME_HEIGHT = 640;

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
const HUD_HEIGHT = 180;

canvas.width = window.innerWidth;
canvas.height = window.innerHeight - HUD_HEIGHT;

const carImg = new Image();
carImg.src = "car/car1.png";

const playerCarImg = new Image();
playerCarImg.src = "car/car1.png";

const shieldImg = new Image();
shieldImg.src = "car/kalkan.png";

const coinImg = new Image();
coinImg.src = "car/coin.png";

const menu = document.getElementById("menu");
const playBtn = document.getElementById("playBtn");

let imagesLoaded = false;

coinImg.onload = () => checkImages();
carImg.onload = () => checkImages();
playerCarImg.onload = () => checkImages();
shieldImg.onload = () => checkImages();

function checkImages() {
  imagesLoaded = true;
}

// =========================
// GAME STATE
// =========================

let gameRunning = false;
let gameOver = false;
let speed = 3;
let score = 0;
let finalScore = 0;

let scale = 1;

function updateScale() {
  scale = canvas.width / GAME_WIDTH;
}

// =========================
// PLAYER (GÜNCELLENDİ - biraz büyütüldü)
// =========================

let player = {
  x: canvas.width / 2,
  y: canvas.height - 120,
  width: 110, 
  height: 140,
  velocityX: 0
};

// physics
let steering = 0;
let steeringStrength = 0.5;
let friction = 0.92;
let autoCenterForce = 0.015; // yola geri çekme gücü
let targetSteering = 0;
// =========================
// ENEMIES (BİRAZ BÜYÜTÜLDÜ)
// =========================

let cars = [];

// =========================
// SHIELD
// =========================

let shieldItem = null;
let shieldActive = false;
let shieldTextTimer = 0;

// =========================
// COINS
// =========================

let coins = [];
let coinScore = 0;
const MAX_COINS = 25;

// =========================
// START
// =========================

playBtn.addEventListener("click", () => {
  menu.style.display = "none";
  canvas.style.display = "block";

  document.getElementById("hud").style.display = "block";

  startGame();
});

// =========================
// ROAD
// =========================

let roadOffset = 0;

function drawRoad() {
  ctx.fillStyle = "#0b0f1a";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  let laneWidth = canvas.width / 3;

  roadOffset += speed * 1.4;

  ctx.strokeStyle = "#ffffff33";
  ctx.lineWidth = 2;

  for (let i = 1; i < 3; i++) {
    let x = i * laneWidth;

    for (let j = 0; j < 10; j++) {
      let y = ((j * 80 + roadOffset) % canvas.height);

      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 20);
      ctx.stroke();
    }
  }
}

// =========================
// PLAYER DRAW
// =========================

function drawPlayer() {
  ctx.drawImage(
    playerCarImg,
    player.x - (player.width * scale) / 2,
    player.y,
    player.width * scale,
    player.height * scale
  );
}

// =========================
// ENEMY SPAWN (BİRAZ BÜYÜK)
// =========================

function spawnCar() {
  let lane = Math.floor(Math.random() * 3);

  let laneX = (canvas.width / 3) * lane + canvas.width / 6;

  cars.push({
    x: laneX,
    y: -120,
    width: 110,  // 👈 büyütüldü
    height: 140, // 👈 büyütüldü
    passed: false
  });
}

// =========================
// UPDATE CARS
// =========================

function updateCars() {
  for (let i = cars.length - 1; i >= 0; i--) {
    cars[i].y += speed;

    if (cars[i].y > canvas.height + 100) {
      cars.splice(i, 1);
    }
  }
}

// =========================
// SCORE
// =========================

function updateScore() {
  for (let c of cars) {
    if (!c.passed && c.y > player.y) {
      c.passed = true;
      score += 10;
    }
  }
}

// =========================
// DRAW CARS
// =========================

function drawCars() {
  for (let c of cars) {
    ctx.drawImage(
      carImg,
      c.x - (c.width * scale) / 2,
      c.y,
      c.width * scale,
      c.height * scale
    );
  }
}

// =========================
// SHIELD PICKUP
// =========================

function checkShieldPickup() {
  if (!shieldItem) return;

  let dx = Math.abs(shieldItem.x - player.x);

  if (
    dx < 40 &&
    shieldItem.y + 30 > player.y &&
    shieldItem.y < player.y + player.height
  ) {
    shieldActive = true;
    shieldTextTimer = 120;
    shieldItem = null;
  }
}

// =========================
// COLLISION (GERÇEK TEMAS)
// =========================

function checkCollision() {
  for (let c of cars) {

    let dx = Math.abs(c.x - player.x);

    // 👇 daha gerçekçi hitbox
    if (dx < 50) {
      if (
        c.y + c.height * 0.85 > player.y &&
        c.y < player.y + player.height * 0.9
      ) {

        if (shieldActive) {
          shieldActive = false;
          cars.splice(cars.indexOf(c), 1);
          return;
        }

        finalScore = score;
        endGame();
        return;
      }
    }
  }
}

// =========================
// GAME OVER UI (DEĞİMEDİ)
// =========================
function calculateBonusCoins(finalScore) {
  return Math.floor(finalScore / 10) * 5;
}
function endGame() {
  if (gameOver) return;
  gameOver = true;
  gameRunning = false;

  const bonusCoins = calculateBonusCoins(finalScore);
  const startCoins = coinScore;
  let animatedCoins = 0;

  const div = document.createElement("div");

  div.innerHTML = `
    <div id="gameOverScreen" style="
      position:fixed;
      inset:0;
      background:linear-gradient(180deg,#0b0f1a,#05070c);
      display:flex;
      flex-direction:column;
      justify-content:center;
      align-items:center;
      color:white;
      font-family:Arial;
      z-index:999;
      text-align:center;
    ">

      <div style="font-size:42px;font-weight:900;letter-spacing:2px;color:#ffcc00;">
        GAME OVER
      </div>

      <div style="margin-top:15px;font-size:22px;opacity:0.9;">
        SCORE
      </div>

      <div style="font-size:64px;font-weight:900;color:white;">
        ${finalScore}
      </div>

      <div style="margin-top:25px;font-size:20px;">
        COINS
      </div>

      <div id="coinText" style="font-size:44px;font-weight:900;color:#00e5ff;">
        ${coinScore}
      </div>

      <div style="margin-top:20px;font-size:18px;color:#ffcc00;">
        +0 coins
      </div>

      <button onclick="location.reload()" style="
        margin-top:30px;
        padding:14px 28px;
        font-size:18px;
        border:none;
        border-radius:12px;
        background:linear-gradient(90deg,#ffb300,#ff6a00);
        color:white;
        font-weight:bold;
      ">
        RESTART
      </button>

    </div>
  `;

  document.body.appendChild(div);

  const coinText = document.getElementById("coinText");
  const bonusText = div.querySelector("div[style*='margin-top:20px']");

  // 🔥 ANİMASYON
  let current = 0;

const duration = 1200; // 1.2 saniye
const start = performance.now();

function animate(now) {

  let progress = Math.min((now - start) / duration, 1);

  let earned = Math.floor(progress * bonusCoins);

  coinText.innerText = startCoins + earned;
  bonusText.innerText = `+${earned} coins`;

  if (progress < 1) {
    requestAnimationFrame(animate);
  } else {
    coinScore = startCoins + bonusCoins;
  }
}

requestAnimationFrame(animate);
}

// =========================
// SCORE UI (GERİ GELDİ)
// =========================

function drawScore() {
  // Ana panel
  ctx.save();

  ctx.fillStyle = "rgba(10, 15, 30, 0.75)";
  ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
  ctx.lineWidth = 2;

  // yuvarlak kutu (modern görünüm)
  roundRect(12, 12, 180, 85, 16);
  ctx.fill();
  ctx.stroke();

  // SCORE başlık
  ctx.fillStyle = "#FFD54A";
  ctx.font = "bold 13px Arial";
  ctx.fillText("SCORE", 25, 35);

  // score sayı
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 24px Arial";
  ctx.fillText(score, 25, 60);

  // ayırıcı çizgi
  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.beginPath();
  ctx.moveTo(20, 70);
  ctx.lineTo(180, 70);
  ctx.stroke();

  // COINS (şimdilik 0)
  ctx.fillStyle = "#00E5FF";
  ctx.font = "bold 13px Arial";
  ctx.fillText("COINS", 25, 90);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 18px Arial";
  ctx.fillText(coinScore, 90, 90);
  // shield info sağda
  if (shieldActive) {
    ctx.fillStyle = "#00E5FF";
    ctx.font = "bold 14px Arial";
    ctx.fillText("KALKAN AKTİF", 220, 40);
  }

  ctx.restore();
}

// =========================
// LOOP
// =========================

function loop() {
  if (!gameRunning) return;
steering += (targetSteering - steering) * 0.08;
  speed += 0.001;
  if (speed > 7) speed = 7;

// steering input (kullanıcı etkisi)
player.velocityX += steering * steeringStrength;
// momentum (araba kendi hareketini korur)
player.velocityX *= friction;
// otomatik merkeze dönme (çok hafif)
player.velocityX += (canvas.width / 2 - player.x) * autoCenterForce * 0.001;
// pozisyon güncelle
player.x += player.velocityX;

  if (player.x < 40) player.x = 40;
  if (player.x > canvas.width - 40) player.x = canvas.width - 40;

  updateCars();
  updateScore();
  checkShieldPickup();
  checkCollision();
  checkCoinPickup();

  drawRoad();
  for (let i = coins.length - 1; i >= 0; i--) {
  coins[i].y += speed;

  if (coins[i].y > canvas.height + 50) {
    coins.splice(i, 1);
  }
}
  drawCars();
  for (let c of coins) {
  ctx.drawImage(
    coinImg,
    c.x - 25,
    c.y,
    50,
    50
  );

}

if (shieldItem) {
  shieldItem.y += speed;

  // 🔵 glow başlat
  ctx.shadowColor = "#00E5FF";
  ctx.shadowBlur = 15;

  ctx.drawImage(
    shieldImg,
    shieldItem.x - 40,
    shieldItem.y,
    90,
    80
  );

  // 🔵 glow kapat (çok önemli)
  ctx.shadowBlur = 0;
}

  if (gameRunning) {
  drawPlayer();
  drawScore();
  updateSteeringUI();
}

  if (shieldTextTimer > 0) {
    shieldTextTimer--;
    ctx.fillStyle = "#00E5FF";
    ctx.font = "16px Arial";
    ctx.fillText("KALKAN ALINDI!", 180, 30);
  }

  requestAnimationFrame(loop);
}

function startGame() {
  gameRunning = true;
  loop();
}

// =========================
// SPAWN
// =========================

setInterval(() => {
  if (gameRunning) spawnCar();
}, 1200);

setInterval(() => {
  if (!gameRunning) return;

  if (coins.length < MAX_COINS && Math.random() < 0.35) {
    let lane = Math.random() < 0.5 ? 0 : (Math.random() < 0.5 ? 1 : 2);
    let x = (canvas.width / 3) * lane + canvas.width / 6;

    coins.push({
      x: x,
      y: -120
    });
  }
}, 900);

setInterval(() => {
  if (!gameRunning) return;

  if (Math.random() < 0.2) {
    let lane = Math.floor(Math.random() * 3);
    let x = (canvas.width / 3) * lane + canvas.width / 6;

    shieldItem = {
      x: x,
      y: -120
    };
  }
}, 7000);

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function checkCoinPickup() {
  for (let i = coins.length - 1; i >= 0; i--) {
    let c = coins[i];

    let dx = Math.abs(c.x - player.x);

    if (
      dx < 40 &&
      c.y + 30 > player.y &&
      c.y < player.y + player.height
    ) {
      coinScore += 45;
      coins.splice(i, 1);
    }
  }
}

let isTouching = false;

const steeringArea = document.querySelector(".steering-area");

steeringArea.addEventListener("mousedown", handleSteering);
steeringArea.addEventListener("mousemove", handleSteering);

steeringArea.addEventListener("touchstart", handleSteering);
steeringArea.addEventListener("touchmove", handleSteering);

steeringArea.addEventListener("mouseup", () => {
  steering = 0;
  isTouching = false;
});

steeringArea.addEventListener("touchend", () => {
  steering = 0;
  isTouching = false;
});

function handleSteering(e) {
  isTouching = true;

  let rect = canvas.getBoundingClientRect();
  let x;

  if (e.touches) {
    x = e.touches[0].clientX - rect.left;
  } else {
    x = e.clientX - rect.left;
  }

  let raw = (x / rect.width) * 2 - 1;
targetSteering = Math.max(-1, Math.min(1, raw));
}

const steeringUI = document.getElementById("steeringUI");

function updateSteeringUI() {
  if (!steeringUI) return;

  steeringUI.style.transform =
  `rotate(${steering * 220}deg)`;
}

function animateCoins(targetCoins) {
  let coinEl = document.getElementById("coinValue");
  let current = 0;

  let interval = setInterval(() => {
    current += 1;

    if (coinEl) {
      coinEl.innerText = current;
    }

    if (current >= targetCoins) {
      clearInterval(interval);
      coinScore += targetCoins; // gerçek coin ekleme
    }
  }, 30);
}

function calculateRewardCoins(finalScore) {
  return Math.floor(finalScore / 10) * 5;
}

function animateBonusCoins(startCoins, bonusCoins) {
  let currentBonus = 0;
  const el = document.getElementById("coinCounter");

  let interval = setInterval(() => {
    currentBonus += 1;

    let total = startCoins + currentBonus;

    el.innerText = total;

    if (currentBonus >= bonusCoins) {
      clearInterval(interval);
      el.innerText = startCoins + bonusCoins;
    }
  }, 25);
}