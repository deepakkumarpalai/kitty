const typingLine = document.getElementById("typing-line");
const introLinesBox = document.getElementById("intro-lines");
const proposalText = document.getElementById("proposal-text");
const proposalSubtext = document.getElementById("proposal-subtext");
const yesBtn = document.getElementById("yes-btn");
const noBtn = document.getElementById("no-btn");
const noMessage = document.getElementById("no-message");
const musicToggle = document.getElementById("music-toggle");
const celebration = document.getElementById("celebration");
const coupleScene = document.getElementById("couple-scene");
const stage3d = document.querySelector(".stage-3d");
const sceneCaption = document.getElementById("scene-caption");
const sceneHeartburst = document.getElementById("scene-heartburst");

const layerHearts = document.getElementById("hearts-3d");
const layerCrystals = document.getElementById("crystals-3d");
const layerPetals = document.getElementById("petals-3d");
const layerSparkles = document.getElementById("sparkles");
const layerButterflies = document.getElementById("butterflies");
const emojiRain = document.getElementById("emoji-rain");

const fireworksCanvas = document.getElementById("fireworks-canvas");
const confettiCanvas = document.getElementById("confetti-canvas");
const fwCtx = fireworksCanvas.getContext("2d");
const cfCtx = confettiCanvas.getContext("2d");

let viewportW = window.innerWidth;
let viewportH = window.innerHeight;
let noAttempts = 0;
let finalProposalShown = false;
let musicCtx = null;
let musicNodes = [];
let musicPlaying = false;
let fireworkBursts = [];
let confettiPieces = [];
let celebrationActive = false;
let animationTime = 0;
let coupleAnimationPlayed = false;

function resizeCanvases() {
  viewportW = window.innerWidth;
  viewportH = window.innerHeight;
  fireworksCanvas.width = viewportW;
  fireworksCanvas.height = viewportH;
  confettiCanvas.width = viewportW;
  confettiCanvas.height = viewportH;
}

window.addEventListener("resize", resizeCanvases);
resizeCanvases();

function createFloatItems(container, count, className, depth) {
  for (let i = 0; i < count; i += 1) {
    const holder = document.createElement("div");
    holder.className = "float-item";
    holder.dataset.z = (Math.random() * depth + 20).toFixed(1);
    holder.style.left = `${Math.random() * 100}%`;
    holder.style.top = `${Math.random() * 100}%`;
    holder.style.opacity = (Math.random() * 0.7 + 0.2).toFixed(2);
    holder.style.transform = `translate3d(0,0,${holder.dataset.z}px)`;

    const shape = document.createElement("div");
    shape.className = className;
    holder.appendChild(shape);
    container.appendChild(holder);
  }
}

createFloatItems(layerHearts, 26, "heart-shape", 180);
createFloatItems(layerCrystals, 18, "crystal", 220);
createFloatItems(layerPetals, 34, "petal-drop", 200);
createFloatItems(layerSparkles, 70, "spark", 130);
createFloatItems(layerButterflies, 12, "butterfly", 240);

function animateParticles() {
  animationTime += 0.01;

  const allFloat = document.querySelectorAll(".float-item");
  allFloat.forEach((el, idx) => {
    const speed = 0.3 + ((idx % 7) * 0.05);
    const driftX = Math.sin(animationTime * speed + idx) * (10 + (idx % 4) * 4);
    const driftY = Math.cos(animationTime * speed * 0.8 + idx * 0.5) * (12 + (idx % 5) * 3);
    const z = Number(el.dataset.z);
    const spin = (animationTime * 26 + idx * 13) % 360;
    el.style.transform = `translate3d(${driftX}px, ${driftY}px, ${z}px) rotate3d(1, 1, 0, ${spin}deg)`;
  });

  requestAnimationFrame(animateParticles);
}

animateParticles();

