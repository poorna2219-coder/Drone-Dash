(() => {
  // Screens & Modals
  const homeScreen = document.getElementById("homeScreen");
  const gameScreen = document.getElementById("gameScreen");
  const homeBestScore = document.getElementById("homeBestScore");
  const homeSectorLabel = document.getElementById("homeSectorLabel");

  const btnPlay = document.getElementById("btnPlay");
  const btnLevels = document.getElementById("btnLevels");
  const btnInstructions = document.getElementById("btnInstructions");
  const btnSettings = document.getElementById("btnSettings");
  const btnAbout = document.getElementById("btnAbout");
  const btnHome = document.getElementById("btnHome");
  const btnGameOverHome = document.getElementById("btnGameOverHome");

  // Settings elements
  const settingSound = document.getElementById("settingSound");
  const settingParticles = document.getElementById("settingParticles");
  const settingThrust = document.getElementById("settingThrust");
  const thrustValueLabel = document.getElementById("thrustValueLabel");

  // Canvas & HUD
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const scoreDisplay = document.getElementById("scoreDisplay");
  const bestDisplay = document.getElementById("bestDisplay");
  const shieldDisplay = document.getElementById("shieldDisplay");
  const muteBtn = document.getElementById("muteBtn");
  const gameOverOverlay = document.getElementById("gameOverOverlay");
  const restartBtn = document.getElementById("restartBtn");
  const finalScoreEl = document.getElementById("finalScore");
  const finalBestEl = document.getElementById("finalBest");
  const newRecordBadge = document.getElementById("newRecordBadge");

  const W = canvas.width;
  const H = canvas.height;
  const BEST_KEY = "drone_dash_best_score";

  const LEVELS = {
    level1: { label: "NEON SKYLINE", baseSpeed: 3.8, maxSpeed: 7.5, gapBase: 195, oscChance: 0.15 },
    level2: { label: "CYBER STORM", baseSpeed: 4.4, maxSpeed: 8.5, gapBase: 185, oscChance: 0.28 },
    level3: { label: "PULSE GRID", baseSpeed: 5.0, maxSpeed: 9.5, gapBase: 175, oscChance: 0.42 },
    level4: { label: "HYPER VORTEX", baseSpeed: 5.6, maxSpeed: 10.5, gapBase: 165, oscChance: 0.55 },
    level5: { label: "OMEGA CORE", baseSpeed: 6.2, maxSpeed: 11.8, gapBase: 152, oscChance: 0.7 },
  };

  let currentLevel = "level1";
  let bestScore = Number(localStorage.getItem(BEST_KEY) || 0);
  homeBestScore.textContent = bestScore;
  bestDisplay.textContent = bestScore;

  // Settings state
  let soundEnabled = true;
  let particlesEnabled = true;
  let thrustMultiplier = 1.0;

  // Modal helpers
  function openModal(id) {
    document.getElementById(id).classList.add("active");
  }
  function closeModal(id) {
    document.getElementById(id).classList.remove("active");
  }

  btnLevels.addEventListener("click", () => openModal("levelsModal"));
  btnInstructions.addEventListener("click", () => openModal("instructionsModal"));
  btnSettings.addEventListener("click", () => openModal("settingsModal"));
  btnAbout.addEventListener("click", () => openModal("aboutModal"));

  document.querySelectorAll(".close-modal").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.dataset.close));
  });

  document.querySelectorAll(".modal").forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.remove("active");
    });
  });

  window.addEventListener("keydown", (e) => {
    if (e.code === "Escape") {
      document.querySelectorAll(".modal.active").forEach((m) => m.classList.remove("active"));
    }
  });

  // Level selection
  document.querySelectorAll(".level-card").forEach((card) => {
    card.addEventListener("click", () => {
      document.querySelectorAll(".level-card").forEach((c) => c.classList.remove("active"));
      card.classList.add("active");
      currentLevel = card.dataset.level;
      homeSectorLabel.textContent = LEVELS[currentLevel].label;
      closeModal("levelsModal");
    });
  });

  // Settings listeners
  settingSound.addEventListener("change", () => {
    soundEnabled = settingSound.checked;
    muteBtn.textContent = soundEnabled ? "🔊" : "🔇";
  });

  settingParticles.addEventListener("change", () => {
    particlesEnabled = settingParticles.checked;
  });

  settingThrust.addEventListener("input", () => {
    thrustMultiplier = Number(settingThrust.value) / 100;
    thrustValueLabel.textContent = `${settingThrust.value}%`;
  });

  muteBtn.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    settingSound.checked = soundEnabled;
    muteBtn.textContent = soundEnabled ? "🔊" : "🔇";
  });

  // Web Audio API synthesizer
  let audioCtx = null;
  function playTone(freq, duration, type = "sine", volume = 0.12) {
    if (!soundEnabled) return;
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      audioCtx = new AudioContext();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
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

  // Game state
  let state = "home"; // "home" | "playing" | "gameover"
  let score = 0;
  let frameCount = 0;
  let speed = LEVELS[currentLevel].baseSpeed;
  let lastTime = 0;

  const keys = { up: false, left: false, right: false };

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
    const cfg = LEVELS[currentLevel];
    score = 0;
    frameCount = 0;
    speed = cfg.baseSpeed;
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
    homeBestScore.textContent = bestScore;
    if (drone.shield) {
      shieldDisplay.textContent = "ACTIVE";
      shieldDisplay.className = "hud-value shield-on";
    } else {
      shieldDisplay.textContent = "OFF";
      shieldDisplay.className = "hud-value shield-off";
    }
  }

  function spawnParticles(x, y, color, count = 12) {
    if (!particlesEnabled) return;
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
    const cfg = LEVELS[currentLevel];
    const gapHeight = Math.max(120, cfg.gapBase - speed * 4.5);
    const minTop = 55;
    const maxTop = H - gapHeight - 55;
    const gapY = minTop + Math.random() * (maxTop - minTop);

    obstacles.push({
      x: W + 40,
      w: 36,
      gapY,
      gapHeight,
      passed: false,
      oscillate: score > 100 && Math.random() < cfg.oscChance,
      oscPhase: Math.random() * Math.PI * 2,
    });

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
    homeScreen.classList.remove("active");
    gameScreen.classList.add("active");
    gameOverOverlay.classList.remove("active");
    resetGame();
    state = "playing";
    playTone(520, 0.12, "triangle", 0.12);
  }

  function goHome() {
    state = "home";
    gameScreen.classList.remove("active");
    gameOverOverlay.classList.remove("active");
    homeScreen.classList.add("active");
    updateHUD();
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

  btnPlay.addEventListener("click", startGame);
  restartBtn.addEventListener("click", startGame);
  btnHome.addEventListener("click", goHome);
  btnGameOverHome.addEventListener("click", goHome);

  // Input listeners
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
      if (state === "playing") e.preventDefault();
      if (state === "gameover") startGame();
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

  function update(dt) {
    for (const b of bgBuildings) {
      b.x -= speed * b.speedFactor * dt;
      if (b.x + b.w < 0) {
        b.x = W + Math.random() * 40;
        b.h = 80 + Math.random() * 190;
      }
    }

    if (state !== "playing") return;

    const cfg = LEVELS[currentLevel];
    frameCount++;
    score += 0.12 * dt;
    speed = Math.min(cfg.maxSpeed, cfg.baseSpeed + score * 0.004);

    const gravity = 0.42;
    const thrust = -0.88 * thrustMultiplier;

    if (keys.up) {
      drone.vy += thrust * dt;
      if (particlesEnabled && frameCount % 3 === 0) {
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

    if (keys.left) drone.vx = -4.2;
    else if (keys.right) drone.vx = 4.2;
    else drone.vx *= 0.85;

    drone.x = Math.max(40, Math.min(W - 120, drone.x + drone.vx * dt));
    drone.tilt = drone.vy * 0.04 + drone.vx * 0.03;
    drone.rotorAngle += 0.45 * dt;

    if (drone.invulnTimer > 0) drone.invulnTimer -= dt;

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

    const spawnInterval = Math.max(54, Math.floor(110 - speed * 5));
    if (frameCount % spawnInterval === 0) spawnObstacle();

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

      if (ob.x + ob.w < -40) obstacles.splice(i, 1);
    }

    for (let i = collectibles.length - 1; i >= 0; i--) {
      const c = collectibles[i];
      c.x -= speed * dt;
      c.pulse += 0.1 * dt;

      if (Math.hypot(drone.x - c.x, drone.y - c.y) < drone.radius + c.r) {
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
    const hoverOffset = Math.sin(frameCount * 0.12) * 2.5;
    const pulse = 0.6 + 0.4 * Math.sin(frameCount * 0.15);

    ctx.save();
    ctx.translate(drone.x, drone.y + hoverOffset);
    ctx.rotate(drone.tilt);

    if (drone.invulnTimer > 0 && Math.floor(drone.invulnTimer / 4) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    // Soft drop shadow
    ctx.save();
    ctx.translate(0, 22);
    ctx.scale(1, 0.28);
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.fill();
    ctx.restore();

    // Shield aura
    if (drone.shield) {
      ctx.save();
      ctx.shadowColor = "#00ff9d";
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(0, 0, drone.radius + 10, 0, Math.PI * 2);
      ctx.strokeStyle = "#00ff9d";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    }

    // Thruster glow when thrusting
    if (keys.up) {
      ctx.save();
      const flameGrad = ctx.createRadialGradient(0, 12, 2, 0, 18, 16);
      flameGrad.addColorStop(0, "rgba(0, 240, 255, 0.95)");
      flameGrad.addColorStop(1, "rgba(0, 240, 255, 0)");
      ctx.fillStyle = flameGrad;
      ctx.beginPath();
      ctx.arc(0, 16, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Landing skids
    ctx.strokeStyle = "#5f7396";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-11, 8);
    ctx.lineTo(-14, 14);
    ctx.moveTo(11, 8);
    ctx.lineTo(14, 14);
    ctx.moveTo(-17, 14);
    ctx.lineTo(17, 14);
    ctx.stroke();

    // Rotor arms
    ctx.strokeStyle = "#8a9bb8";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-20, -5);
    ctx.lineTo(20, -5);
    ctx.stroke();

    // Rotor hubs
    ctx.fillStyle = "#cfd9e8";
    ctx.beginPath();
    ctx.arc(-20, -8, 3, 0, Math.PI * 2);
    ctx.arc(20, -8, 3, 0, Math.PI * 2);
    ctx.fill();

    // Rotating propellers + motion blur disc
    const rotorW = 6 + Math.abs(Math.sin(drone.rotorAngle)) * 12;
    ctx.save();
    ctx.shadowColor = "#00f0ff";
    ctx.shadowBlur = 10;
    ctx.strokeStyle = "#00f0ff";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-20 - rotorW, -10);
    ctx.lineTo(-20 + rotorW, -10);
    ctx.moveTo(20 - rotorW, -10);
    ctx.lineTo(20 + rotorW, -10);
    ctx.stroke();
    ctx.restore();

    // Drone body with glow
    ctx.save();
    ctx.shadowColor = "rgba(0, 240, 255, 0.45)";
    ctx.shadowBlur = 12;
    ctx.fillStyle = "#14213d";
    ctx.strokeStyle = "#00f0ff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-16, -6, 32, 15, 7);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Glowing wingtip navigation lights
    ctx.save();
    ctx.shadowColor = "#ff2a85";
    ctx.shadowBlur = 8 * pulse;
    ctx.fillStyle = `rgba(255, 42, 133, ${pulse})`;
    ctx.beginPath();
    ctx.arc(-20, -4, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = "#00ff9d";
    ctx.fillStyle = `rgba(0, 255, 157, ${pulse})`;
    ctx.beginPath();
    ctx.arc(20, -4, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Glowing visor / eye
    ctx.save();
    ctx.shadowColor = "#00f0ff";
    ctx.shadowBlur = 10;
    ctx.fillStyle = "#00f0ff";
    ctx.beginPath();
    ctx.arc(7, 1, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#050811");
    grad.addColorStop(1, "#0d1629");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = "#0c1424";
    for (const b of bgBuildings) {
      ctx.fillRect(b.x, H - b.h, b.w, b.h);
    }

    for (const ob of obstacles) {
      ctx.fillStyle = "#1b1026";
      ctx.strokeStyle = "#ff2a85";
      ctx.lineWidth = 2;

      ctx.fillRect(ob.x, 0, ob.w, ob.gapY);
      ctx.strokeRect(ob.x, 0, ob.w, ob.gapY);

      const bottomY = ob.gapY + ob.gapHeight;
      ctx.fillRect(ob.x, bottomY, ob.w, H - bottomY);
      ctx.strokeRect(ob.x, bottomY, ob.w, H - bottomY);

      ctx.fillStyle = "rgba(255, 42, 133, 0.35)";
      ctx.fillRect(ob.x + ob.w / 2 - 3, 0, 6, ob.gapY);
      ctx.fillRect(ob.x + ob.w / 2 - 3, bottomY, 6, H - bottomY);
    }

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
