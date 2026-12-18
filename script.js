"use strict";

/**
 * Nanon Birthday Page
 * - Confetti burst (canvas)
 * - Scroll reveal
 * - Cake: blow out the candle
 * - Photo fallback when an image is missing
 */

const CONFETTI_COLORS = ["#ff7eb6", "#b9a4ff", "#ffd86b", "#8fe3cf", "#a6dcff"];
const CONFETTI_FRAMES = 140;
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

/* ---------- Confetti ---------- */
const canvas = $("#confetti");
const ctx = canvas.getContext("2d");
let confettiRun = 0; // id of the active animation, so a new burst replaces the old one

function createPiece(width) {
  return {
    x: Math.random() * width,
    y: -20 - Math.random() * 300,
    speed: 2 + Math.random() * 4,
    drift: (Math.random() - 0.5) * 2,
    size: 5 + Math.random() * 6,
    color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    round: Math.random() > 0.6,
  };
}

function drawPiece(p) {
  ctx.fillStyle = p.color;
  ctx.beginPath();
  if (p.round) {
    ctx.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillRect(p.x, p.y, p.size, p.size * 1.5);
  }
}

function launchConfetti(count = 120) {
  if (prefersReducedMotion) return;

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const runId = ++confettiRun;
  const pieces = Array.from({ length: count }, () => createPiece(canvas.width));
  let frame = 0;

  function tick() {
    if (runId !== confettiRun) return; // a newer burst took over

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach((p) => {
      p.y += p.speed;
      p.x += p.drift;
      drawPiece(p);
    });

    if (++frame < CONFETTI_FRAMES) {
      requestAnimationFrame(tick);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  tick();
}

/* ---------- Scroll reveal ---------- */
function initReveal() {
  document.documentElement.classList.add("js");
  const items = $$(".reveal");

  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-in"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-in");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.15 });

  items.forEach((el) => observer.observe(el));
}

/* ---------- Photos: show a friendly frame if an image is missing ---------- */
function initPhotos() {
  $$("[data-photo]").forEach((figure) => {
    const img = $("img", figure);
    const markEmpty = () => figure.classList.add("is-empty");

    img.addEventListener("error", markEmpty);
    if (img.complete && img.naturalWidth === 0) markEmpty();
  });
}

/* ---------- Cake ---------- */
function initCake() {
  const cake = $("#cake");
  const message = $("#wish-message");

  cake.addEventListener("click", () => {
    const blown = cake.classList.toggle("is-blown");
    cake.setAttribute("aria-pressed", String(blown));
    message.classList.toggle("is-visible", blown);

    if (blown) {
      message.textContent = "Wish made! May your year sparkle with happiness. ✨";
      launchConfetti(160);
    }
  });
}

/* ---------- Buttons ---------- */
function initButtons() {
  $("#open-surprise").addEventListener("click", () => {
    $("#wish").scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
    launchConfetti(120);
  });

  $("#replay").addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    $("#cake").classList.remove("is-blown");
    $("#wish-message").classList.remove("is-visible");
    launchConfetti(120);
  });
}

/* ---------- Init ---------- */
initReveal();
initPhotos();
initCake();
initButtons();
launchConfetti(90); // a little welcome burst on load
