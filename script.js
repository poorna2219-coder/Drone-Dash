(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const scoreDisplay = document.getElementById("scoreDisplay");
  const bestDisplay = document.getElementById("bestDisplay");
  const shieldDisplay = document.getElementById("shieldDisplay");
  const muteBtn = document.getElementById("muteBtn");

  const startOverlay = document.getElementById("startOverlay");
  const gameOverOverlay = document.getElementById("gameOverOverlay");
  const startBtn = document.getElementById("startBtn");
  const restartBtn = document.getElementById("restartBtn");
  const finalScoreEl = document.getElementById("finalScore");
  const finalBestEl = document.getElementById("finalBest");
  const newRecordBadge = document.getElementById("newRecordBadge");

  const W = canvas.width;
  const H = canvas.height;
  const BEST_KEY = "drone_dash_best_score";

  let bestScore = Number(localStorage.getItem(BEST_KEY) || 0);
  bestDisplay.textContent = bestScore;

  // Web Audio API synthesizer (no external audio files needed)
  let audioCtx = null;
  let isMuted = false;

  function playTone(freq, duration, type = "sine", volume = 0.12) {
    if (isMuted) return;
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      audioCtx = new AudioContext();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(volume, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  }

  muteBtn.addEventListener("click", () => {
    isMuted = !isMuted;
    muteBtn.textContent = isMuted ? "🔇" : "🔊";
  });

  // Game state
  let state = "start"; // "start" | "playing" | "gameover"
  let score = 0;
  let frameCount = 0;
  let speed = 4.2;
  let lastTime = 0;

  const keys = {
    up: false,
    left: false,
    right: false,
  };

  const drone = {
    x: 160,
    y: H / 2,
    vx: 0,
    vy: 0,
    radius: 18,
    tilt: 0,
    shield: false,
    invulnTimer: 0,
    rotorAngle: 0,
  };

  let obstacles = [];
  let collectibles = [];
  let particles = [];
  let bgBuildings = [];

  function initBackground() {
    bgBuildings = [];
    for (let i = 0; i < 18; i++) {
      bgBuildings.push({
        x: i * 65,
        w: 40 + Math.random() * 35,
        h: 80 + Math.random() * 190,
        speedFactor: 0.25 + Math.random() * 0.2,
      });
    }
  }

  function resetGame() {
    score = 0;
    frameCount = 0;
    speed = 4.2;
    drone.x = 160;
    drone.y = H / 2;
    drone.vx = 0;
    drone.vy = 0;
    drone.tilt = 0;
    drone.shield = false;
    drone.invulnTimer = 0;
    obstacles = [];
    collectibles = [];
    particles = [];
    updateHUD();
  }

  function updateHUD() {
    scoreDisplay.textContent = Math.floor(score);
    bestDisplay.textContent = bestScore;
    if (drone.shield) {
      shieldDisplay.textContent = "ACTIVE";
      shieldDisplay.className = "hud-value shield-on";
    } else {
      shieldDisplay.textContent = "OFF";
      shieldDisplay.className = "hud-value shield-off";
    }
  }

  function spawnParticles(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = 1 + Math.random() * 4;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        life: 1,
        decay: 0.025 + Math.random() * 0.025,
        size: 2 + Math.random() * 3,
        color,
      });
    }
  }

  function spawnObstacle() {
    const gapHeight = Math.max(125, 185 - speed * 5);
    const minTop = 55;
    const maxTop = H - gapHeight - 55;
    const gapY = minTop + Math.random() * (maxTop - minTop);

    obstacles.push({
      x: W + 40,
      w: 36,
      gapY,
      gapHeight,
      passed: false,
      oscillate: score > 150 && Math.random() < 0.35,
      oscPhase: Math.random() * Math.PI * 2,
    });

    // Spawn energy cell or shield inside or near the gap
    if (Math.random() < 0.7) {
      const isShield = !drone.shield && Math.random() < 0.14;
      collectibles.push({
        x: W + 58,
        y: gapY + gapHeight / 2 + (Math.random() * 40 - 20),
        r: isShield ? 13 : 10,
        type: isShield ? "shield" : "cell",
        pulse: 0,
      });
    }
  }

  function startGame() {
    resetGame();
    state = "playing";
    startOverlay.classList.remove("active");
    gameOverOverlay.classList.remove("active");
    playTone(520, 0.12, "triangle", 0.12);
  }

  function triggerGameOver() {
    state = "gameover";
    playTone(140, 0.35, "sawtooth", 0.16);
    spawnParticles(drone.x, drone.y, "#ff2a85", 26);

    const final = Math.floor(score);
    let isNewRecord = false;
    if (final > bestScore) {
      bestScore = final;
      localStorage.setItem(BEST_KEY, String(bestScore));
      isNewRecord = true;
    }

    finalScoreEl.textContent = final;
    finalBestEl.textContent = bestScore;
    newRecordBadge.classList.toggle("hidden", !isNewRecord);
    updateHUD();
    gameOverOverlay.classList.add("active");
  }

  // Input listeners
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
      e.preventDefault();
      if (state === "start") startGame();
      else if (state === "gameover") startGame();
      keys.up = true;
    }
    if (e.code === "ArrowLeft" || e.code === "KeyA") keys.left = true;
    if (e.code === "ArrowRight" || e.code === "KeyD") keys.right = true;
  });

  window.addEventListener("keyup", (e) => {
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") keys.up = false;
    if (e.code === "ArrowLeft" || e.code === "KeyA") keys.left = false;
    if (e.code === "ArrowRight" || e.code === "KeyD") keys.right = false;
  });

  canvas.addEventListener("pointerdown", () => {
    if (state === "playing") keys.up = true;
  });
  window.addEventListener("pointerup", () => {
    keys.up = false;
  });

  startBtn.addEventListener("click", startGame);
  restartBtn.addEventListener("click", startGame);

  function update(dt) {
    // Background parallax
    for (const b of bgBuildings) {
      b.x -= speed * b.speedFactor * dt;
      if (b.x + b.w < 0) {
        b.x = W + Math.random() * 40;
        b.h = 80 + Math.random() * 190;
      }
    }

    if (state !== "playing") return;

    frameCount++;
    score += 0.12 * dt;
    speed = Math.min(9.5, 4.2 + score * 0.004);

    // Drone physics
    const gravity = 0.42;
    const thrust = -0.88;

    if (keys.up) {
      drone.vy += thrust * dt;
      if (frameCount % 3 === 0) {
        particles.push({
          x: drone.x - 10,
          y: drone.y + 8,
          vx: -2 - Math.random() * 1.5,
          vy: 1.5 + Math.random() * 1.5,
          life: 1,
          decay: 0.06,
          size: 3,
          color: "#00f0ff",
        });
      }
    } else {
      drone.vy += gravity * dt;
    }

    drone.vy = Math.max(-8.5, Math.min(8.5, drone.vy));
    drone.y += drone.vy * dt;

    // Horizontal strafe
    if (keys.left) drone.vx = -4.2;
    else if (keys.right) drone.vx = 4.2;
    else drone.vx *= 0.85;

    drone.x = Math.max(40, Math.min(W - 120, drone.x + drone.vx * dt));
    drone.tilt = (drone.vy * 0.04) + (drone.vx * 0.03);
    drone.rotorAngle += 0.45 * dt;

    if (drone.invulnTimer > 0) drone.invulnTimer -= dt;

    // Ceiling / Floor collision
    if (drone.y - drone.radius < 0 || drone.y + drone.radius > H) {
      if (drone.shield) {
        drone.shield = false;
        drone.invulnTimer = 45;
        drone.y = Math.max(drone.radius + 4, Math.min(H - drone.radius - 4, drone.y));
        drone.vy = 0;
        playTone(260, 0.2, "square", 0.12);
        spawnParticles(drone.x, drone.y, "#00ff9d", 16);
      } else {
        triggerGameOver();
        return;
      }
    }

    // Spawn obstacles
    const spawnInterval = Math.max(58, Math.floor(110 - speed * 5));
    if (frameCount % spawnInterval === 0) {
      spawnObstacle();
    }

    // Update obstacles
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const ob = obstacles[i];
      ob.x -= speed * dt;
      if (ob.oscillate) {
        ob.oscPhase += 0.04 * dt;
        ob.gapY += Math.sin(ob.oscPhase) * 1.3 * dt;
      }

      if (!ob.passed && ob.x + ob.w < drone.x) {
        ob.passed = true;
        score += 10;
        playTone(660, 0.07, "sine", 0.08);
      }

      // Collision check
      const hitX = drone.x + drone.radius - 4 > ob.x && drone.x - drone.radius + 4 < ob.x + ob.w;
      const hitTop = drone.y - drone.radius + 4 < ob.gapY;
      const hitBottom = drone.y + drone.radius - 4 > ob.gapY + ob.gapHeight;

      if (hitX && (hitTop || hitBottom) && drone.invulnTimer <= 0) {
        if (drone.shield) {
          drone.shield = false;
          drone.invulnTimer = 50;
          playTone(260, 0.2, "square", 0.12);
          spawnParticles(drone.x, drone.y, "#00ff9d", 18);
        } else {
          triggerGameOver();
          return;
        }
      }

      if (ob.x + ob.w < -40) {
        obstacles.splice(i, 1);
      }
    }

    // Update collectibles
    for (let i = collectibles.length - 1; i >= 0; i--) {
      const c = collectibles[i];
      c.x -= speed * dt;
      c.pulse += 0.1 * dt;

      const dx = drone.x - c.x;
      const dy = drone.y - c.y;
      if (Math.hypot(dx, dy) < drone.radius + c.r) {
        if (c.type === "shield") {
          drone.shield = true;
          playTone(880, 0.18, "triangle", 0.14);
          spawnParticles(c.x, c.y, "#00ff9d", 14);
        } else {
          score += 25;
          playTone(980, 0.1, "sine", 0.1);
          spawnParticles(c.x, c.y, "#ffb800", 12);
        }
        collectibles.splice(i, 1);
        continue;
      }

      if (c.x < -30) collectibles.splice(i, 1);
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= p.decay * dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    updateHUD();
  }

  function drawDrone() {
    ctx.save();
    ctx.translate(drone.x, drone.y);
    ctx.rotate(drone.tilt);

    if (drone.invulnTimer > 0 && Math.floor(drone.invulnTimer / 4) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    // Shield aura
    if (drone.shield) {
      ctx.beginPath();
      ctx.arc(0, 0, drone.radius + 9, 0, Math.PI * 2);
      ctx.strokeStyle = "#00ff9d";
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    // Drone arms
    ctx.strokeStyle = "#8a9bb8";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-16, -6);
    ctx.lineTo(16, -6);
    ctx.stroke();

    // Spinning rotors
    const rotorW = 10 + Math.sin(drone.rotorAngle) * 8;
    ctx.strokeStyle = "#00f0ff";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-16 - rotorW, -10);
    ctx.lineTo(-16 + rotorW, -10);
    ctx.moveTo(16 - rotorW, -10);
    ctx.lineTo(16 + rotorW, -10);
    ctx.stroke();

    // Drone body
    ctx.fillStyle = "#162447";
    ctx.strokeStyle = "#00f0ff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-14, -6, 28, 14, 6);
    ctx.fill();
    ctx.stroke();

    // Visor / Eye
    ctx.fillStyle = "#00f0ff";
    ctx.beginPath();
    ctx.arc(6, 1, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Sky gradient
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#050811");
    grad.addColorStop(1, "#0d1629");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Parallax city skyline
    ctx.fillStyle = "#0c1424";
    for (const b of bgBuildings) {
      ctx.fillRect(b.x, H - b.h, b.w, b.h);
    }

    // Obstacles (Laser Gates)
    for (const ob of obstacles) {
      ctx.fillStyle = "#1b1026";
      ctx.strokeStyle = "#ff2a85";
      ctx.lineWidth = 2;

      // Top pillar
      ctx.fillRect(ob.x, 0, ob.w, ob.gapY);
      ctx.strokeRect(ob.x, 0, ob.w, ob.gapY);

      // Bottom pillar
      const bottomY = ob.gapY + ob.gapHeight;
      ctx.fillRect(ob.x, bottomY, ob.w, H - bottomY);
      ctx.strokeRect(ob.x, bottomY, ob.w, H - bottomY);

      // Glowing laser core
      ctx.fillStyle = "rgba(255, 42, 133, 0.35)";
      ctx.fillRect(ob.x + ob.w / 2 - 3, 0, 6, ob.gapY);
      ctx.fillRect(ob.x + ob.w / 2 - 3, bottomY, 6, H - bottomY);
    }

    // Collectibles
    for (const c of collectibles) {
      const pulseR = c.r + Math.sin(c.pulse) * 2;
      ctx.beginPath();
      ctx.arc(c.x, c.y, pulseR, 0, Math.PI * 2);
      ctx.fillStyle = c.type === "shield" ? "#00ff9d" : "#ffb800";
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Particles
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    drawDrone();
  }

  function loop(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const dt = Math.min(2, (timestamp - lastTime) / 16.667);
    lastTime = timestamp;

    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  initBackground();
  requestAnimationFrame(loop);
})();
