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
  const settingMusic = document.getElementById("settingMusic");
  const settingSound = document.getElementById("settingSound");
  const settingParticles = document.getElementById("settingParticles");
  const settingThrust = document.getElementById("settingThrust");
  const thrustValueLabel = document.getElementById("thrustValueLabel");

  // Canvas & HUD
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const scoreDisplay = document.getElementById("scoreDisplay");
  const levelDisplay = document.getElementById("levelDisplay");
  const healthDisplay = document.getElementById("healthDisplay");
  const batteryDisplay = document.getElementById("batteryDisplay");
  const batteryFill = document.getElementById("batteryFill");
  const gameOverTitle = document.getElementById("gameOverTitle");
  const btnCheckpoint = document.getElementById("btnCheckpoint");
  const coinsDisplay = document.getElementById("coinsDisplay");
  const timerDisplay = document.getElementById("timerDisplay");
  const boostDisplay = document.getElementById("boostDisplay");
  const muteBtn = document.getElementById("muteBtn");
  const btnPause = document.getElementById("btnPause");
  const btnHudRestart = document.getElementById("btnHudRestart");
  const pauseOverlay = document.getElementById("pauseOverlay");
  const btnResume = document.getElementById("btnResume");
  const btnPauseRestart = document.getElementById("btnPauseRestart");
  const btnPauseHome = document.getElementById("btnPauseHome");
  const levelCompleteOverlay = document.getElementById("levelCompleteOverlay");
  const levelCompleteMsg = document.getElementById("levelCompleteMsg");
  const lcScore = document.getElementById("lcScore");
  const lcCoins = document.getElementById("lcCoins");
  const lcBonus = document.getElementById("lcBonus");
  const lcTime = document.getElementById("lcTime");
  const nextLevelBtn = document.getElementById("nextLevelBtn");
  const replayLevelBtn = document.getElementById("replayLevelBtn");
  const levelCompleteHomeBtn = document.getElementById("levelCompleteHomeBtn");
  const gameOverOverlay = document.getElementById("gameOverOverlay");
  const restartBtn = document.getElementById("restartBtn");
  const finalScoreEl = document.getElementById("finalScore");
  const finalBestEl = document.getElementById("finalBest");
  const newRecordBadge = document.getElementById("newRecordBadge");

  const W = canvas.width;
  const H = canvas.height;
  const BEST_KEY = "drone_dash_best_score";
  const UNLOCK_KEY = "drone_dash_unlocked_level";
  const LEVEL_KEY = "drone_dash_current_level";

  const LEVELS = {
    level1: {
      num: 1, label: "BEGINNER SKY", baseSpeed: 3.4, maxSpeed: 5.5, gapBase: 215, oscChance: 0, targetScore: 220,
      env: { skyTop: "#38bdf8", skyBottom: "#bae6fd", building: "#7dd3fc", isDay: true },
    },
    level2: {
      num: 2, label: "MOUNTAIN FLIGHT", baseSpeed: 4.5, maxSpeed: 8.6, gapBase: 168, oscChance: 0.4, targetScore: 400,
      env: { skyTop: "#1e293b", skyBottom: "#475569", building: "#0f172a", isMountain: true },
    },
    level3: {
      num: 3, label: "NEON CITY", baseSpeed: 5.2, maxSpeed: 9.8, gapBase: 152, oscChance: 0.48, targetScore: 550,
      env: { skyTop: "#070312", skyBottom: "#1b0b3b", building: "#0e0621", isNeonCity: true },
    },
    level4: {
      num: 4, label: "DESERT STORM", baseSpeed: 5.8, maxSpeed: 10.8, gapBase: 144, oscChance: 0.62, targetScore: 700,
      env: { skyTop: "#451a03", skyBottom: "#b45309", building: "#78350f", isDesert: true },
    },
    level5: {
      num: 5, label: "FINAL SKY MISSION", baseSpeed: 6.4, maxSpeed: 12.2, gapBase: 138, oscChance: 0.78, targetScore: 900,
      env: { skyTop: "#09041a", skyBottom: "#31105e", building: "#1e1b4b", isFinalSky: true },
    },
  };

  let unlockedLevel = Math.max(1, Math.min(5, Number(localStorage.getItem(UNLOCK_KEY) || 1)));
  let savedLvl = localStorage.getItem(LEVEL_KEY) || "level1";
  if (!LEVELS[savedLvl] || LEVELS[savedLvl].num > unlockedLevel) savedLvl = "level1";
  let currentLevel = savedLvl;
  homeSectorLabel.textContent = LEVELS[currentLevel].label;
  let bestScore = Number(localStorage.getItem(BEST_KEY) || 0);
  homeBestScore.textContent = bestScore;

  // Settings state
  let musicEnabled = true;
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

  function refreshLevelCards() {
    document.querySelectorAll(".level-card").forEach((card) => {
      const lvlKey = card.dataset.level;
      const lvlNum = LEVELS[lvlKey].num;
      const isUnlocked = lvlNum <= unlockedLevel;
      card.classList.toggle("locked", !isUnlocked);
      card.classList.toggle("active", lvlKey === currentLevel);
      const tag = card.querySelector(".level-tag");
      if (tag) tag.textContent = isUnlocked ? `LVL ${lvlNum}` : `🔒 LVL ${lvlNum}`;
    });
  }

  refreshLevelCards();

  // Level selection
  document.querySelectorAll(".level-card").forEach((card) => {
    card.addEventListener("click", () => {
      const lvlKey = card.dataset.level;
      if (LEVELS[lvlKey].num > unlockedLevel) return;
      currentLevel = lvlKey;
      localStorage.setItem(LEVEL_KEY, currentLevel);
      homeSectorLabel.textContent = LEVELS[currentLevel].label;
      refreshLevelCards();
      closeModal("levelsModal");
    });
  });

  // Settings listeners
  settingMusic.addEventListener("change", () => {
    musicEnabled = settingMusic.checked;
    if (musicEnabled) startBgMusic();
    else stopBgMusic();
  });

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

  // Web Audio API synthesizer (Chrome-safe user-gesture unlock)
  let audioCtx = null;
  let bgMusicTimer = null;
  const BG_NOTES = [220, 261.63, 329.63, 293.66, 220, 261.63, 392.0, 329.63];
  let bgStep = 0;

  function ensureAudio() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      audioCtx = new AudioContext();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playTone(freq, duration, type = "sine", volume = 0.12) {
    if (!soundEnabled) return;
    const ctxAudio = ensureAudio();
    if (!ctxAudio) return;
    const osc = ctxAudio.createOscillator();
    const gain = ctxAudio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctxAudio.currentTime);
    gain.gain.setValueAtTime(volume, ctxAudio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctxAudio.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctxAudio.destination);
    osc.start();
    osc.stop(ctxAudio.currentTime + duration);
  }

  function startBgMusic() {
    if (!musicEnabled || bgMusicTimer) return;
    const ctxAudio = ensureAudio();
    if (!ctxAudio) return;
    bgMusicTimer = setInterval(() => {
      if (!musicEnabled || state !== "playing") return;
      const ctxNow = ensureAudio();
      if (!ctxNow) return;
      const freq = BG_NOTES[bgStep % BG_NOTES.length];
      bgStep++;
      const osc = ctxNow.createOscillator();
      const gain = ctxNow.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, ctxNow.currentTime);
      gain.gain.setValueAtTime(0.035, ctxNow.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctxNow.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctxNow.destination);
      osc.start();
      osc.stop(ctxNow.currentTime + 0.35);
    }, 380);
  }

  function stopBgMusic() {
    if (bgMusicTimer) {
      clearInterval(bgMusicTimer);
      bgMusicTimer = null;
    }
  }

  document.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      ensureAudio();
      playTone(540, 0.05, "sine", 0.06);
    });
  });

  // Game state
  let state = "home"; // "home" | "playing" | "paused" | "gameover"
  let score = 0;
  let coins = 0;
  let elapsedSeconds = 0;
  let battery = 100;
  let lowBatteryWarned = false;
  let checkpointReached = false;
  let checkpointBannerTimer = 0;
  let frameCount = 0;
  let speed = LEVELS[currentLevel].baseSpeed;
  let lastTime = 0;
  let shakeTimer = 0;
  let damageFlash = 0;
  let levelFade = 0;

  const keys = { up: false, down: false, left: false, right: false };

  const drone = {
    x: 160,
    y: H / 2,
    vx: 0,
    vy: 0,
    radius: 18,
    tilt: 0,
    health: 3,
    maxHealth: 3,
    shield: false,
    invulnTimer: 0,
    rotorAngle: 0,
    dashTimer: 0,
    dashCooldown: 0,
  };

  let obstacles = [];
  let collectibles = [];
  let particles = [];
  let bgBuildings = [];
  let bgClouds = [];
  let finishLineX = null;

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
    bgClouds = [];
    for (let i = 0; i < 8; i++) {
      bgClouds.push({
        x: i * 140 + Math.random() * 40,
        y: 45 + Math.random() * 180,
        r: 22 + Math.random() * 18,
        speedFactor: 0.15 + Math.random() * 0.12,
      });
    }
  }

  function resetGame() {
    const cfg = LEVELS[currentLevel];
    score = 0;
    coins = 0;
    elapsedSeconds = 0;
    battery = 100;
    lowBatteryWarned = false;
    checkpointReached = false;
    checkpointBannerTimer = 0;
    frameCount = 0;
    speed = cfg.baseSpeed;
    drone.x = 160;
    drone.y = H / 2;
    drone.vx = 0;
    drone.vy = 0;
    drone.tilt = 0;
    drone.health = drone.maxHealth;
    drone.shield = false;
    drone.invulnTimer = 0;
    drone.dashTimer = 0;
    drone.dashCooldown = 0;
    shakeTimer = 0;
    damageFlash = 0;
    levelFade = 1;
    obstacles = [];
    collectibles = [];
    particles = [];
    finishLineX = null;
    updateHUD();
  }

  function updateHUD() {
    scoreDisplay.textContent = Math.floor(score);
    homeBestScore.textContent = bestScore;
    levelDisplay.textContent = `LVL ${currentLevel.replace("level", "")}`;
    coinsDisplay.textContent = coins;

    const mins = String(Math.floor(elapsedSeconds / 60)).padStart(2, "0");
    const secs = String(Math.floor(elapsedSeconds % 60)).padStart(2, "0");
    timerDisplay.textContent = `${mins}:${secs}`;

    const bat = Math.max(0, Math.ceil(battery));
    batteryDisplay.textContent = `${bat}%`;
    batteryFill.style.width = `${bat}%`;
    if (bat > 50) {
      batteryDisplay.className = "hud-value health-high";
      batteryFill.className = "battery-fill";
      batteryFill.style.background = "var(--green)";
    } else if (bat > 25) {
      batteryDisplay.className = "hud-value health-mid";
      batteryFill.className = "battery-fill";
      batteryFill.style.background = "var(--amber)";
    } else if (env.isDesert) {
      // Desert mountains & sand dunes
      ctx.fillStyle = "#5c2808";
      for (const b of bgBuildings) {
        ctx.beginPath();
        ctx.moveTo(b.x - 20, H);
        ctx.lineTo(b.x + b.w * 0.5, H - b.h * 0.85);
        ctx.lineTo(b.x + b.w + 20, H);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = "#92400e";
      ctx.fillRect(0, H - 28, W, 28);
      // Cacti silhouettes
      ctx.fillStyle = "#14532d";
      for (let i = 0; i < bgBuildings.length; i += 3) {
        const cx = bgBuildings[i].x + 12;
        ctx.fillRect(cx, H - 56, 6, 30);
        ctx.fillRect(cx - 6, H - 46, 6, 4);
        ctx.fillRect(cx + 6, H - 42, 6, 4);
      }
    } else if (env.isFinalSky) {
      // Floating islands & glowing portals
      for (let i = 0; i < bgBuildings.length; i += 2) {
        const b = bgBuildings[i];
        const iy = H - b.h * 0.9;
        ctx.fillStyle = "#1e1b4b";
        ctx.beginPath();
        ctx.roundRect(b.x, iy, b.w + 24, 18, 8);
        ctx.fill();
        ctx.fillStyle = "#00f0ff";
        ctx.fillRect(b.x + 6, iy, b.w + 12, 3);
      }
      // Glowing portal in the distance
      ctx.save();
      ctx.strokeStyle = "#c084fc";
      ctx.shadowColor = "#c084fc";
      ctx.shadowBlur = 18;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(W - 90, H / 2, 22, 48, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else {
      batteryDisplay.className = "hud-value health-low";
      batteryFill.className = "battery-fill low";
      batteryFill.style.background = "var(--magenta)";
    }

    const hearts = "♥".repeat(Math.max(0, drone.health)) + "♡".repeat(Math.max(0, drone.maxHealth - drone.health));
    healthDisplay.textContent = hearts;
    if (drone.health >= 3) healthDisplay.className = "hud-value health-high";
    else if (drone.health === 2) healthDisplay.className = "hud-value health-mid";
    else healthDisplay.className = "hud-value health-low";

    if (drone.dashCooldown <= 0) {
      boostDisplay.textContent = "READY";
      boostDisplay.className = "hud-value shield-on";
    } else if (env.isDesert) {
      // Desert mountains & sand dunes
      ctx.fillStyle = "#5c2808";
      for (const b of bgBuildings) {
        ctx.beginPath();
        ctx.moveTo(b.x - 20, H);
        ctx.lineTo(b.x + b.w * 0.5, H - b.h * 0.85);
        ctx.lineTo(b.x + b.w + 20, H);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = "#92400e";
      ctx.fillRect(0, H - 28, W, 28);
      // Cacti silhouettes
      ctx.fillStyle = "#14532d";
      for (let i = 0; i < bgBuildings.length; i += 3) {
        const cx = bgBuildings[i].x + 12;
        ctx.fillRect(cx, H - 56, 6, 30);
        ctx.fillRect(cx - 6, H - 46, 6, 4);
        ctx.fillRect(cx + 6, H - 42, 6, 4);
      }
    } else if (env.isFinalSky) {
      // Floating islands & glowing portals
      for (let i = 0; i < bgBuildings.length; i += 2) {
        const b = bgBuildings[i];
        const iy = H - b.h * 0.9;
        ctx.fillStyle = "#1e1b4b";
        ctx.beginPath();
        ctx.roundRect(b.x, iy, b.w + 24, 18, 8);
        ctx.fill();
        ctx.fillStyle = "#00f0ff";
        ctx.fillRect(b.x + 6, iy, b.w + 12, 3);
      }
      // Glowing portal in the distance
      ctx.save();
      ctx.strokeStyle = "#c084fc";
      ctx.shadowColor = "#c084fc";
      ctx.shadowBlur = 18;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(W - 90, H / 2, 22, 48, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else {
      const secs = (drone.dashCooldown / 60).toFixed(1);
      boostDisplay.textContent = `${secs}s`;
      boostDisplay.className = "hud-value shield-off";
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

    const roll = Math.random();
    if (currentLevel === "level1") {
      // Beginner Sky: simple gates & gentle platforms only
      if (roll < 0.6) {
        obstacles.push({
          kind: "gate",
          x: W + 40,
          w: 34,
          gapY,
          gapHeight,
          passed: false,
          oscillate: false,
          oscPhase: 0,
        });
      } else if (env.isDesert) {
      // Desert mountains & sand dunes
      ctx.fillStyle = "#5c2808";
      for (const b of bgBuildings) {
        ctx.beginPath();
        ctx.moveTo(b.x - 20, H);
        ctx.lineTo(b.x + b.w * 0.5, H - b.h * 0.85);
        ctx.lineTo(b.x + b.w + 20, H);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = "#92400e";
      ctx.fillRect(0, H - 28, W, 28);
      // Cacti silhouettes
      ctx.fillStyle = "#14532d";
      for (let i = 0; i < bgBuildings.length; i += 3) {
        const cx = bgBuildings[i].x + 12;
        ctx.fillRect(cx, H - 56, 6, 30);
        ctx.fillRect(cx - 6, H - 46, 6, 4);
        ctx.fillRect(cx + 6, H - 42, 6, 4);
      }
    } else if (env.isFinalSky) {
      // Floating islands & glowing portals
      for (let i = 0; i < bgBuildings.length; i += 2) {
        const b = bgBuildings[i];
        const iy = H - b.h * 0.9;
        ctx.fillStyle = "#1e1b4b";
        ctx.beginPath();
        ctx.roundRect(b.x, iy, b.w + 24, 18, 8);
        ctx.fill();
        ctx.fillStyle = "#00f0ff";
        ctx.fillRect(b.x + 6, iy, b.w + 12, 3);
      }
      // Glowing portal in the distance
      ctx.save();
      ctx.strokeStyle = "#c084fc";
      ctx.shadowColor = "#c084fc";
      ctx.shadowBlur = 18;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(W - 90, H / 2, 22, 48, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else {
        obstacles.push({
          kind: "platform",
          x: W + 50,
          y: 120 + Math.random() * (H - 240),
          w: 84,
          h: 22,
          vy: 0.9 * (Math.random() < 0.5 ? 1 : -1),
          passed: false,
        });
      }
    } else if (currentLevel === "level3" && Math.random() < 0.35) {
      // Moving Traffic (fast cyber-vehicle)
      obstacles.push({
        kind: "traffic",
        x: W + 60,
        y: 80 + Math.random() * (H - 160),
        w: 58,
        h: 22,
        vx: 2.6 + Math.random() * 1.8,
        passed: false,
      });
    } else if (roll < 0.42) {
      // Laser Gate
      obstacles.push({
        kind: "gate",
        x: W + 40,
        w: 36,
        gapY,
        gapHeight,
        passed: false,
        oscillate: score > 60 && Math.random() < cfg.oscChance,
        oscPhase: Math.random() * Math.PI * 2,
      });
    } else if (roll < 0.64) {
      // Rotating Barrier
      obstacles.push({
        kind: "rotator",
        x: W + 60,
        y: 120 + Math.random() * (H - 240),
        length: 62 + Math.random() * 24,
        angle: Math.random() * Math.PI * 2,
        rotSpeed: (0.04 + Math.random() * 0.03) * (Math.random() < 0.5 ? 1 : -1),
        passed: false,
      });
    } else if (roll < 0.84) {
      // Moving Platform
      obstacles.push({
        kind: "platform",
        x: W + 50,
        y: 100 + Math.random() * (H - 200),
        w: 74,
        h: 24,
        vy: (1.5 + Math.random() * 1.4) * (Math.random() < 0.5 ? 1 : -1),
        passed: false,
      });
    } else if (env.isDesert) {
      // Desert mountains & sand dunes
      ctx.fillStyle = "#5c2808";
      for (const b of bgBuildings) {
        ctx.beginPath();
        ctx.moveTo(b.x - 20, H);
        ctx.lineTo(b.x + b.w * 0.5, H - b.h * 0.85);
        ctx.lineTo(b.x + b.w + 20, H);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = "#92400e";
      ctx.fillRect(0, H - 28, W, 28);
      // Cacti silhouettes
      ctx.fillStyle = "#14532d";
      for (let i = 0; i < bgBuildings.length; i += 3) {
        const cx = bgBuildings[i].x + 12;
        ctx.fillRect(cx, H - 56, 6, 30);
        ctx.fillRect(cx - 6, H - 46, 6, 4);
        ctx.fillRect(cx + 6, H - 42, 6, 4);
      }
    } else if (env.isFinalSky) {
      // Floating islands & glowing portals
      for (let i = 0; i < bgBuildings.length; i += 2) {
        const b = bgBuildings[i];
        const iy = H - b.h * 0.9;
        ctx.fillStyle = "#1e1b4b";
        ctx.beginPath();
        ctx.roundRect(b.x, iy, b.w + 24, 18, 8);
        ctx.fill();
        ctx.fillStyle = "#00f0ff";
        ctx.fillRect(b.x + 6, iy, b.w + 12, 3);
      }
      // Glowing portal in the distance
      ctx.save();
      ctx.strokeStyle = "#c084fc";
      ctx.shadowColor = "#c084fc";
      ctx.shadowBlur = 18;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(W - 90, H / 2, 22, 48, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else {
      // Electric Hazard
      obstacles.push({
        kind: "electric",
        x: W + 50,
        y: 90 + Math.random() * (H - 180),
        r: 22,
        pulse: Math.random() * Math.PI * 2,
        passed: false,
      });
    }

    // Spawn Collectibles: Coin, Energy Ring, or Battery (more batteries when low)
    if (Math.random() < 0.8) {
      const cRoll = Math.random();
      const batChance = battery < 45 ? 0.34 : 0.2;
      let type = "coin";
      if (cRoll < batChance) type = "battery";
      else if (cRoll < batChance + 0.16) type = "ring";

      collectibles.push({
        x: W + 65,
        y: Math.max(60, Math.min(H - 60, gapY + gapHeight / 2 + (Math.random() * 50 - 25))),
        r: type === "ring" ? 15 : 11,
        type,
        pulse: Math.random() * Math.PI * 2,
      });
    }
  }

  function startGame() {
    homeScreen.classList.remove("active");
    gameScreen.classList.add("active");
    pauseOverlay.classList.remove("active");
    levelCompleteOverlay.classList.remove("active");
    gameOverOverlay.classList.remove("active");
    resetGame();
    state = "playing";
    btnPause.textContent = "⏸️";
    startBgMusic();
    playTone(520, 0.12, "triangle", 0.12);
  }

  function triggerLevelComplete() {
    state = "levelcomplete";
    const cfg = LEVELS[currentLevel];
    const completionBonus = cfg.num * 100 + drone.health * 50 + Math.floor(battery) * 2;
    score += completionBonus;

    if (cfg.num >= unlockedLevel && cfg.num < 5) {
      unlockedLevel = cfg.num + 1;
      localStorage.setItem(UNLOCK_KEY, String(unlockedLevel));
      refreshLevelCards();
    }
    if (Math.floor(score) > bestScore) {
      bestScore = Math.floor(score);
      localStorage.setItem(BEST_KEY, String(bestScore));
    }
    updateHUD();

    const mins = String(Math.floor(elapsedSeconds / 60)).padStart(2, "0");
    const secs = String(Math.floor(elapsedSeconds % 60)).padStart(2, "0");
    lcScore.textContent = Math.floor(score);
    lcCoins.textContent = coins;
    lcBonus.textContent = `+${completionBonus}`;
    lcTime.textContent = `${mins}:${secs}`;

    const hasNext = cfg.num < 5;
    nextLevelBtn.classList.toggle("hidden", !hasNext);
    if (!hasNext) {
      spawnParticles(W * 0.3, H * 0.4, "#00f0ff", 30);
      spawnParticles(W * 0.5, H * 0.3, "#ffb800", 30);
      spawnParticles(W * 0.7, H * 0.4, "#00ff9d", 30);
      levelCompleteMsg.textContent = "CONGRATULATIONS! You conquered the Final Sky Mission and mastered Drone Dash!";
    } else {
      levelCompleteMsg.textContent = `Sector 0${cfg.num} cleared! Sector 0${cfg.num + 1} is now unlocked.`;
    }
    playTone(880, 0.25, "triangle", 0.15);
    levelCompleteOverlay.classList.add("active");
  }

  function togglePause() {
    if (state === "playing") {
      state = "paused";
      keys.up = keys.down = keys.left = keys.right = false;
      pauseOverlay.classList.add("active");
      btnPause.textContent = "▶️";
      if (audioCtx && audioCtx.state === "running") audioCtx.suspend();
    } else if (state === "paused") {
      state = "playing";
      pauseOverlay.classList.remove("active");
      btnPause.textContent = "⏸️";
      lastTime = 0;
      if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
    }
  }

  function goHome() {
    state = "home";
    gameScreen.classList.remove("active");
    pauseOverlay.classList.remove("active");
    levelCompleteOverlay.classList.remove("active");
    gameOverOverlay.classList.remove("active");
    homeScreen.classList.add("active");
    updateHUD();
  }

  function applyDamage() {
    if (state !== "playing" || drone.invulnTimer > 0) return;

    if (drone.shield) {
      drone.shield = false;
      drone.invulnTimer = 50;
      shakeTimer = 8;
      playTone(260, 0.2, "square", 0.12);
      spawnParticles(drone.x, drone.y, "#00ff9d", 18);
      updateHUD();
      return;
    }

    drone.health -= 1;
    drone.invulnTimer = 60;
    shakeTimer = 14;
    damageFlash = 0.45;
    playTone(180, 0.22, "sawtooth", 0.14);
    spawnParticles(drone.x, drone.y, "#ff2a85", 20);
    updateHUD();

    if (drone.health <= 0) {
      triggerGameOver();
    }
  }

  function triggerGameOver(reason = "SYSTEM CRASH") {
    state = "gameover";
    gameOverTitle.textContent = reason;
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
    btnCheckpoint.classList.toggle("hidden", !checkpointReached);
    updateHUD();
    gameOverOverlay.classList.add("active");
  }

  function respawnAtCheckpoint() {
    const cfg = LEVELS[currentLevel];
    gameOverOverlay.classList.remove("active");
    score = Math.floor(cfg.targetScore * 0.5);
    drone.health = 2;
    drone.invulnTimer = 60;
    drone.x = 160;
    drone.y = H / 2;
    drone.vx = 0;
    drone.vy = 0;
    battery = 75;
    obstacles = [];
    collectibles = [];
    finishLineX = null;
    state = "playing";
    updateHUD();
    playTone(620, 0.15, "triangle", 0.12);
  }

  btnPlay.addEventListener("click", startGame);
  btnCheckpoint.addEventListener("click", respawnAtCheckpoint);
  restartBtn.addEventListener("click", startGame);
  btnHudRestart.addEventListener("click", startGame);
  btnPauseRestart.addEventListener("click", startGame);
  btnPause.addEventListener("click", togglePause);
  btnResume.addEventListener("click", togglePause);
  btnHome.addEventListener("click", goHome);
  btnPauseHome.addEventListener("click", goHome);
  btnGameOverHome.addEventListener("click", goHome);
  levelCompleteHomeBtn.addEventListener("click", goHome);
  replayLevelBtn.addEventListener("click", startGame);
  nextLevelBtn.addEventListener("click", () => {
    const nextNum = LEVELS[currentLevel].num + 1;
    if (nextNum <= 5) {
      currentLevel = `level${nextNum}`;
      homeSectorLabel.textContent = LEVELS[currentLevel].label;
      refreshLevelCards();
      startGame();
    }
  });

  function activateDash() {
    if (state !== "playing" || drone.dashCooldown > 0) return;
    drone.dashTimer = 18; // ~0.3s phase dash
    drone.dashCooldown = 240; // 4s cooldown at 60fps
    drone.invulnTimer = Math.max(drone.invulnTimer, 22);
    drone.vx = Math.max(drone.vx, 4.5);
    playTone(760, 0.16, "sawtooth", 0.12);
    spawnParticles(drone.x, drone.y, "#00f0ff", 18);
  }

  // Input listeners
  window.addEventListener("keydown", (e) => {
    if (e.code === "KeyP") {
      if (state === "playing" || state === "paused") togglePause();
    }
    if (e.code === "Space") {
      if (state === "playing") {
        e.preventDefault();
        activateDash();
      } else if (state === "gameover") {
        startGame();
      }
    }
    if (e.code === "ArrowUp" || e.code === "KeyW") {
      if (state === "playing") e.preventDefault();
      keys.up = true;
    }
    if (e.code === "ArrowDown" || e.code === "KeyS") {
      if (state === "playing") e.preventDefault();
      keys.down = true;
    }
    if (e.code === "ArrowLeft" || e.code === "KeyA") keys.left = true;
    if (e.code === "ArrowRight" || e.code === "KeyD") keys.right = true;
  });

  window.addEventListener("keyup", (e) => {
    if (e.code === "ArrowUp" || e.code === "KeyW") keys.up = false;
    if (e.code === "ArrowDown" || e.code === "KeyS") keys.down = false;
    if (e.code === "ArrowLeft" || e.code === "KeyA") keys.left = false;
    if (e.code === "ArrowRight" || e.code === "KeyD") keys.right = false;
  });

  canvas.addEventListener("pointerdown", () => {
    if (state === "playing") keys.up = true;
  });
  window.addEventListener("pointerup", () => {
    keys.up = false;
  });

  // Mobile Touch Controls
  document.querySelectorAll(".touch-btn[data-dir]").forEach((btn) => {
    const dir = btn.dataset.dir;
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      keys[dir] = true;
    });
    const release = () => { keys[dir] = false; };
    btn.addEventListener("pointerup", release);
    btn.addEventListener("pointerleave", release);
    btn.addEventListener("pointercancel", release);
  });

  const touchDashBtn = document.getElementById("touchDashBtn");
  if (touchDashBtn) {
    touchDashBtn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      activateDash();
    });
  }

  function update(dt) {
    for (const b of bgBuildings) {
      b.x -= speed * b.speedFactor * dt;
      if (b.x + b.w < 0) {
        b.x = W + Math.random() * 40;
        b.h = 80 + Math.random() * 190;
      }
    }

    for (const c of bgClouds) {
      c.x -= speed * c.speedFactor * dt;
      if (c.x + c.r * 3 < 0) {
        c.x = W + 60;
        c.y = 45 + Math.random() * 180;
      }
    }

    if (state !== "playing") return;

    const cfg = LEVELS[currentLevel];
    frameCount++;
    elapsedSeconds += dt / 60;
    battery = Math.max(0, battery - (drone.dashTimer > 0 ? 0.09 : 0.022) * dt);
    if (battery <= 25 && !lowBatteryWarned) {
      lowBatteryWarned = true;
      playTone(320, 0.18, "square", 0.1);
    } else if (battery > 30) {
      lowBatteryWarned = false;
    }
    if (battery <= 0) {
      triggerGameOver("BATTERY DEPLETED");
      return;
    }
    score += 0.12 * dt;
    if (!checkpointReached && score >= cfg.targetScore * 0.5) {
      checkpointReached = true;
      checkpointBannerTimer = 110;
      playTone(780, 0.18, "triangle", 0.12);
    }
    if (checkpointBannerTimer > 0) checkpointBannerTimer = Math.max(0, checkpointBannerTimer - dt);
    if (score >= cfg.targetScore - 25 && finishLineX === null) {
      finishLineX = W + 60;
    }
    if (finishLineX !== null) {
      finishLineX -= speed * dt;
      if (finishLineX <= drone.x + drone.radius) {
        triggerLevelComplete();
        return;
      }
    }
    if (score >= cfg.targetScore && finishLineX === null) {
      triggerLevelComplete();
      return;
    }
    const dashBonus = drone.dashTimer > 0 ? 3.5 : 0;
    speed = Math.min(cfg.maxSpeed, cfg.baseSpeed + score * 0.004) + dashBonus;

    // Smooth 4-way acceleration & damping
    const accel = 0.65 * thrustMultiplier;
    const maxVel = 6.8 * thrustMultiplier;
    const friction = 0.88;

    if (keys.up) {
      drone.vy -= accel * dt;
      if (frameCount % 8 === 0) playTone(160, 0.04, "sine", 0.025);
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
    } else if (keys.down) {
      drone.vy += accel * dt;
    } else if (env.isDesert) {
      // Desert mountains & sand dunes
      ctx.fillStyle = "#5c2808";
      for (const b of bgBuildings) {
        ctx.beginPath();
        ctx.moveTo(b.x - 20, H);
        ctx.lineTo(b.x + b.w * 0.5, H - b.h * 0.85);
        ctx.lineTo(b.x + b.w + 20, H);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = "#92400e";
      ctx.fillRect(0, H - 28, W, 28);
      // Cacti silhouettes
      ctx.fillStyle = "#14532d";
      for (let i = 0; i < bgBuildings.length; i += 3) {
        const cx = bgBuildings[i].x + 12;
        ctx.fillRect(cx, H - 56, 6, 30);
        ctx.fillRect(cx - 6, H - 46, 6, 4);
        ctx.fillRect(cx + 6, H - 42, 6, 4);
      }
    } else if (env.isFinalSky) {
      // Floating islands & glowing portals
      for (let i = 0; i < bgBuildings.length; i += 2) {
        const b = bgBuildings[i];
        const iy = H - b.h * 0.9;
        ctx.fillStyle = "#1e1b4b";
        ctx.beginPath();
        ctx.roundRect(b.x, iy, b.w + 24, 18, 8);
        ctx.fill();
        ctx.fillStyle = "#00f0ff";
        ctx.fillRect(b.x + 6, iy, b.w + 12, 3);
      }
      // Glowing portal in the distance
      ctx.save();
      ctx.strokeStyle = "#c084fc";
      ctx.shadowColor = "#c084fc";
      ctx.shadowBlur = 18;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(W - 90, H / 2, 22, 48, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else {
      drone.vy *= Math.pow(friction, dt);
    }

    if (keys.left) {
      drone.vx -= accel * dt;
    } else if (keys.right) {
      drone.vx += accel * dt;
    } else if (env.isDesert) {
      // Desert mountains & sand dunes
      ctx.fillStyle = "#5c2808";
      for (const b of bgBuildings) {
        ctx.beginPath();
        ctx.moveTo(b.x - 20, H);
        ctx.lineTo(b.x + b.w * 0.5, H - b.h * 0.85);
        ctx.lineTo(b.x + b.w + 20, H);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = "#92400e";
      ctx.fillRect(0, H - 28, W, 28);
      // Cacti silhouettes
      ctx.fillStyle = "#14532d";
      for (let i = 0; i < bgBuildings.length; i += 3) {
        const cx = bgBuildings[i].x + 12;
        ctx.fillRect(cx, H - 56, 6, 30);
        ctx.fillRect(cx - 6, H - 46, 6, 4);
        ctx.fillRect(cx + 6, H - 42, 6, 4);
      }
    } else if (env.isFinalSky) {
      // Floating islands & glowing portals
      for (let i = 0; i < bgBuildings.length; i += 2) {
        const b = bgBuildings[i];
        const iy = H - b.h * 0.9;
        ctx.fillStyle = "#1e1b4b";
        ctx.beginPath();
        ctx.roundRect(b.x, iy, b.w + 24, 18, 8);
        ctx.fill();
        ctx.fillStyle = "#00f0ff";
        ctx.fillRect(b.x + 6, iy, b.w + 12, 3);
      }
      // Glowing portal in the distance
      ctx.save();
      ctx.strokeStyle = "#c084fc";
      ctx.shadowColor = "#c084fc";
      ctx.shadowBlur = 18;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(W - 90, H / 2, 22, 48, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else {
      drone.vx *= Math.pow(friction, dt);
    }

    // Stronger wind gusts in Mountain Flight (Level 2) & Desert Storm (Level 4)
    if (currentLevel === "level2") {
      const windX = Math.sin(frameCount * 0.03) * 0.14;
      const windY = Math.cos(frameCount * 0.045) * 0.08;
      drone.vx += windX * dt;
      drone.vy += windY * dt;
    } else if (currentLevel === "level4") {
      const windX = Math.sin(frameCount * 0.045) * 0.24 - 0.08;
      const windY = Math.cos(frameCount * 0.06) * 0.16;
      drone.vx += windX * dt;
      drone.vy += windY * dt;
    }

    drone.vx = Math.max(-maxVel, Math.min(maxVel, drone.vx));
    drone.vy = Math.max(-maxVel, Math.min(maxVel, drone.vy));

    drone.x += drone.vx * dt;
    drone.y += drone.vy * dt;

    // Canvas boundaries (walls)
    const padX = drone.radius + 8;
    const padY = drone.radius + 6;
    if (drone.x < padX) {
      drone.x = padX;
      drone.vx = 0;
    } else if (drone.x > W - 90) {
      drone.x = W - 90;
      drone.vx = 0;
    }
    if (drone.y < padY) {
      drone.y = padY;
      drone.vy = 2.5;
      applyDamage();
      if (state !== "playing") return;
    } else if (drone.y > H - padY) {
      drone.y = H - padY;
      drone.vy = -2.5;
      applyDamage();
      if (state !== "playing") return;
    }

    drone.tilt = drone.vy * 0.04 + drone.vx * 0.035;
    drone.rotorAngle += (drone.dashTimer > 0 ? 0.85 : 0.45) * dt;

    if (drone.invulnTimer > 0) drone.invulnTimer = Math.max(0, drone.invulnTimer - dt);
    if (drone.dashTimer > 0) drone.dashTimer = Math.max(0, drone.dashTimer - dt);
    if (drone.dashCooldown > 0) drone.dashCooldown = Math.max(0, drone.dashCooldown - dt);
    if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);
    if (damageFlash > 0) damageFlash = Math.max(0, damageFlash - 0.03 * dt);
    if (levelFade > 0) levelFade = Math.max(0, levelFade - 0.035 * dt);

    const spawnInterval = Math.max(54, Math.floor(110 - speed * 5));
    if (frameCount % spawnInterval === 0) spawnObstacle();

    for (let i = obstacles.length - 1; i >= 0; i--) {
      const ob = obstacles[i];
      ob.x -= speed * dt;
      const r = drone.radius - 3;
      let hit = false;

      if (ob.kind === "gate") {
        if (ob.oscillate) {
          ob.oscPhase += 0.04 * dt;
          ob.gapY += Math.sin(ob.oscPhase) * 1.3 * dt;
        }
        if (!ob.passed && ob.x + ob.w < drone.x) {
          ob.passed = true;
          score += 10;
          playTone(660, 0.07, "sine", 0.08);
        }
        const hitX = drone.x + r > ob.x && drone.x - r < ob.x + ob.w;
        const hitTop = drone.y - r < ob.gapY;
        const hitBottom = drone.y + r > ob.gapY + ob.gapHeight;
        hit = hitX && (hitTop || hitBottom);
      } else if (ob.kind === "rotator") {
        ob.angle += ob.rotSpeed * dt;
        if (!ob.passed && ob.x < drone.x) {
          ob.passed = true;
          score += 12;
        }
        // Distance from drone to rotating bar segment
        const dx = Math.cos(ob.angle) * ob.length;
        const dy = Math.sin(ob.angle) * ob.length;
        const ax = ob.x - dx, ay = ob.y - dy;
        const bx = ob.x + dx, by = ob.y + dy;
        const abx = bx - ax, aby = by - ay;
        const t = Math.max(0, Math.min(1, ((drone.x - ax) * abx + (drone.y - ay) * aby) / (abx * abx + aby * aby)));
        const cx = ax + t * abx, cy = ay + t * aby;
        hit = Math.hypot(drone.x - cx, drone.y - cy) < r + 6;
      } else if (ob.kind === "platform") {
        ob.y += ob.vy * dt;
        if (ob.y < 50 || ob.y + ob.h > H - 50) ob.vy *= -1;
        if (!ob.passed && ob.x + ob.w < drone.x) {
          ob.passed = true;
          score += 10;
        }
        hit = drone.x + r > ob.x && drone.x - r < ob.x + ob.w &&
              drone.y + r > ob.y && drone.y - r < ob.y + ob.h;
      } else if (ob.kind === "traffic") {
        ob.x -= ob.vx * dt;
        if (!ob.passed && ob.x + ob.w < drone.x) {
          ob.passed = true;
          score += 15;
        }
        hit = drone.x + r > ob.x && drone.x - r < ob.x + ob.w &&
              drone.y + r > ob.y && drone.y - r < ob.y + ob.h;
      } else if (ob.kind === "electric") {
        ob.pulse += 0.16 * dt;
        if (!ob.passed && ob.x < drone.x) {
          ob.passed = true;
          score += 12;
        }
        hit = Math.hypot(drone.x - ob.x, drone.y - ob.y) < r + ob.r - 2;
      }

      if (hit) {
        applyDamage();
        if (state !== "playing") return;
      }

      if (ob.x < -120) obstacles.splice(i, 1);
    }

    for (let i = collectibles.length - 1; i >= 0; i--) {
      const c = collectibles[i];
      c.x -= speed * dt;
      c.pulse += 0.1 * dt;

      if (Math.hypot(drone.x - c.x, drone.y - c.y) < drone.radius + c.r) {
        if (c.type === "ring") {
          drone.shield = true;
          score += 50;
          playTone(880, 0.18, "triangle", 0.14);
          spawnParticles(c.x, c.y, "#00f0ff", 16);
        } else if (c.type === "battery") {
          battery = Math.min(100, battery + 30);
          score += 15;
          playTone(740, 0.14, "sine", 0.12);
          spawnParticles(c.x, c.y, "#00ff9d", 14);
        } else if (env.isDesert) {
      // Desert mountains & sand dunes
      ctx.fillStyle = "#5c2808";
      for (const b of bgBuildings) {
        ctx.beginPath();
        ctx.moveTo(b.x - 20, H);
        ctx.lineTo(b.x + b.w * 0.5, H - b.h * 0.85);
        ctx.lineTo(b.x + b.w + 20, H);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = "#92400e";
      ctx.fillRect(0, H - 28, W, 28);
      // Cacti silhouettes
      ctx.fillStyle = "#14532d";
      for (let i = 0; i < bgBuildings.length; i += 3) {
        const cx = bgBuildings[i].x + 12;
        ctx.fillRect(cx, H - 56, 6, 30);
        ctx.fillRect(cx - 6, H - 46, 6, 4);
        ctx.fillRect(cx + 6, H - 42, 6, 4);
      }
    } else if (env.isFinalSky) {
      // Floating islands & glowing portals
      for (let i = 0; i < bgBuildings.length; i += 2) {
        const b = bgBuildings[i];
        const iy = H - b.h * 0.9;
        ctx.fillStyle = "#1e1b4b";
        ctx.beginPath();
        ctx.roundRect(b.x, iy, b.w + 24, 18, 8);
        ctx.fill();
        ctx.fillStyle = "#00f0ff";
        ctx.fillRect(b.x + 6, iy, b.w + 12, 3);
      }
      // Glowing portal in the distance
      ctx.save();
      ctx.strokeStyle = "#c084fc";
      ctx.shadowColor = "#c084fc";
      ctx.shadowBlur = 18;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(W - 90, H / 2, 22, 48, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else {
          coins += 1;
          battery = Math.min(100, battery + 8);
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
    ctx.save();

    if (shakeTimer > 0) {
      const mag = (shakeTimer / 14) * 6;
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    const env = LEVELS[currentLevel].env;
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, env.skyTop);
    grad.addColorStop(1, env.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    if (env.isMountain) {
      // Snow-capped mountain cliffs & drifting mist
      ctx.fillStyle = env.building;
      for (const b of bgBuildings) {
        ctx.beginPath();
        ctx.moveTo(b.x - 15, H);
        ctx.lineTo(b.x + b.w * 0.5, H - b.h);
        ctx.lineTo(b.x + b.w + 15, H);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "rgba(241, 245, 249, 0.7)";
        ctx.beginPath();
        ctx.moveTo(b.x + b.w * 0.5, H - b.h);
        ctx.lineTo(b.x + b.w * 0.35, H - b.h + 26);
        ctx.lineTo(b.x + b.w * 0.65, H - b.h + 26);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = env.building;
      }
      ctx.fillStyle = "rgba(226, 232, 240, 0.55)";
      for (const c of bgClouds) {
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.arc(c.x + c.r * 0.8, c.y - 8, c.r * 0.85, 0, Math.PI * 2);
        ctx.arc(c.x + c.r * 1.6, c.y, c.r * 0.75, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (env.isDesert) {
      // Desert mountains, sand dunes, cacti & blowing sand
      ctx.fillStyle = "#5c2808";
      for (const b of bgBuildings) {
        ctx.beginPath();
        ctx.moveTo(b.x - 20, H);
        ctx.lineTo(b.x + b.w * 0.5, H - b.h * 0.85);
        ctx.lineTo(b.x + b.w + 20, H);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = "#92400e";
      ctx.fillRect(0, H - 28, W, 28);
      ctx.fillStyle = "#14532d";
      for (let i = 0; i < bgBuildings.length; i += 3) {
        const cx = bgBuildings[i].x + 12;
        ctx.fillRect(cx, H - 56, 6, 30);
        ctx.fillRect(cx - 6, H - 46, 6, 4);
        ctx.fillRect(cx + 6, H - 42, 6, 4);
      }
      ctx.fillStyle = "rgba(253, 224, 71, 0.35)";
      for (let s = 0; s < 14; s++) {
        const sx = (W - ((frameCount * 5 + s * 73) % (W + 40)));
        const sy = (s * 41) % H;
        ctx.fillRect(sx, sy, 14, 2);
      }
    } else if (env.isFinalSky) {
      // Twinkling stars, floating islands & pulsing portal
      ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
      for (let s = 0; s < 22; s++) {
        const sx = (s * 97) % W;
        const sy = (s * 53) % (H - 120);
        const sr = 1 + Math.sin(frameCount * 0.08 + s) * 0.8;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(0.5, sr), 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < bgBuildings.length; i += 2) {
        const b = bgBuildings[i];
        const iy = H - b.h * 0.9 + Math.sin(frameCount * 0.03 + i) * 4;
        ctx.fillStyle = "#1e1b4b";
        ctx.beginPath();
        ctx.roundRect(b.x, iy, b.w + 24, 18, 8);
        ctx.fill();
        ctx.fillStyle = "#00f0ff";
        ctx.fillRect(b.x + 6, iy, b.w + 12, 3);
      }
      ctx.save();
      ctx.strokeStyle = "#c084fc";
      ctx.shadowColor = "#c084fc";
      ctx.shadowBlur = 18 + Math.sin(frameCount * 0.08) * 6;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(W - 90, H / 2, 22, 48, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else {
      if (env.isDay) {
        // Warm sun + rolling green hills + floating clouds
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.arc(W - 110, 85, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
        for (const c of bgClouds) {
          ctx.beginPath();
          ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
          ctx.arc(c.x + c.r * 0.8, c.y - 8, c.r * 0.85, 0, Math.PI * 2);
          ctx.arc(c.x + c.r * 1.6, c.y, c.r * 0.75, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "#22c55e";
        ctx.fillRect(0, H - 22, W, 22);
      } else {
        ctx.fillStyle = env.building;
        for (const b of bgBuildings) {
          ctx.fillRect(b.x, H - b.h, b.w, b.h);
          if (env.isNeonCity) {
            ctx.fillStyle = "rgba(0, 240, 255, 0.25)";
            ctx.fillRect(b.x + 6, H - b.h + 12, b.w - 12, 4);
            ctx.fillStyle = "rgba(255, 42, 133, 0.25)";
            ctx.fillRect(b.x + 6, H - b.h + 26, b.w - 12, 4);
            ctx.fillStyle = env.building;
          }
        }
        if (env.isNeonCity) {
          ctx.fillStyle = "rgba(0, 240, 255, 0.35)";
          ctx.fillRect(0, H - 8, W, 8);
        }
      }
    }

    for (const ob of obstacles) {
      if (ob.kind === "gate") {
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
      } else if (ob.kind === "rotator") {
        ctx.save();
        ctx.translate(ob.x, ob.y);
        ctx.rotate(ob.angle);
        ctx.shadowColor = "#ff2a85";
        ctx.shadowBlur = 12;
        ctx.strokeStyle = "#ff2a85";
        ctx.lineWidth = 10;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-ob.length, 0);
        ctx.lineTo(ob.length, 0);
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (ob.kind === "platform") {
        ctx.save();
        ctx.fillStyle = "#162447";
        ctx.strokeStyle = "#00f0ff";
        ctx.lineWidth = 2;
        ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
        ctx.strokeRect(ob.x, ob.y, ob.w, ob.h);
        ctx.restore();
      } else if (ob.kind === "traffic") {
        ctx.save();
        ctx.fillStyle = "#1f1038";
        ctx.strokeStyle = "#00f0ff";
        ctx.lineWidth = 2;
        ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
        ctx.strokeRect(ob.x, ob.y, ob.w, ob.h);
        ctx.fillStyle = "#ff2a85";
        ctx.fillRect(ob.x + ob.w - 8, ob.y + 5, 6, ob.h - 10);
        ctx.restore();
      } else if (ob.kind === "electric") {
        const pr = ob.r + Math.sin(ob.pulse) * 3;
        ctx.save();
        ctx.shadowColor = "#ffb800";
        ctx.shadowBlur = 16;
        ctx.strokeStyle = "#ffb800";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(ob.x, ob.y, pr, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "rgba(255, 184, 0, 0.35)";
        ctx.fill();
        ctx.restore();
      }
    }

    for (const c of collectibles) {
      const pulseR = c.r + Math.sin(c.pulse) * 2;
      ctx.save();
      if (c.type === "ring") {
        ctx.strokeStyle = "#00f0ff";
        ctx.lineWidth = 3.5;
        ctx.shadowColor = "#00f0ff";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(c.x, c.y, pulseR, 0, Math.PI * 2);
        ctx.stroke();
      } else if (c.type === "battery") {
        ctx.fillStyle = "#00ff9d";
        ctx.shadowColor = "#00ff9d";
        ctx.shadowBlur = 10;
        ctx.fillRect(c.x - 8, c.y - 11, 16, 22);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(c.x - 4, c.y - 14, 8, 3);
      } else if (env.isDesert) {
      // Desert mountains & sand dunes
      ctx.fillStyle = "#5c2808";
      for (const b of bgBuildings) {
        ctx.beginPath();
        ctx.moveTo(b.x - 20, H);
        ctx.lineTo(b.x + b.w * 0.5, H - b.h * 0.85);
        ctx.lineTo(b.x + b.w + 20, H);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = "#92400e";
      ctx.fillRect(0, H - 28, W, 28);
      // Cacti silhouettes
      ctx.fillStyle = "#14532d";
      for (let i = 0; i < bgBuildings.length; i += 3) {
        const cx = bgBuildings[i].x + 12;
        ctx.fillRect(cx, H - 56, 6, 30);
        ctx.fillRect(cx - 6, H - 46, 6, 4);
        ctx.fillRect(cx + 6, H - 42, 6, 4);
      }
    } else if (env.isFinalSky) {
      // Floating islands & glowing portals
      for (let i = 0; i < bgBuildings.length; i += 2) {
        const b = bgBuildings[i];
        const iy = H - b.h * 0.9;
        ctx.fillStyle = "#1e1b4b";
        ctx.beginPath();
        ctx.roundRect(b.x, iy, b.w + 24, 18, 8);
        ctx.fill();
        ctx.fillStyle = "#00f0ff";
        ctx.fillRect(b.x + 6, iy, b.w + 12, 3);
      }
      // Glowing portal in the distance
      ctx.save();
      ctx.strokeStyle = "#c084fc";
      ctx.shadowColor = "#c084fc";
      ctx.shadowBlur = 18;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(W - 90, H / 2, 22, 48, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else {
        ctx.beginPath();
        ctx.arc(c.x, c.y, pulseR, 0, Math.PI * 2);
        ctx.fillStyle = "#ffb800";
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.restore();
    }

    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (finishLineX !== null) {
      ctx.save();
      ctx.fillStyle = "rgba(0, 255, 157, 0.25)";
      ctx.fillRect(finishLineX - 8, 0, 16, H);
      ctx.strokeStyle = "#00ff9d";
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      ctx.moveTo(finishLineX, 0);
      ctx.lineTo(finishLineX, H);
      ctx.stroke();
      ctx.fillStyle = "#00ff9d";
      ctx.font = "bold 14px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("FINISH", finishLineX, 24);
      ctx.restore();
    }

    drawDrone();

    if (state === "playing" && currentLevel === "level1" && elapsedSeconds < 6) {
      ctx.save();
      ctx.fillStyle = "rgba(5, 8, 17, 0.65)";
      ctx.fillRect(W / 2 - 210, H - 46, 420, 30);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 13px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Use W A S D / Arrow Keys to fly • SPACE for Phase Dash", W / 2, H - 26);
      ctx.restore();
    }

    if (state === "playing" && checkpointBannerTimer > 0) {
      ctx.save();
      ctx.fillStyle = "#00ff9d";
      ctx.font = "bold 18px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("✓ CHECKPOINT REACHED", W / 2, 62);
      ctx.restore();
    }

    if (state === "playing" && battery <= 25 && Math.floor(frameCount / 18) % 2 === 0) {
      ctx.save();
      ctx.fillStyle = "#ff2a85";
      ctx.font = "bold 16px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("⚠ LOW BATTERY — COLLECT BATTERY PACKS", W / 2, 34);
      ctx.restore();
    }

    if (state === "playing" && currentLevel === "level4") {
      // Dust storm reduced visibility haze
      ctx.fillStyle = `rgba(217, 119, 6, ${0.18 + Math.sin(frameCount * 0.04) * 0.06})`;
      ctx.fillRect(0, 0, W, H);
    }

    if (state === "playing" && currentLevel === "level5" && score > 650) {
      // Final Boss-style Omega Core Guardian
      const bossY = H / 2 + Math.sin(frameCount * 0.05) * 120;
      ctx.save();
      ctx.fillStyle = "#3b0764";
      ctx.strokeStyle = "#ff2a85";
      ctx.lineWidth = 3;
      ctx.shadowColor = "#ff2a85";
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(W - 75, bossY, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffb800";
      ctx.beginPath();
      ctx.arc(W - 85, bossY, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (damageFlash > 0) {
      ctx.fillStyle = `rgba(255, 42, 133, ${damageFlash})`;
      ctx.fillRect(0, 0, W, H);
    }

    if (levelFade > 0) {
      ctx.fillStyle = `rgba(5, 8, 17, ${levelFade})`;
      ctx.fillRect(0, 0, W, H);
    }

    ctx.restore();
  }

  function loop(timestamp) {
    requestAnimationFrame(loop);
    if (!lastTime) lastTime = timestamp;
    const dt = Math.min(2, Math.max(0.016, (timestamp - lastTime) / 16.667));
    lastTime = timestamp;

    try {
      update(dt);
      draw();
    } catch (err) {
      console.error("Drone Dash loop error:", err);
    }
  }

  initBackground();
  requestAnimationFrame(loop);
})();
