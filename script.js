// ---------- Tema claro/escuro ----------
const root = document.documentElement;
const toggle = document.getElementById("themeToggle");
const label = toggle.querySelector(".theme-toggle__label");

function setLabel() {
  label.textContent = root.dataset.theme === "dark" ? "Escuro" : "Claro";
}

toggle.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem("theme", root.dataset.theme);
  setLabel();
  duckSay(root.dataset.theme === "dark" ? "Apagaram a luz! 🌙 Tudo bem, pato enxerga no escuro. Acho." : "Ai, meus olhos! ☀️");
});
setLabel();

// ---------- Relógio (horário de Brasília) ----------
const clock = document.getElementById("clock");
const nowDoing = document.getElementById("nowDoing");

// O que o Vitor provavelmente está fazendo neste horário
function guessActivity(hour) {
  if (hour < 6) return "Dormindo (ou debugando) 😴";
  if (hour < 9) return "Café primeiro, código depois ☕";
  if (hour < 12) return "Codando 💻";
  if (hour < 14) return "Almoçando 🍽️";
  if (hour < 18) return "Revisando PRs 🔍";
  if (hour < 21) return "Mexendo em projeto pessoal 🛠️";
  return "Só mais um commit 🌙";
}

function tick() {
  const time = new Date().toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Sao_Paulo",
  });
  clock.textContent = time;
  nowDoing.textContent = guessActivity(parseInt(time, 10));
}
tick();
setInterval(tick, 10_000);

// ---------- Copiar e-mail ----------
const copyBtn = document.getElementById("copyEmail");
const copyLabel = document.getElementById("copyLabel");
const copyIcon = document.querySelector("#copyIcon use");
copyBtn.addEventListener("click", async () => {
  const email = copyBtn.dataset.email;
  try {
    await navigator.clipboard.writeText(email);
    copyLabel.textContent = "Copiado!";
    copyIcon.setAttribute("href", "#i-check");
    duckSay("Copiado! Agora é só colar num e-mail bem bonito. 📬");
  } catch {
    window.location.href = `mailto:${email}`;
  }
  setTimeout(() => {
    copyLabel.textContent = "Copiar e-mail";
    copyIcon.setAttribute("href", "#i-copy");
  }, 2000);
});

// ---------- Ano no rodapé ----------
document.getElementById("year").textContent = new Date().getFullYear();

// ---------- Animação de entrada dos tiles ----------
const tiles = document.querySelectorAll(".tile, .section-title");
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        el.classList.add("is-visible");
        observer.unobserve(el);
        // Remove o estado de entrada para não interferir no hover
        setTimeout(() => {
          el.classList.remove("reveal", "is-visible");
          el.style.transitionDelay = "";
        }, 900);
      }
    });
  },
  { threshold: 0.12 }
);
tiles.forEach((el, i) => {
  el.classList.add("reveal");
  el.style.transitionDelay = `${(i % 6) * 50}ms`;
  observer.observe(el);
});

// ---------- Rolagem animada para as âncoras ----------
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const topbar = document.querySelector(".topbar");
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
let scrollAnimation = null;

function scrollToTarget(target) {
  const offset = target ? topbar.offsetHeight + 32 : 0;
  const destination = target
    ? Math.max(0, target.getBoundingClientRect().top + window.scrollY - offset)
    : 0;

  if (reduceMotion.matches) {
    window.scrollTo(0, destination);
    return;
  }

  cancelAnimationFrame(scrollAnimation);
  const start = window.scrollY;
  const distance = destination - start;
  // Duração proporcional à distância, entre 450ms e 1000ms
  const duration = Math.min(1000, Math.max(450, Math.abs(distance) * 0.5));
  const startTime = performance.now();

  function step(now) {
    const progress = Math.min(1, (now - startTime) / duration);
    window.scrollTo(0, start + distance * easeInOutCubic(progress));
    if (progress < 1) scrollAnimation = requestAnimationFrame(step);
  }
  scrollAnimation = requestAnimationFrame(step);
}

// Interrompe a animação se a pessoa rolar por conta própria
["wheel", "touchstart", "keydown"].forEach((evt) =>
  window.addEventListener(evt, () => cancelAnimationFrame(scrollAnimation), { passive: true })
);

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const hash = link.getAttribute("href");
    const target = hash === "#" ? null : document.querySelector(hash);
    if (hash !== "#" && !target) return;
    event.preventDefault();
    scrollToTarget(target);
    history.pushState(null, "", hash === "#" ? location.pathname : hash);
  });
});


// ---------- Mascote: pato de borracha ----------
const duckBtn = document.getElementById("duckBtn");
const duckBubble = document.getElementById("duckBubble");
const duckPupil = document.getElementById("duckPupil");
const duckSvg = duckBtn.querySelector("svg");