window.addEventListener("mousemove", (event) => {
  const x = event.clientX / viewportW;
  const y = event.clientY / viewportH;
  const mx = `${Math.round(x * 100)}%`;
  const my = `${Math.round(y * 100)}%`;
  document.documentElement.style.setProperty("--mx", mx);
  document.documentElement.style.setProperty("--my", my);

  const journey = document.getElementById("journey");
  const proposal = document.getElementById("proposal-final");
  const tx = (x - 0.5) * 12;
  const ty = (y - 0.5) * 10;
  journey.style.transform = `rotateY(${tx}deg) rotateX(${-ty}deg)`;
  proposal.style.transform = `rotateY(${tx * 0.6}deg) rotateX(${-ty * 0.6}deg)`;
});

const introTyping = [
  "Hi Kitty ❤️",
  "This message is from Deepak..."
];

const romanticLines = [
  "You are the most beautiful part of my life.",
  "Every moment with you feels magical.",
  "My heart beats only for you."
];

async function typeText(el, text, speed = 60) {
  el.textContent = "";
  for (let i = 0; i < text.length; i += 1) {
    el.textContent += text[i];
    await new Promise((resolve) => setTimeout(resolve, speed));
  }
}

async function runIntro() {
  for (const line of introTyping) {
    await typeText(typingLine, line, 70);
    await new Promise((resolve) => setTimeout(resolve, 650));
  }

  typingLine.style.borderRight = "none";

  for (const line of romanticLines) {
    const p = document.createElement("p");
    p.className = "intro-line";
    p.textContent = line;
    introLinesBox.appendChild(p);
    requestAnimationFrame(() => p.classList.add("visible"));
    await new Promise((resolve) => setTimeout(resolve, 900));
  }
}

runIntro();

const sceneObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("active");
      }
    });
  },
  { threshold: 0.25 }
);

document.querySelectorAll(".card").forEach((card) => sceneObserver.observe(card));

const finalObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !finalProposalShown) {
        finalProposalShown = true;
        proposalText.classList.add("reveal");
        typeText(proposalSubtext, "From my soul to yours... forever?", 55);
      }
    });
  },
  { threshold: 0.45 }
);

finalObserver.observe(document.getElementById("proposal-final"));

const coupleObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !coupleAnimationPlayed) {
        coupleAnimationPlayed = true;
        playCoupleScene();
      }
    });
  },
  { threshold: 0.5 }
);

if (coupleScene) {
  coupleObserver.observe(coupleScene);
}

function sceneWait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function burstSceneHearts(count = 16) {
  for (let i = 0; i < count; i += 1) {
    const heart = document.createElement("span");
    heart.className = "scene-heart";
    heart.textContent = i % 3 === 0 ? "💖" : "❤️";
    heart.style.left = `${45 + Math.random() * 20}%`;
    heart.style.bottom = `${28 + Math.random() * 24}%`;
    heart.style.setProperty("--x", `${(Math.random() - 0.5) * 180}px`);
    heart.style.animationDelay = `${Math.random() * 0.35}s`;
    sceneHeartburst.appendChild(heart);
    setTimeout(() => heart.remove(), 1900);
  }
}

async function playCoupleScene() {
  if (!stage3d || !sceneCaption) return;
  stage3d.classList.add("play");
  sceneCaption.textContent = "Deepak is walking toward Kitty...";

  await sceneWait(3600);
  stage3d.classList.add("kneel");
  sceneCaption.textContent = "He kneels down with love in his eyes...";

  await sceneWait(1100);
  stage3d.classList.add("propose");
  sceneCaption.textContent = "Kitty... will you marry me? 💍";

  burstSceneHearts(20);
  await sceneWait(1700);
  stage3d.classList.add("react");
  sceneCaption.textContent = "Her heart melts... the moment feels magical ✨";

  await sceneWait(1400);
  stage3d.classList.add("focus");
}

