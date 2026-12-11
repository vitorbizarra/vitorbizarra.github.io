// ---------- Tema claro/escuro ----------
const root = document.documentElement;
const toggle = document.getElementById("themeToggle");
const label = toggle.querySelector(".theme-toggle__label");

function setLabel() {
  label.textContent = root.dataset.theme === "dark" ? "escuro" : "claro";
}

toggle.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem("theme", root.dataset.theme);
  setLabel();
});
setLabel();

// ---------- Relógio (horário de Brasília) ----------
const clock = document.getElementById("clock");
function tick() {
  clock.textContent = new Date().toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Sao_Paulo",
  });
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
    copyLabel.textContent = "copiado!";
    copyIcon.setAttribute("href", "#i-check");
  } catch {
    window.location.href = `mailto:${email}`;
  }
  setTimeout(() => {
    copyLabel.textContent = "copiar e-mail";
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