const duckJokes = [
  "Quack! Me explica o bug que eu escuto. Funciona, juro.",
  "Funciona na minha máquina. E eu nem tenho máquina.",
  "Não é bug, é feature não documentada.",
  "Sexta-feira às 18h? Deploy? Quack, não.",
  "Já tentou desligar e ligar de novo?",
  "Rodei o PHPStan em mim: nível 7 de fofura.",
  "O Vitor migrou 50 sites pro PHP 8.3. Eu fiquei na torcida.",
  "Busca de 9s pra 250ms. Eu ainda demoro 3s pra decidir se nado.",
  "git commit -m \"quack\"",
  "Meu Lighthouse é 100 em acessibilidade. Sou só um pato, mas sou inclusivo.",
  "Contrata ele. Eu vou junto, sem custo adicional.",
  "Já resolvi 100% dos bugs do Vitor só ouvindo. Ele só digitou.",
  "Pode clicar mais. Eu não tenho rate limit.",
];
let duckJokeIndex = Math.floor(Math.random() * duckJokes.length);
let duckTimer = null;

function duckSay(text, duration = 4500) {
  duckBubble.textContent = text;
  duckBubble.classList.add("is-visible");
  clearTimeout(duckTimer);
  duckTimer = setTimeout(() => duckBubble.classList.remove("is-visible"), duration);
}

function duckQuack() {
  duckBtn.classList.remove("is-quacking");
  void duckBtn.offsetWidth; // reinicia a animação
  duckBtn.classList.add("is-quacking");

  const quack = document.createElement("span");
  quack.className = "duck__quack";
  quack.textContent = "Quack!";
  quack.setAttribute("aria-hidden", "true");
  duckBtn.parentElement.appendChild(quack);
  quack.addEventListener("animationend", () => quack.remove());
  // Sem animação (reduzir movimento), remove depois de um tempo
  setTimeout(() => quack.remove(), 1000);
}

duckBtn.addEventListener("click", () => {
  duckQuack();
  duckJokeIndex = (duckJokeIndex + 1) % duckJokes.length;
  duckSay(duckJokes[duckJokeIndex]);
});

duckBtn.addEventListener("animationend", (e) => {
  if (e.animationName === "duck-squash") duckBtn.classList.remove("is-quacking");
});

// Os olhos seguem o cursor
window.addEventListener(
  "pointermove",
  (e) => {
    const rect = duckSvg.getBoundingClientRect();
    // O desenho está espelhado: o olho fica em 124 - 84 = 40 no eixo X
    const eyeX = rect.left + (40 / 124) * rect.width;
    const eyeY = rect.top + (36 / 112) * rect.height;
    const dx = e.clientX - eyeX;
    const dy = e.clientY - eyeY;
    const dist = Math.hypot(dx, dy) || 1;
    const move = Math.min(3, dist / 40);
    // X invertido por causa do espelhamento
    duckPupil.style.transform = `translate(${(-dx / dist) * move}px, ${(dy / dist) * move}px)`;
  },
  { passive: true }
);

// Cumprimenta na primeira visita da sessão
if (!sessionStorage.getItem("duckGreeted")) {
  setTimeout(() => {
    duckSay("Oi! Sou o pato de borracha oficial do Vitor. Me clica. 🦆", 6000);
    sessionStorage.setItem("duckGreeted", "1");
  }, 1800);
}

// ---------- Animações dos cards ao aparecer na tela ----------
function onVisible(el, callback, threshold = 0.4) {
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        io.disconnect();
        callback();
      }
    },
    { threshold }
  );
  io.observe(el);
}

// Números contando de 0 até o valor final
document.querySelectorAll("[data-count]").forEach((el) => {
  const target = Number(el.dataset.count);
  const suffix = el.dataset.suffix || "";
  if (reduceMotion.matches) return;
  el.textContent = `0${suffix}`;
  onVisible(el, () => {
    const duration = 1200;
    const start = performance.now();
    function frame(now) {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });
});

// Barras de antes/depois "apostando corrida"
document.querySelectorAll("[data-race]").forEach((el) => {
  onVisible(el, () => el.classList.add("is-racing"));
});

// Terminal digitando
const terminal = document.getElementById("terminal");
const terminalLive = terminal.querySelector(".terminal__live");
const terminalSteps = [
  ["whoami", "Vitor Bizarra · Fullstack Engineer"],
  ["cat linguagens.txt", "PHP  TypeScript  Python  Rust  C#"],
  ["ls ~/projetos", "perai-anota  tem-pe-aqui  tiny-deck  laravel-gtag  rubiks-solver"],
  ["echo $STATUS", "Aberto a novas oportunidades"],
];
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function runTerminal() {
  const cursor = document.createElement("span");
  cursor.className = "terminal__cursor";
  terminal.classList.add("is-typing");

  terminalLive.replaceChildren(cursor);
  for (const [command, output] of terminalSteps) {
    const prompt = document.createElement("span");
    prompt.className = "terminal__prompt";
    prompt.textContent = "$ ";
    terminalLive.insertBefore(prompt, cursor);
    const typed = document.createTextNode("");
    terminalLive.insertBefore(typed, cursor);
    await wait(400);
    for (const char of command) {
      typed.textContent += char;
      await wait(55 + Math.random() * 60);
    }
    await wait(300);
    terminalLive.insertBefore(document.createTextNode(`\n${output}\n`), cursor);
    await wait(700);
  }

  // Termina no prompt, com o cursor piscando, e não reescreve mais
  const lastPrompt = document.createElement("span");
  lastPrompt.className = "terminal__prompt";
  lastPrompt.textContent = "$ ";
  terminalLive.insertBefore(lastPrompt, cursor);
}

if (!reduceMotion.matches) onVisible(terminal, runTerminal, 0.3);
