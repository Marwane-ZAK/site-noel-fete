const stars = document.getElementById("stars");
for (let i = 0; i < 100; i++) {
  let s = document.createElement("i");
  s.className = "star";
  s.style.left = Math.random() * 100 + "%";
  s.style.top = Math.random() * 65 + "%";
  s.style.animationDelay = Math.random() * 4 + "s";
  stars.appendChild(s);
}
function tick() {
  let now = new Date(),
    year = now.getFullYear(),
    target = new Date(year, 11, 25);
  if (now.getMonth() === 11 && now.getDate() === 25) {
    document.getElementById("message").textContent =
      "🎄 C’est Noël ! Profite de cette belle journée.";
    ["days", "hours", "minutes", "seconds"].forEach(
      (x) => (document.getElementById(x).textContent = "00"),
    );
    return;
  }
  if (now > target) target = new Date(year + 1, 11, 25);
  let n = Math.max(0, Math.ceil((target - now) / 1000));
  let vals = [
    Math.floor(n / 86400),
    Math.floor(n / 3600) % 24,
    Math.floor(n / 60) % 60,
    n % 60,
  ];
  ["days", "hours", "minutes", "seconds"].forEach(
    (x, i) =>
      (document.getElementById(x).textContent = String(vals[i]).padStart(
        2,
        "0",
      )),
  );
}
tick();
setInterval(tick, 1000);
const canvas = document.getElementById("snowCanvas"),
  ctx = canvas.getContext("2d");
let w,
  h,
  flakes = [];
function resize() {
  w = canvas.width = innerWidth;
  h = canvas.height = document.querySelector("main").offsetHeight;
}
resize();
addEventListener("resize", resize);
for (let i = 0; i < 95; i++)
  flakes.push({
    x: Math.random() * w,
    y: Math.random() * h,
    r: Math.random() * 2.1 + 0.5,
    v: Math.random() * 1.1 + 0.35,
  });
function draw() {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#ffffffbb";
  flakes.forEach((f) => {
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fill();
    f.y += f.v;
    f.x += Math.sin(f.y / 65) * 0.6;
    if (f.y > h) {
      f.y = -4;
      f.x = Math.random() * w;
    }
  });
  requestAnimationFrame(draw);
}
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) draw();

// Musiques intégrées. Ajouter ici un nom et une source audio pour modifier la liste permanente.
const playlist = [
  {
    name: "Jingle bells",
    src: "musiques/Jingle bells.mp3"
  },
  {
    name: "Carol of the Bells",
    src: "musiques/Carol of the Bells.mp3"
  },
  {
    name: "Jingle Bounce",
    src: "musiques/Jingle Bounce.mp3"
  },
  {
    name: "PXTA",
    src: "musiques/PXTA.mp3"
  },
  {
    name: "My Friend",
    src: "musiques/My Friend.mp3"
  },
];
const player = document.getElementById("carol"),
  control = document.getElementById("music"),
  select = document.getElementById("track"),
  status = document.getElementById("status");
function options() {
  select.replaceChildren();
  playlist.forEach((t, i) => select.add(new Option(t.name, String(i))));
}
options();
player.src = playlist[0].src;
function buttonState(on) {
  control.textContent = on ? "♫ Couper la musique" : "♫ Activer la musique";
  control.setAttribute("aria-pressed", String(on));
}
async function play() {
  try {
    await player.play();
    status.textContent = "";
    buttonState(true);
  } catch (e) {
    buttonState(false);
    status.textContent = "Lecture impossible. Essaie un autre morceau.";
  }
}
control.onclick = () => {
  if (!player.paused) {
    player.pause();
    buttonState(false);
  } else play();
};
select.onchange = () => {
  const wasPlaying = !player.paused;
  player.src = playlist[Number(select.value)].src;
  if (wasPlaying) play();
  else buttonState(false);
};
document.getElementById("files").onchange = function () {
  for (const file of this.files) {
    playlist.push({ name: file.name, src: URL.createObjectURL(file) });
  }
  options();
  status.textContent = "Musiques ajoutées pour cette visite.";
  this.value = "";
};
player.addEventListener("error", () => {
  buttonState(false);
  status.textContent = "Format audio non pris en charge.";
});

