const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const keys = {};
const bullets = [];
const asteroids = [];

let score = 0;
let lives = 3;
let gameOver = false;

const COLORS = {
  ship: "#ff6ec7",
  bullet: "#ff4da6",
  asteroid: "#ff9ad5",
  text: "#ff6ec7"
};

document.addEventListener("keydown", (e) => {
  keys[e.key] = true;

  if (e.code === "Space" && !gameOver) {
    bullets.push(new Bullet(ship.x, ship.y, ship.angle));
  }
});

document.addEventListener("keyup", (e) => {
  keys[e.key] = false;
});

class Ship {
  constructor() {
    this.x = canvas.width / 2;
    this.y = canvas.height / 2;
    this.angle = 0;
    this.velocity = { x: 0, y: 0 };
    this.rotationSpeed = 0.08;
    this.acceleration = 0.12;
    this.friction = 0.99;
    this.radius = 12;
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(-15, -12);
    ctx.lineTo(-10, 0);
    ctx.lineTo(-15, 12);
    ctx.closePath();

    ctx.strokeStyle = COLORS.ship;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
  }

  update() {
    if (keys["ArrowLeft"]) this.angle -= this.rotationSpeed;
    if (keys["ArrowRight"]) this.angle += this.rotationSpeed;

    if (keys["ArrowUp"]) {
      this.velocity.x += Math.cos(this.angle) * this.acceleration;
      this.velocity.y += Math.sin(this.angle) * this.acceleration;
    }

    if (keys["ArrowDown"]) {
      this.velocity.x -= Math.cos(this.angle) * this.acceleration * 0.7;
      this.velocity.y -= Math.sin(this.angle) * this.acceleration * 0.7;
    }

    this.x += this.velocity.x;
    this.y += this.velocity.y;

    this.velocity.x *= this.friction;
    this.velocity.y *= this.friction;

    if (this.x < 0) this.x = canvas.width;
    if (this.x > canvas.width) this.x = 0;
    if (this.y < 0) this.y = canvas.height;
    if (this.y > canvas.height) this.y = 0;

    this.draw();
  }
}

class Bullet {
  constructor(x, y, angle) {
    this.x = x;
    this.y = y;
    this.radius = 3;
    this.speed = 6;
    this.velocity = {
      x: Math.cos(angle) * this.speed,
      y: Math.sin(angle) * this.speed
    };
  }

  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.bullet;
    ctx.fill();
  }

  update() {
    this.x += this.velocity.x;
    this.y += this.velocity.y;
    this.draw();
  }
}

class Asteroid {
  constructor(x, y, radius, velocity) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.velocity = velocity;
  }

  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.strokeStyle = COLORS.asteroid;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  update() {
    this.x += this.velocity.x;
    this.y += this.velocity.y;

    if (this.x < -this.radius) this.x = canvas.width + this.radius;
    if (this.x > canvas.width + this.radius) this.x = -this.radius;
    if (this.y < -this.radius) this.y = canvas.height + this.radius;
    if (this.y > canvas.height + this.radius) this.y = -this.radius;

    this.draw();
  }
}

const ship = new Ship();

function resetShipPosition() {
  ship.x = canvas.width / 2;
  ship.y = canvas.height / 2;
  ship.velocity.x = 0;
  ship.velocity.y = 0;
  ship.angle = 0;
}

function spawnAsteroids() {
  asteroids.length = 0;

  for (let i = 0; i < 5; i++) {
    const radius = Math.random() * 30 + 20;

    asteroids.push(
      new Asteroid(
        Math.random() * canvas.width,
        Math.random() * canvas.height,
        radius,
        {
          x: (Math.random() - 0.5) * 2,
          y: (Math.random() - 0.5) * 2
        }
      )
    );
  }
}

function checkCollisions() {
  for (let i = bullets.length - 1; i >= 0; i--) {
    for (let j = asteroids.length - 1; j >= 0; j--) {
      const dx = bullets[i].x - asteroids[j].x;
      const dy = bullets[i].y - asteroids[j].y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < bullets[i].radius + asteroids[j].radius) {
        bullets.splice(i, 1);
        asteroids.splice(j, 1);
        score += 10;
        break;
      }
    }
  }
}

function checkShipCollision() {
  for (let i = 0; i < asteroids.length; i++) {
    const dx = ship.x - asteroids[i].x;
    const dy = ship.y - asteroids[i].y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < ship.radius + asteroids[i].radius) {
      lives--;
      resetShipPosition();

      if (lives <= 0) {
        gameOver = true;
      }

      break;
    }
  }
}

function drawScore() {
  ctx.fillStyle = COLORS.text;
  ctx.font = "20px Arial";
  ctx.fillText("Puntaje: " + score, 20, 30);
  ctx.fillText("Vidas: " + lives, 20, 60);
}

function drawGameOver() {
  ctx.fillStyle = "#ff6ec7";
  ctx.font = "bold 50px Arial";
  ctx.textAlign = "center";
  ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2);

  ctx.font = "24px Arial";
  ctx.fillText("Recarga la página para volver a jugar", canvas.width / 2, canvas.height / 2 + 45);

  ctx.textAlign = "start";
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (gameOver) {
    asteroids.forEach((asteroid) => asteroid.draw());
    ship.draw();
    drawScore();
    drawGameOver();
    return;
  }

  ship.update();

  for (let i = bullets.length - 1; i >= 0; i--) {
    bullets[i].update();

    if (
      bullets[i].x < 0 ||
      bullets[i].x > canvas.width ||
      bullets[i].y < 0 ||
      bullets[i].y > canvas.height
    ) {
      bullets.splice(i, 1);
    }
  }

  asteroids.forEach((asteroid) => asteroid.update());

  checkCollisions();
  checkShipCollision();
  drawScore();

  requestAnimationFrame(animate);
}

spawnAsteroids();
animate();