function moveNoButton() {
  const area = document.querySelector(".action-buttons").getBoundingClientRect();
  const maxX = Math.max(20, area.width - 120);
  const maxY = 80;
  const x = Math.random() * maxX - maxX / 2;
  const y = (Math.random() * maxY) - 20;

  noBtn.classList.add("flyaway");
  noBtn.style.transform = `translate(${x}px, ${y}px) rotate(${(Math.random() - 0.5) * 18}deg)`;
}

noBtn.addEventListener("mouseenter", moveNoButton);
noBtn.addEventListener("click", () => {
  noAttempts += 1;
  moveNoButton();

  if (noAttempts === 1) {
    noMessage.textContent = "Think once more 🥺";
  } else if (noAttempts === 2) {
    noMessage.textContent = "Are you really sure? 💔";
  } else {
    noMessage.textContent = "My heart only accepts Yes 💖";
    noBtn.style.opacity = "0";
    noBtn.style.pointerEvents = "none";
    setTimeout(() => noBtn.remove(), 450);
  }
});

yesBtn.addEventListener("click", () => {
  document.body.classList.add("celebrate");
  celebration.classList.remove("hidden");
  celebrationActive = true;
  noMessage.textContent = "";

  launchEmojiCelebration();
  spawnStars();
  initFireworks();
  initConfetti();
  playEmotionalShift();
});