// Fête de Noël : feux d'artifice, cadeau et aperçu.
const fireCanvas = document.getElementById("fireworks");
const fireCtx = fireCanvas.getContext("2d");
const giftDialog = document.getElementById("giftDialog");
const giftButton = document.getElementById("openGift");
// Repères relevés dans la piste audio, en secondes.
// La deuxième valeur règle la taille de chaque explosion.
const fireCues = [
  [0.02,1.1], [0.52,0.55], [1.42,0.55], [1.92,0.55],
  [3.15,1.2], [4.87,1.1], [5.41,1.3], [5.76,0.6],
  [7.08,1.0], [8.52,1.2]
];
let particles = [], nextCue = 0, previousFrame = 0;
let fireRunning = false, fireStartTime = 0;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
function resizeFire() {
  fireCanvas.width = document.querySelector("main").clientWidth;
  fireCanvas.height = document.querySelector("main").offsetHeight;
}
resizeFire();
addEventListener("resize", resizeFire);
function burst(strength) {
  const x = fireCanvas.width * (0.12 + Math.random() * 0.76);
  const y = fireCanvas.height * (0.10 + Math.random() * 0.32);
  const color = ["#ffd477","#ff718f","#8ae8ff","#d7a5ff"][Math.floor(Math.random()*4)];
  for (let i=0;i<Math.floor(65*strength);i++) {
    const angle = Math.random()*Math.PI*2;
    const speed = (45+Math.random()*145)*strength;
    particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
      life:0.8+Math.random()*0.9,color});
  }
}
function animateFire(ms) {
  const dt = previousFrame ? Math.min((ms-previousFrame)/1000,0.05) : 0;
  previousFrame = ms;
  fireCtx.clearRect(0,0,fireCanvas.width,fireCanvas.height);
  // L'horloge audio commande les explosions quand le son joue.
  // Si le son est bloqué, une horloge locale anime le décor.
  const elapsed = !fireRecording.paused ? fireRecording.currentTime : (ms-fireStartTime)/1000;
  while (nextCue < fireCues.length && elapsed >= fireCues[nextCue][0]) {
    burst(fireCues[nextCue][1]);
    nextCue++;
  }
  particles = particles.filter(p => p.life>0);
  for (const p of particles) {
    p.x += p.vx*dt; p.y += p.vy*dt; p.vy += 65*dt; p.life -= dt;
    fireCtx.globalAlpha = Math.min(1,p.life*1.5);
    fireCtx.fillStyle = p.color;
    fireCtx.beginPath(); fireCtx.arc(p.x,p.y,2.3,0,Math.PI*2); fireCtx.fill();
  }
  fireCtx.globalAlpha = 1;
  if (nextCue < fireCues.length || particles.length) requestAnimationFrame(animateFire);
  else { fireRunning = false; previousFrame = 0; }
}
function beginVisuals() {
  if (reducedMotion) return;
  nextCue = 0; particles = []; fireStartTime = performance.now();
  if (!fireRunning) { fireRunning = true; requestAnimationFrame(animateFire); }
}
function celebrate() {
  beginVisuals();
  startFireSound();
}
function showGift() {
  if (!giftDialog.open) giftDialog.showModal();
}
document.getElementById("previewParty").onclick = () => {
  celebrate(); showGift();
};
giftButton.onclick = () => { celebrate(); showGift(); };
document.getElementById("closeGift").onclick = () => giftDialog.close();
// Le clic autorise la lecture dans les navigateurs qui bloquent le son automatique.


// Son des feux : un bruit bref et grave, suivi de petites étincelles.
// Le navigateur peut demander un premier clic avant d'autoriser le son.
// Piste audio extraite de la vidéo.
const fireRecording = new Audio("firework.m4a");
fireRecording.preload = "auto";
fireRecording.volume = 0.65;
const soundButton = document.getElementById("enableFireSound");
function startFireSound() {
  if (!fireRecording.paused) return;
  fireRecording.currentTime = 0;
  fireRecording.play().then(() => {
    soundButton.hidden = true;
  }).catch(() => {
    soundButton.hidden = false;
  });
}
// Recaler le décor sur le démarrage effectif du son.
fireRecording.addEventListener("playing", () => {
  soundButton.hidden = true;
  beginVisuals();
});
soundButton.onclick = () => celebrate();
fireRecording.addEventListener("error", () => {
  soundButton.hidden = false;
  soundButton.textContent = "🔊 Son indisponible";
});
let christmasShown = "";
function checkChristmas() {
  const now = new Date();
  const today = now.getMonth()===11 && now.getDate()===25;
  giftButton.hidden = !today;
  if (today && christmasShown !== String(now.getFullYear())) {
    christmasShown = String(now.getFullYear());
    celebrate();
  }
}
checkChristmas();
setInterval(checkChristmas,1000);

// Le cadeau révèle un vœu choisi au hasard.
const wishes = [
  "Que de nouvelles aventures lumineuses éclairent ton année.",
  "Que chaque petit bonheur devienne un grand souvenir.",
  "Que la chance et la douceur t’accompagnent chaque jour.",
  "Que tes projets prennent vie et que tes rêves grandissent.",
  "Que les rires et les belles rencontres remplissent ton année."
];
const wrappedGift = document.getElementById("wrappedGift");
const revealedGift = document.getElementById("revealedGift");
let lastWish = -1;
function resetGift() {
  wrappedGift.hidden = false;
  revealedGift.hidden = true;
}
giftDialog.addEventListener("close", resetGift);
document.getElementById("unwrapGift").onclick = () => {
  let choice;
  do { choice = Math.floor(Math.random()*wishes.length); } while(choice === lastWish);
  lastWish = choice;
  document.getElementById("surpriseWish").textContent = wishes[choice];
  wrappedGift.hidden = true;
  revealedGift.hidden = false;
  document.getElementById("giftTitle").textContent = "Joyeux Noël !";
  celebrate();
  document.getElementById("closeGift").focus();
};
// Au prochain passage, le paquet est de nouveau fermé.
giftDialog.addEventListener("close", () => {
  document.getElementById("giftTitle").textContent = "Un cadeau de Noël";
});

// La boule à neige peut être secouée plusieurs fois.
function shakeGlobe() {
  const snow = document.getElementById("globeSnow");
  snow.replaceChildren();
  if (reducedMotion) return;
  for (let i=0;i<32;i++) {
    const flake = document.createElement("i");
    const size = 2+Math.random()*3;
    flake.className = "globeFlake";
    flake.style.width = flake.style.height = size+"px";
    flake.style.left = (12+Math.random()*76)+"%";
    flake.style.top = (8+Math.random()*40)+"%";
    flake.style.setProperty("--duration",(1.5+Math.random()*2)+"s");
    flake.style.setProperty("--drift",(-18+Math.random()*36)+"px");
    snow.appendChild(flake);
  }
}
document.getElementById("shakeGlobe").onclick = shakeGlobe;
document.getElementById("unwrapGift").addEventListener("click",shakeGlobe);

