const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

const menuToggle = document.querySelector(".menu-toggle");
const menuClose = document.querySelector(".menu-close");
const mobileMenu = document.getElementById("mobile-menu");
const siteHeader = document.querySelector(".site-header");
const transitionLayer = document.querySelector(".section-transition");
const heroLights = document.querySelector(".hero-lights");

const setMenuState = (open) => {
  document.body.classList.toggle("menu-open", open);
  if (menuToggle) menuToggle.setAttribute("aria-expanded", String(open));
  if (mobileMenu) mobileMenu.setAttribute("aria-hidden", String(!open));
};

if (menuToggle) menuToggle.addEventListener("click", () => setMenuState(true));
if (menuClose) menuClose.addEventListener("click", () => setMenuState(false));
if (mobileMenu) {
  mobileMenu.addEventListener("click", (event) => {
    if (event.target === mobileMenu) setMenuState(false);
  });
}

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenuState(false);
});

let transitionTimer = null;
const SECTION_TRANSITION_MS = 1180;
const SECTION_TRANSITION_SCROLL_DELAY = 430;
const SCROLL_TRANSITION_COOLDOWN_MS = 900;
let lastScrollTransitionAt = 0;
let suppressScrollTriggeredTransitionUntil = 0;
let lastWheelDirection = null;

const playDirectionalSectionTransition = (direction) => {
  if (!transitionLayer) return;
  const resolvedDirection = direction === "up" ? "up" : "down";
  transitionLayer.classList.remove("play", "up", "down");
  transitionLayer.classList.add(resolvedDirection);
  void transitionLayer.offsetWidth;
  transitionLayer.classList.add("play");
  if (transitionTimer) clearTimeout(transitionTimer);
  transitionTimer = setTimeout(() => {
    transitionLayer.classList.remove("play", "up", "down");
  }, SECTION_TRANSITION_MS);
};

const revealItems = document.querySelectorAll(".reveal");
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);

revealItems.forEach((el, index) => {
  el.style.setProperty("--reveal-delay", `${Math.min(index * 60, 320)}ms`);
  revealObserver.observe(el);
});

window.addEventListener(
  "wheel",
  (event) => {
    if (Math.abs(event.deltaY) < 2) return;
    lastWheelDirection = event.deltaY > 0 ? "down" : "up";
  },
  { passive: true }
);

const topNavLinks = document.querySelectorAll(".nav-links a");
const mobileNavLinks = document.querySelectorAll(".mobile-menu-links a");
const trackedLinks = [...topNavLinks, ...mobileNavLinks];
const sections = Array.from(document.querySelectorAll("section[id]"));
const sectionOrder = sections.map((section) => section.id);
let activeSectionId = null;

const getSectionDirection = (prevId, nextId) => {
  const prevIndex = sectionOrder.indexOf(prevId);
  const nextIndex = sectionOrder.indexOf(nextId);
  if (prevIndex === -1 || nextIndex === -1) return "down";
  return nextIndex < prevIndex ? "up" : "down";
};

const navObserver = new IntersectionObserver(
  (entries) => {
    const visibleEntries = entries.filter((entry) => entry.isIntersecting);
    if (!visibleEntries.length) return;

    visibleEntries.sort((a, b) => b.intersectionRatio - a.intersectionRatio);
    const id = visibleEntries[0].target.getAttribute("id");
    if (!id) return;

    trackedLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
    });

    if (!activeSectionId) {
      activeSectionId = id;
      return;
    }

    if (id === activeSectionId) return;

    const now = Date.now();
    const direction = lastWheelDirection || getSectionDirection(activeSectionId, id);
    activeSectionId = id;
    lastWheelDirection = null;

    if (document.body.classList.contains("menu-open")) return;
    if (now < suppressScrollTriggeredTransitionUntil) return;
    if (now - lastScrollTransitionAt < SCROLL_TRANSITION_COOLDOWN_MS) return;

    playDirectionalSectionTransition(direction);
    lastScrollTransitionAt = now;
  },
  { threshold: [0.35, 0.55, 0.75] }
);

sections.forEach((section) => navObserver.observe(section));

const inPageLinks = document.querySelectorAll("a[href^='#']");
inPageLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const targetId = link.getAttribute("href");
    if (!targetId || targetId === "#" || targetId.length < 2) return;

    const targetEl = document.querySelector(targetId);
    if (!targetEl) return;

    event.preventDefault();

    const targetY = targetEl.getBoundingClientRect().top + window.scrollY;
    const direction = targetY < window.scrollY ? "up" : "down";

    setMenuState(false);
    suppressScrollTriggeredTransitionUntil = Date.now() + SECTION_TRANSITION_MS + 220;
    lastScrollTransitionAt = Date.now();
    lastWheelDirection = null;

    playDirectionalSectionTransition(direction);

    window.setTimeout(() => {
      targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }, SECTION_TRANSITION_SCROLL_DELAY);
  });
});

const handleScrollEffects = () => {
  const y = window.scrollY;
  if (siteHeader) siteHeader.classList.toggle("scrolled", y > 20);
  if (heroLights) {
    heroLights.style.transform = `translateY(${Math.min(y * 0.13, 80)}px)`;
    heroLights.style.opacity = `${Math.max(0.58, 1 - y / 1200)}`;
  }
};

window.addEventListener("scroll", handleScrollEffects, { passive: true });
handleScrollEffects();

const cursorWrap = document.querySelector(".target-cursor-wrapper");
const canUsePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

if (cursorWrap && canUsePointer) {
  document.body.classList.add("custom-cursor-enabled");

  let x = window.innerWidth / 2;
  let y = window.innerHeight / 2;
  let cx = x;
  let cy = y;

  const tick = () => {
    cx += (x - cx) * 0.28;
    cy += (y - cy) * 0.28;
    cursorWrap.style.transform = `translate(${cx}px, ${cy}px)`;
    requestAnimationFrame(tick);
  };

  window.addEventListener("mousemove", (event) => {
    x = event.clientX;
    y = event.clientY;
  });

  const interactiveNodes = document.querySelectorAll("a, button, .btn, .glass");
  interactiveNodes.forEach((node) => {
    node.addEventListener("mouseenter", () => document.body.classList.add("cursor-hover"));
    node.addEventListener("mouseleave", () => document.body.classList.remove("cursor-hover"));
  });

  tick();
}