function spawnStars() {
  for (let i = 0; i < 120; i += 1) {
    const star = document.createElement("div");
    star.className = "star";
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 100}%`;
    star.style.animationDelay = `${Math.random() * 2.4}s`;
    celebration.appendChild(star);
  }
}

function launchEmojiCelebration() {
  const emojis = ["❤️", "💖", "💍", "🥰", "🌹", "✨"];
  for (let i = 0; i < 80; i += 1) {
    const span = document.createElement("span");
    span.className = "float-item";
    span.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    span.style.left = `${Math.random() * 100}%`;
    span.style.top = `${Math.random() * 100}%`;
    span.style.fontSize = `${18 + Math.random() * 24}px`;
    span.style.opacity = "0.95";
    span.style.animation = `emojiFloat ${3 + Math.random() * 3}s ease-in-out infinite alternate`;
    emojiRain.appendChild(span);
  }
}

const emojiAnimStyle = document.createElement("style");
emojiAnimStyle.textContent = `
@keyframes emojiFloat {
  0% { transform: translate3d(0,0,0) rotate(0deg); }
  100% { transform: translate3d(${(Math.random() - 0.5) * 40}px,-80px,60px) rotate(20deg); }
}`;
document.head.appendChild(emojiAnimStyle);

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

function initFireworks() {
  fireworkBursts = [];
  for (let i = 0; i < 9; i += 1) {
    setTimeout(() => createBurst(), i * 420);
  }
}

function createBurst() {
  const x = randomBetween(viewportW * 0.15, viewportW * 0.85);
  const y = randomBetween(viewportH * 0.12, viewportH * 0.55);
  const colors = ["#ff3f93", "#ffd871", "#a896ff", "#ff8bc8", "#9efbff"];
  const particles = Array.from({ length: 72 }).map(() => ({
    x,
    y,
    vx: Math.cos(randomBetween(0, Math.PI * 2)) * randomBetween(1.5, 5.2),
    vy: Math.sin(randomBetween(0, Math.PI * 2)) * randomBetween(1.5, 5.2),
    life: randomBetween(45, 80),
    color: colors[Math.floor(Math.random() * colors.length)]
  }));
  fireworkBursts.push(particles);
}

function drawFireworks() {
  fwCtx.clearRect(0, 0, viewportW, viewportH);
  fireworkBursts = fireworkBursts.filter((burst) => burst.length > 0);

  fireworkBursts.forEach((burst) => {
    for (let i = burst.length - 1; i >= 0; i -= 1) {
      const p = burst[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.02;
      p.life -= 1;
      if (p.life <= 0) {
        burst.splice(i, 1);
        continue;
      }
      fwCtx.beginPath();
      fwCtx.fillStyle = p.color;
      fwCtx.shadowColor = p.color;
      fwCtx.shadowBlur = 10;
      fwCtx.arc(p.x, p.y, 2.1, 0, Math.PI * 2);
      fwCtx.fill();
    }
  });

  if (celebrationActive && Math.random() < 0.03) createBurst();
}

function initConfetti() {
  confettiPieces = Array.from({ length: 260 }).map(() => ({
    x: randomBetween(0, viewportW),
    y: randomBetween(-viewportH, 0),
    vy: randomBetween(1.2, 4.2),
    vx: randomBetween(-1.1, 1.1),
    size: randomBetween(4, 9),
    rot: randomBetween(0, 360),
    vr: randomBetween(-3, 3),
    color: ["#ff6cb1", "#ffd971", "#8fe8ff", "#d6a1ff"][Math.floor(Math.random() * 4)]
  }));
}

function drawConfetti() {
  cfCtx.clearRect(0, 0, viewportW, viewportH);
  confettiPieces.forEach((c) => {
    c.x += c.vx;
    c.y += c.vy;
    c.rot += c.vr;
    if (c.y > viewportH + 20) {
      c.y = -20;
      c.x = randomBetween(0, viewportW);
    }
    cfCtx.save();
    cfCtx.translate(c.x, c.y);
    cfCtx.rotate((c.rot * Math.PI) / 180);
    cfCtx.fillStyle = c.color;
    cfCtx.fillRect(-c.size / 2, -c.size / 2, c.size, c.size * 0.66);
    cfCtx.restore();
  });
}

function loopCelebration() {
  drawFireworks();
  drawConfetti();
  requestAnimationFrame(loopCelebration);
}

loopCelebration();

function initMusic() {
  if (musicCtx) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  musicCtx = new AudioContextClass();
  const master = musicCtx.createGain();
  master.gain.value = 0.06;
  master.connect(musicCtx.destination);

  const notes = [261.63, 329.63, 392.0, 493.88];
  notes.forEach((freq, idx) => {
    const osc = musicCtx.createOscillator();
    const gain = musicCtx.createGain();
    const lfo = musicCtx.createOscillator();
    const lfoGain = musicCtx.createGain();

    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.value = 0.0001;

    lfo.frequency.value = 0.07 + idx * 0.01;
    lfoGain.gain.value = 8 + idx;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    osc.connect(gain);
    gain.connect(master);
    osc.start();
    lfo.start();

    musicNodes.push({ osc, gain, lfo, lfoGain });
  });
}

function setMusicState(playing) {
  if (!musicCtx) return;
  const now = musicCtx.currentTime;
  musicNodes.forEach((node, idx) => {
    node.gain.gain.cancelScheduledValues(now);
    const base = playing ? 0.02 + idx * 0.01 : 0.0001;
    node.gain.gain.linearRampToValueAtTime(base, now + 0.6);
  });
}

async function toggleMusic() {
  initMusic();
  if (!musicCtx) return;
  if (musicCtx.state === "suspended") await musicCtx.resume();
  musicPlaying = !musicPlaying;
  setMusicState(musicPlaying);
  musicToggle.textContent = musicPlaying ? "Pause Music ❚❚" : "Play Music ♪";
}

musicToggle.addEventListener("click", toggleMusic);

function playEmotionalShift() {
  if (!musicCtx) {
    initMusic();
  }
  if (!musicCtx) return;
  musicPlaying = true;
  setMusicState(true);
  musicToggle.textContent = "Pause Music ❚❚";

  const now = musicCtx.currentTime;
  musicNodes.forEach((node, idx) => {
    node.osc.frequency.cancelScheduledValues(now);
    node.osc.frequency.linearRampToValueAtTime(node.osc.frequency.value * (1.04 + idx * 0.01), now + 2.2);
  });
}
