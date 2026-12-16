"use strict";

/**
 * Datos de contacto del negocio. Modificá este objeto para actualizar
 * los enlaces de WhatsApp e Instagram de todas las secciones.
 */
const CONTACT = Object.freeze({
  whatsappNumber: "5493425439767",
  whatsappMessage:
    "¡Hola! Vi su página web y me gustaría solicitar un presupuesto para la colocación de césped brasilero.",
  instagramUrl: "https://www.instagram.com/cespedsantafe/",
});

document.documentElement.classList.add("js");

const motionReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
const mobileNav = window.matchMedia("(max-width: 949px)");
const mobileGallery = window.matchMedia("(max-width: 767px)");
const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
const floatButton = document.querySelector(".whatsapp-float");
const hero = document.querySelector(".hero");
const contact = document.getElementById("contacto");
const navLinks = Array.from(document.querySelectorAll(".main-nav .nav-link"));

/* Contacto y año automático */
const phone = CONTACT.whatsappNumber.replace(/[^0-9]/g, "");
const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(CONTACT.whatsappMessage)}`;

document.querySelectorAll("[data-whatsapp]").forEach((link) => {
  link.href = whatsappUrl;
});
document.querySelectorAll("[data-instagram]").forEach((link) => {
  link.href = CONTACT.instagramUrl;
});
document.getElementById("current-year").textContent = new Date().getFullYear();

/* Menú responsive */
function setMenu(open, restoreFocus = false) {
  const expanded = Boolean(open && mobileNav.matches);
  header.classList.toggle("is-open", expanded);
  document.body.classList.toggle("menu-open", expanded);
  menuToggle.setAttribute("aria-expanded", String(expanded));
  menuToggle.setAttribute(
    "aria-label",
    expanded ? "Cerrar menú" : "Abrir menú",
  );
  if (restoreFocus) menuToggle.focus();
}

menuToggle.addEventListener("click", () => {
  setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
});
mainNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    menuToggle.getAttribute("aria-expanded") === "true"
  ) {
    setMenu(false, true);
  }
});
document.addEventListener("click", (event) => {
  if (
    header.classList.contains("is-open") &&
    !event.composedPath().includes(header)
  ) {
    setMenu(false);
  }
});
mobileNav.addEventListener("change", () => setMenu(false));

/* Header, navegación activa y CTA flotante.
   Un solo listener de scroll y una actualización por frame. */
const sections = navLinks
  .map((link) => ({
    link,
    element: document.querySelector(link.hash),
  }))
  .filter(({ element }) => element);

let scrollScheduled = false;
let activeLink = null;
function updateScrollState() {
  scrollScheduled = false;

  /* Barra de progreso de lectura */

  const scrollMax = document.documentElement.scrollHeight - window.innerHeight;

  const scrollProgress =
    scrollMax > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollMax)) : 0;

  header.style.setProperty("--scroll-progress", scrollProgress);

  const threshold =
    header.offsetHeight + Math.min(130, window.innerHeight * 0.22);

  header.classList.toggle("is-scrolled", window.scrollY > 22);

  let current = sections[0];
  for (const item of sections) {
    if (item.element.getBoundingClientRect().top <= threshold) current = item;
  }
  if (
    Math.ceil(window.scrollY + window.innerHeight) >=
    document.documentElement.scrollHeight - 4
  ) {
    current = sections[sections.length - 1];
  }
  if (current && activeLink !== current.link) {
    navLinks.forEach((link) => {
      const active = link === current.link;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    activeLink = current.link;
  }
  const heroRect = hero.getBoundingClientRect();
  const heroBottom = heroRect.bottom;
  const contactTop = contact.getBoundingClientRect().top;

  /* Parallax cinematográfico del hero */
  const parallaxEnabled = !motionReduced.matches && !mobileNav.matches;

  const heroProgress = Math.min(
    1,
    Math.max(0, -heroRect.top / Math.max(heroRect.height, 1)),
  );

  const heroShift = parallaxEnabled ? Math.min(heroProgress * 18, 18) : 0;

  const heroShiftValue = `${heroShift.toFixed(2)}px`;

  if (hero.style.getPropertyValue("--hero-shift") !== heroShiftValue) {
    hero.style.setProperty("--hero-shift", heroShiftValue);
  }
  floatButton.classList.toggle(
    "is-visible",
    heroBottom < window.innerHeight * 0.38 &&
      contactTop > window.innerHeight * 0.78,
  );
}
function scheduleScrollUpdate() {
  if (!scrollScheduled) {
    scrollScheduled = true;
    requestAnimationFrame(updateScrollState);
  }
}
window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
window.addEventListener("resize", scheduleScrollUpdate, { passive: true });
updateScrollState();

/* FAQ: conserva la semántica nativa de <details> y <summary>. */
const faqs = Array.from(document.querySelectorAll(".faq-items details"));
faqs.forEach((faq) => {
  faq.addEventListener("toggle", () => {
    if (faq.open) {
      faqs.forEach((other) => {
        if (other !== faq && other.open) other.open = false;
      });
    }
  });
});

/* Galería móvil: desplazamiento manual, botones y estado de límites. */
const gallery = document.getElementById("project-grid");
const projectLinks = Array.from(gallery.querySelectorAll("[data-project]"));
const galleryPrev = document.querySelector(".gallery-prev");
const galleryNext = document.querySelector(".gallery-next");

function updateGalleryControls() {
  const lastPosition = gallery.scrollWidth - gallery.clientWidth;
  galleryPrev.disabled = gallery.scrollLeft <= 3;
  galleryNext.disabled = gallery.scrollLeft >= lastPosition - 3;
}
function moveGallery(direction) {
  const card = gallery.querySelector(".project-card");
  if (!card) return;
  const gap = parseFloat(getComputedStyle(gallery).columnGap) || 0;
  gallery.scrollBy({
    left: direction * (card.offsetWidth + gap),
    behavior: motionReduced.matches ? "instant" : "smooth",
  });
}
galleryPrev.addEventListener("click", () => moveGallery(-1));
galleryNext.addEventListener("click", () => moveGallery(1));
gallery.addEventListener("scroll", updateGalleryControls, { passive: true });
window.addEventListener("resize", updateGalleryControls, { passive: true });
mobileGallery.addEventListener("change", updateGalleryControls);
updateGalleryControls();

/* Lightbox nativo: mantiene foco, teclado, navegación y Escape.
   Si <dialog> no está disponible, los enlaces abren la foto original. */
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightbox-image");
const lightboxCaption = document.getElementById("lightbox-caption");
let currentProject = 0;
let previousFocus = null;

function showProject(index) {
  const total = projectLinks.length;
  currentProject = (index + total) % total;
  const project = projectLinks[currentProject];
  const preview = project.querySelector("img");
  lightboxImage.alt = preview.alt;
  lightboxImage.src = project.href;
  lightboxCaption.textContent = `${project.dataset.title} · ${currentProject + 1} de ${total}`;
  actualizarMiniaturas();
}

if (typeof lightbox.showModal === "function") {
  projectLinks.forEach((project, index) => {
    project.setAttribute("aria-haspopup", "dialog");
    project.addEventListener("click", (event) => {
      if (
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey ||
        event.button !== 0
      )
        return;
      event.preventDefault();
      previousFocus = project;
      showProject(index);
      lightbox.showModal();
      document.body.classList.add("lightbox-open");
    });
  });
  lightbox
    .querySelector(".lightbox-close")
    .addEventListener("click", () => lightbox.close());
  lightbox
    .querySelector(".lightbox-prev")
    .addEventListener("click", () => showProject(currentProject - 1));
  lightbox
    .querySelector(".lightbox-next")
    .addEventListener("click", () => showProject(currentProject + 1));
  lightbox.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showProject(currentProject - 1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      showProject(currentProject + 1);
    }
  });
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });
  lightbox.addEventListener("close", () => {
    document.body.classList.remove("lightbox-open");
    lightboxImage.removeAttribute("src");
    if (previousFocus instanceof HTMLElement)
      previousFocus.focus({ preventScroll: true });
  });
}

/* Animaciones de aparición progresivas: el contenido es visible sin JS,
   no hay animación si el usuario prefiere movimiento reducido. */
if ("IntersectionObserver" in window && !motionReduced.matches) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.remove("will-reveal");
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 },
  );
  document.querySelectorAll(".reveal").forEach((element) => {
    // No ocultar contenido que ya está en la pantalla al iniciar.
    if (element.getBoundingClientRect().top > window.innerHeight) {
      element.classList.add("will-reveal");
      observer.observe(element);
    }
  });
  motionReduced.addEventListener("change", (event) => {
    if (event.matches) {
      observer.disconnect();
      document
        .querySelectorAll(".will-reveal")
        .forEach((element) => element.classList.remove("will-reveal"));
    }
  });
}
/* ---------- Editorial Gallery Motion ---------- */

const projectCards = Array.from(gallery.querySelectorAll(".project-card"));

if ("IntersectionObserver" in window && !motionReduced.matches) {
  const projectObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.08) {
          revealProjectCard(entry.target);
        }
      });
    },
    {
      threshold: 0.08,
    },
  );

  function revealProjectCard(card, immediate = false) {
    card.classList.remove("is-project-pending");

    if (!immediate) {
      card.classList.add("is-project-revealed");
    }

    projectObserver.unobserve(card);
  }

  projectCards.forEach((card, index) => {
    /* Escalonamiento independiente por fila */

    const position = index < 2 ? index : index - 2;

    const delay = mobileGallery.matches ? 0 : position * 100;

    card.style.setProperty("--project-delay", `${delay}ms`);

    const rect = card.getBoundingClientRect();

    const outsideViewport =
      rect.top >= window.innerHeight ||
      rect.bottom <= 0 ||
      rect.left >= window.innerWidth ||
      rect.right <= 0;

    if (outsideViewport) {
      card.classList.add("is-project-pending");
      projectObserver.observe(card);
    }

    card.addEventListener("focusin", () => revealProjectCard(card, true), {
      once: true,
    });
  });

  motionReduced.addEventListener("change", (event) => {
    if (event.matches) {
      projectObserver.disconnect();

      projectCards.forEach((card) => {
        card.classList.remove("is-project-pending", "is-project-revealed");
      });
    }
  });
}
/* HERO — EFECTO DE PROFUNDIDAD INTERACTIVA */

const heroDepth = window.matchMedia(
  "(min-width: 950px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
);

if (hero) {
  let depthFrame = 0;
  let pointerX = 0;
  let pointerY = 0;

  hero.addEventListener(
    "pointermove",
    (event) => {
      if (!heroDepth.matches || event.pointerType !== "mouse") return;

      pointerX = event.clientX;
      pointerY = event.clientY;

      if (depthFrame) return;

      depthFrame = requestAnimationFrame(() => {
        const rect = hero.getBoundingClientRect();

        const x = (pointerX - rect.left) / rect.width - 0.5;
        const y = (pointerY - rect.top) / rect.height - 0.5;

        hero.style.setProperty("--hero-pointer-x", `${x * 32}px`);
        hero.style.setProperty("--hero-pointer-y", `${y * 12}px`);

        depthFrame = 0;
      });
    },
    { passive: true },
  );

  function resetHeroDepth() {
    cancelAnimationFrame(depthFrame);
    depthFrame = 0;

    hero.style.setProperty("--hero-pointer-x", "0px");
    hero.style.setProperty("--hero-pointer-y", "0px");
  }

  hero.addEventListener("pointerleave", resetHeroDepth);
  heroDepth.addEventListener("change", resetHeroDepth);
}

/* BOTONES — EFECTO MAGNÉTICO */

const movimientoMagnetico = window.matchMedia(
  "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
);

document
  .querySelectorAll(
    ".hero-actions .button, .header-cta, .contact-action .button",
  )
  .forEach((boton) => {
    boton.classList.add("boton-magnetico");

    const contenido = document.createElement("span");

    contenido.className = "contenido-magnetico";
    contenido.append(...boton.childNodes);

    boton.append(contenido);

    boton.addEventListener("pointermove", (evento) => {
      if (!movimientoMagnetico.matches || evento.pointerType !== "mouse")
        return;

      const rect = boton.getBoundingClientRect();

      const x = (evento.clientX - rect.left) / rect.width;
      const y = (evento.clientY - rect.top) / rect.height;

      boton.style.setProperty("--magnet-x", `${(x - 0.5) * 12}px`);
      boton.style.setProperty("--magnet-y", `${(y - 0.5) * 8}px`);

      boton.style.setProperty("--luz-x", `${x * 100}%`);
      boton.style.setProperty("--luz-y", `${y * 100}%`);
    });

    function restaurarBoton() {
      boton.style.setProperty("--magnet-x", "0px");
      boton.style.setProperty("--magnet-y", "0px");
      boton.style.setProperty("--luz-x", "50%");
      boton.style.setProperty("--luz-y", "50%");
    }

    boton.addEventListener("pointerleave", restaurarBoton);
    movimientoMagnetico.addEventListener("change", restaurarBoton);
  });

/* DECORACIÓN BOTÁNICA — CRECIMIENTO AL HACER SCROLL */

const ilustracionBotanica = `
  <svg
    class="decoracion-botanica"
    viewBox="0 0 240 360"
    fill="none"
    stroke="currentColor"
    stroke-width="1.4"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >"use strict";

/**
 * Datos de contacto del negocio. Modificá este objeto para actualizar
 * los enlaces de WhatsApp e Instagram de todas las secciones.
 */
const CONTACT = Object.freeze({
  whatsappNumber: "5493425439767",
  whatsappMessage:
    "¡Hola! Vi su página web y me gustaría solicitar un presupuesto para la colocación de césped brasilero.",
  instagramUrl: "https://www.instagram.com/cespedsantafe/",
});

document.documentElement.classList.add("js");

const motionReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
const mobileNav = window.matchMedia("(max-width: 949px)");
const mobileGallery = window.matchMedia("(max-width: 767px)");
const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
const floatButton = document.querySelector(".whatsapp-float");
const hero = document.querySelector(".hero");
const contact = document.getElementById("contacto");
const navLinks = Array.from(document.querySelectorAll(".main-nav .nav-link"));

/* Contacto y año automático */
const phone = CONTACT.whatsappNumber.replace(/[^0-9]/g, "");
const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(CONTACT.whatsappMessage)}`;

document.querySelectorAll("[data-whatsapp]").forEach((link) => {
  link.href = whatsappUrl;
});
document.querySelectorAll("[data-instagram]").forEach((link) => {
  link.href = CONTACT.instagramUrl;
});
document.getElementById("current-year").textContent = new Date().getFullYear();

/* Menú responsive */
function setMenu(open, restoreFocus = false) {
  const expanded = Boolean(open && mobileNav.matches);
  header.classList.toggle("is-open", expanded);
  document.body.classList.toggle("menu-open", expanded);
  menuToggle.setAttribute("aria-expanded", String(expanded));
  menuToggle.setAttribute(
    "aria-label",
    expanded ? "Cerrar menú" : "Abrir menú",
  );
  if (restoreFocus) menuToggle.focus();
}

menuToggle.addEventListener("click", () => {
  setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
});
mainNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    menuToggle.getAttribute("aria-expanded") === "true"
  ) {
    setMenu(false, true);
  }
});
document.addEventListener("click", (event) => {
  if (
    header.classList.contains("is-open") &&
    !event.composedPath().includes(header)
  ) {
    setMenu(false);
  }
});
mobileNav.addEventListener("change", () => setMenu(false));

/* Header, navegación activa y CTA flotante.
   Un solo listener de scroll y una actualización por frame. */
const sections = navLinks
  .map((link) => ({
    link,
    element: document.querySelector(link.hash),
  }))
  .filter(({ element }) => element);

let scrollScheduled = false;
let activeLink = null;
function updateScrollState() {
  scrollScheduled = false;

  /* Barra de progreso de lectura */

  const scrollMax = document.documentElement.scrollHeight - window.innerHeight;

  const scrollProgress =
    scrollMax > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollMax)) : 0;

  header.style.setProperty("--scroll-progress", scrollProgress);

  const threshold =
    header.offsetHeight + Math.min(130, window.innerHeight * 0.22);

  header.classList.toggle("is-scrolled", window.scrollY > 22);

  let current = sections[0];
  for (const item of sections) {
    if (item.element.getBoundingClientRect().top <= threshold) current = item;
  }
  if (
    Math.ceil(window.scrollY + window.innerHeight) >=
    document.documentElement.scrollHeight - 4
  ) {
    current = sections[sections.length - 1];
  }
  if (current && activeLink !== current.link) {
    navLinks.forEach((link) => {
      const active = link === current.link;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    activeLink = current.link;
  }
  const heroRect = hero.getBoundingClientRect();
  const heroBottom = heroRect.bottom;
  const contactTop = contact.getBoundingClientRect().top;

  /* Parallax cinematográfico del hero */
  const parallaxEnabled = !motionReduced.matches && !mobileNav.matches;

  const heroProgress = Math.min(
    1,
    Math.max(0, -heroRect.top / Math.max(heroRect.height, 1)),
  );

  const heroShift = parallaxEnabled ? Math.min(heroProgress * 18, 18) : 0;

  const heroShiftValue = `${heroShift.toFixed(2)}px`;

  if (hero.style.getPropertyValue("--hero-shift") !== heroShiftValue) {
    hero.style.setProperty("--hero-shift", heroShiftValue);
  }
  floatButton.classList.toggle(
    "is-visible",
    heroBottom < window.innerHeight * 0.38 &&
      contactTop > window.innerHeight * 0.78,
  );
}
function scheduleScrollUpdate() {
  if (!scrollScheduled) {
    scrollScheduled = true;
    requestAnimationFrame(updateScrollState);
  }
}
window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
window.addEventListener("resize", scheduleScrollUpdate, { passive: true });
updateScrollState();

/* FAQ: conserva la semántica nativa de <details> y <summary>. */
const faqs = Array.from(document.querySelectorAll(".faq-items details"));
faqs.forEach((faq) => {
  faq.addEventListener("toggle", () => {
    if (faq.open) {
      faqs.forEach((other) => {
        if (other !== faq && other.open) other.open = false;
      });
    }
  });
});

/* Galería móvil: desplazamiento manual, botones y estado de límites. */
const gallery = document.getElementById("project-grid");
const projectLinks = Array.from(gallery.querySelectorAll("[data-project]"));
const galleryPrev = document.querySelector(".gallery-prev");
const galleryNext = document.querySelector(".gallery-next");

function updateGalleryControls() {
  const lastPosition = gallery.scrollWidth - gallery.clientWidth;
  galleryPrev.disabled = gallery.scrollLeft <= 3;
  galleryNext.disabled = gallery.scrollLeft >= lastPosition - 3;
}
function moveGallery(direction) {
  const card = gallery.querySelector(".project-card");
  if (!card) return;
  const gap = parseFloat(getComputedStyle(gallery).columnGap) || 0;
  gallery.scrollBy({
    left: direction * (card.offsetWidth + gap),
    behavior: motionReduced.matches ? "instant" : "smooth",
  });
}
galleryPrev.addEventListener("click", () => moveGallery(-1));
galleryNext.addEventListener("click", () => moveGallery(1));
gallery.addEventListener("scroll", updateGalleryControls, { passive: true });
window.addEventListener("resize", updateGalleryControls, { passive: true });
mobileGallery.addEventListener("change", updateGalleryControls);
updateGalleryControls();

/* Lightbox nativo: mantiene foco, teclado, navegación y Escape.
   Si <dialog> no está disponible, los enlaces abren la foto original. */
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightbox-image");
const lightboxCaption = document.getElementById("lightbox-caption");
let currentProject = 0;
let previousFocus = null;

function showProject(index) {
  const total = projectLinks.length;
  currentProject = (index + total) % total;
  const project = projectLinks[currentProject];
  const preview = project.querySelector("img");
  lightboxImage.alt = preview.alt;
  lightboxImage.src = project.href;
  lightboxCaption.textContent = `${project.dataset.title} · ${currentProject + 1} de ${total}`;
  actualizarMiniaturas();
}

if (typeof lightbox.showModal === "function") {
  projectLinks.forEach((project, index) => {
    project.setAttribute("aria-haspopup", "dialog");
    project.addEventListener("click", (event) => {
      if (
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey ||
        event.button !== 0
      )
        return;
      event.preventDefault();
      previousFocus = project;
      showProject(index);
      lightbox.showModal();
      document.body.classList.add("lightbox-open");
    });
  });
  lightbox
    .querySelector(".lightbox-close")
    .addEventListener("click", () => lightbox.close());
  lightbox
    .querySelector(".lightbox-prev")
    .addEventListener("click", () => showProject(currentProject - 1));
  lightbox
    .querySelector(".lightbox-next")
    .addEventListener("click", () => showProject(currentProject + 1));
  lightbox.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showProject(currentProject - 1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      showProject(currentProject + 1);
    }
  });
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });
  lightbox.addEventListener("close", () => {
    document.body.classList.remove("lightbox-open");
    lightboxImage.removeAttribute("src");
    if (previousFocus instanceof HTMLElement)
      previousFocus.focus({ preventScroll: true });
  });
}

/* Animaciones de aparición progresivas: el contenido es visible sin JS,
   no hay animación si el usuario prefiere movimiento reducido. */
if ("IntersectionObserver" in window && !motionReduced.matches) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.remove("will-reveal");
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 },
  );
  document.querySelectorAll(".reveal").forEach((element) => {
    // No ocultar contenido que ya está en la pantalla al iniciar.
    if (element.getBoundingClientRect().top > window.innerHeight) {
      element.classList.add("will-reveal");
      observer.observe(element);
    }
  });
  motionReduced.addEventListener("change", (event) => {
    if (event.matches) {
      observer.disconnect();
      document
        .querySelectorAll(".will-reveal")
        .forEach((element) => element.classList.remove("will-reveal"));
    }
  });
}
/* ---------- Editorial Gallery Motion ---------- */

const projectCards = Array.from(gallery.querySelectorAll(".project-card"));

if ("IntersectionObserver" in window && !motionReduced.matches) {
  const projectObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.08) {
          revealProjectCard(entry.target);
        }
      });
    },
    {
      threshold: 0.08,
    },
  );

  function revealProjectCard(card, immediate = false) {
    card.classList.remove("is-project-pending");

    if (!immediate) {
      card.classList.add("is-project-revealed");
    }

    projectObserver.unobserve(card);
  }

  projectCards.forEach((card, index) => {
    /* Escalonamiento independiente por fila */

    const position = index < 2 ? index : index - 2;

    const delay = mobileGallery.matches ? 0 : position * 100;

    card.style.setProperty("--project-delay", `${delay}ms`);

    const rect = card.getBoundingClientRect();

    const outsideViewport =
      rect.top >= window.innerHeight ||
      rect.bottom <= 0 ||
      rect.left >= window.innerWidth ||
      rect.right <= 0;

    if (outsideViewport) {
      card.classList.add("is-project-pending");
      projectObserver.observe(card);
    }

    card.addEventListener("focusin", () => revealProjectCard(card, true), {
      once: true,
    });
  });

  motionReduced.addEventListener("change", (event) => {
    if (event.matches) {
      projectObserver.disconnect();

      projectCards.forEach((card) => {
        card.classList.remove("is-project-pending", "is-project-revealed");
      });
    }
  });
}
/* HERO — EFECTO DE PROFUNDIDAD INTERACTIVA */

const heroDepth = window.matchMedia(
  "(min-width: 950px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
);

if (hero) {
  let depthFrame = 0;
  let pointerX = 0;
  let pointerY = 0;

  hero.addEventListener(
    "pointermove",
    (event) => {
      if (!heroDepth.matches || event.pointerType !== "mouse") return;

      pointerX = event.clientX;
      pointerY = event.clientY;

      if (depthFrame) return;

      depthFrame = requestAnimationFrame(() => {
        const rect = hero.getBoundingClientRect();

        const x = (pointerX - rect.left) / rect.width - 0.5;
        const y = (pointerY - rect.top) / rect.height - 0.5;

        hero.style.setProperty("--hero-pointer-x", `${x * 32}px`);
        hero.style.setProperty("--hero-pointer-y", `${y * 12}px`);

        depthFrame = 0;
      });
    },
    { passive: true },
  );

  function resetHeroDepth() {
    cancelAnimationFrame(depthFrame);
    depthFrame = 0;

    hero.style.setProperty("--hero-pointer-x", "0px");
    hero.style.setProperty("--hero-pointer-y", "0px");
  }

  hero.addEventListener("pointerleave", resetHeroDepth);
  heroDepth.addEventListener("change", resetHeroDepth);
}

/* BOTONES — EFECTO MAGNÉTICO */

const movimientoMagnetico = window.matchMedia(
  "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
);

document
  .querySelectorAll(
    ".hero-actions .button, .header-cta, .contact-action .button",
  )
  .forEach((boton) => {
    boton.classList.add("boton-magnetico");

    const contenido = document.createElement("span");

    contenido.className = "contenido-magnetico";
    contenido.append(...boton.childNodes);

    boton.append(contenido);

    boton.addEventListener("pointermove", (evento) => {
      if (!movimientoMagnetico.matches || evento.pointerType !== "mouse")
        return;

      const rect = boton.getBoundingClientRect();

      const x = (evento.clientX - rect.left) / rect.width;
      const y = (evento.clientY - rect.top) / rect.height;

      boton.style.setProperty("--magnet-x", `${(x - 0.5) * 12}px`);
      boton.style.setProperty("--magnet-y", `${(y - 0.5) * 8}px`);

      boton.style.setProperty("--luz-x", `${x * 100}%`);
      boton.style.setProperty("--luz-y", `${y * 100}%`);
    });

    function restaurarBoton() {
      boton.style.setProperty("--magnet-x", "0px");
      boton.style.setProperty("--magnet-y", "0px");
      boton.style.setProperty("--luz-x", "50%");
      boton.style.setProperty("--luz-y", "50%");
    }

    boton.addEventListener("pointerleave", restaurarBoton);
    movimientoMagnetico.addEventListener("change", restaurarBoton);
  });

/* DECORACIÓN BOTÁNICA — CRECIMIENTO AL HACER SCROLL */

const ilustracionBotanica = `
  <svg
    class="decoracion-botanica"
    viewBox="0 0 240 360"
    fill="none"
    stroke="currentColor"
    stroke-width="1.4"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >

    <!-- Tallo principal -->

    <path
      pathLength="1"
      d="M-10 350
         C100 335 25 235 115 195
         S205 110 180 20"
    />

    <!-- Primera hoja -->

    <path
      pathLength="1"
      style="--demora: 0.4s"
      d="M62 287
         Q115 220 158 260
         Q120 320 62 287Z"
    />

    <path
      pathLength="1"
      style="--demora: 0.8s"
      d="M62 287 Q110 275 143 263"
    />

    <!-- Segunda hoja -->

    <path
      pathLength="1"
      style="--demora: 0.7s"
      d="M92 208
         Q15 190 27 130
         Q95 140 92 208Z"
    />

    <path
      pathLength="1"
      style="--demora: 1s"
      d="M92 208 Q47 170 35 145"
    />

    <!-- Tercera hoja -->

    <path
      pathLength="1"
      style="--demora: 1s"
      d="M161 158
         Q215 98 235 135
         Q221 180 161 158Z"
    />

    <!-- Brote superior -->

    <path
      pathLength="1"
      style="--demora: 1.3s"
      d="M188 83
         Q130 60 142 17
         Q188 29 188 83Z"
    />

  </svg>
`;

const seccionesBotanicas = document.querySelectorAll(
  ".services.section-light, .process.section-light",
);

const animarBotanica =
  "IntersectionObserver" in window && !motionReduced.matches;

const observadorBotanico = animarBotanica
  ? new IntersectionObserver(
      (entradas, observador) => {
        entradas.forEach((entrada) => {
          if (entrada.intersectionRatio >= 0.15) {
            entrada.target.classList.add("botanica-visible");
          } else {
            entrada.target.classList.remove("botanica-visible");
          }
        });
      },
      {
        threshold: 0.15,
      },
    )
  : null;

seccionesBotanicas.forEach((seccion) => {
  if (animarBotanica) {
    seccion.classList.add("botanica-pendiente");
  }

  seccion.insertAdjacentHTML("afterbegin", ilustracionBotanica);

  if (observadorBotanico) {
    observadorBotanico.observe(seccion);
  }
});
/* GALERÍA — MINIATURAS NAVEGABLES */

const barraMiniaturas = document.createElement("div");

barraMiniaturas.className = "miniaturas-galeria";
barraMiniaturas.setAttribute("role", "group");
barraMiniaturas.setAttribute("aria-label", "Elegir fotografía");

const miniaturasGaleria = projectLinks.map((proyecto, indice) => {
  const boton = document.createElement("button");
  const imagen = document.createElement("img");

  boton.type = "button";
  boton.className = "miniatura-galeria";

  boton.setAttribute("aria-label", `Ver ${proyecto.dataset.title}`);

  imagen.src = proyecto.querySelector("img").src;
  imagen.alt = "";
  imagen.loading = "lazy";

  boton.append(imagen);
  barraMiniaturas.append(boton);

  boton.addEventListener("click", () => {
    showProject(indice);
  });

  return boton;
});

lightbox.querySelector(".lightbox-content").append(barraMiniaturas);

function actualizarMiniaturas() {
  miniaturasGaleria.forEach((boton, indice) => {
    boton.setAttribute("aria-current", String(indice === currentProject));
  });
}

/* Transición suave al cambiar la fotografía */

lightboxImage.addEventListener("load", () => {
  if (motionReduced.matches || !lightbox.open) return;

  lightboxImage.getAnimations().forEach((animacion) => animacion.cancel());

  lightboxImage.animate(
    [
      { opacity: 0.3, transform: "scale(0.985)" },
      { opacity: 1, transform: "scale(1)" },
    ],
    {
      duration: 400,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    },
  );
});
/* COMPARADOR — ANTES Y DESPUÉS */

const seccionComparador = document.getElementById("transformaciones");

if (seccionComparador) {
  const visor = document.getElementById("comparador-visor");
  const antes = document.getElementById("comparador-antes");
  const despues = document.getElementById("comparador-despues");
  const control = document.getElementById("comparador-control");
  const estado = document.getElementById("comparador-estado");

  const botonesProyecto = seccionComparador.querySelectorAll(
    "[data-comparador-proyecto]",
  );

  const extensiones = ["webp", "png", "jpg", "jpeg", "avif"];
  const imagenesGuardadas = new Map();

  let solicitudActual = 0;

  /* Detectar automáticamente el formato de cada fotografía */

  async function buscarImagen(nombre) {
    if (imagenesGuardadas.has(nombre)) {
      return imagenesGuardadas.get(nombre);
    }

    for (const extension of extensiones) {
      const ruta = `assets/images/${nombre}.${extension}`;

      const existe = await new Promise((resolver) => {
        const imagen = new Image();

        imagen.onload = () => resolver(true);
        imagen.onerror = () => resolver(false);

        imagen.src = ruta;
      });

      if (existe) {
        imagenesGuardadas.set(nombre, ruta);
        return ruta;
      }
    }

    throw new Error(`No se encontró la imagen ${nombre}`);
  }

  /* Actualizar la posición del deslizador */

  function actualizarComparador() {
    const valor = Number(control.value);

    visor.style.setProperty("--division", `${valor}%`);

    control.setAttribute(
      "aria-valuetext",
      `${valor}% antes y ${100 - valor}% después`,
    );

    visor.querySelector(".etiqueta-antes").hidden = valor < 12;
    visor.querySelector(".etiqueta-despues").hidden = valor > 88;
  }

  /* Cargar el proyecto seleccionado */

  async function cargarTransformacion(numero) {
    const solicitud = ++solicitudActual;

    estado.textContent = "Cargando fotografías...";
    visor.setAttribute("aria-busy", "true");

    try {
      const [rutaAntes, rutaDespues] = await Promise.all([
        buscarImagen(`project${numero}antes`),
        buscarImagen(`project${numero}despues`),
      ]);

      if (solicitud !== solicitudActual) return;

      antes.src = rutaAntes;
      despues.src = rutaDespues;

      antes.alt = `Proyecto ${numero} antes de la colocación`;
      despues.alt = `Proyecto ${numero} después de la colocación`;

      control.value = 50;
      control.disabled = false;

      visor.classList.add("listo");

      actualizarComparador();

      botonesProyecto.forEach((boton) => {
        const seleccionado =
          Number(boton.dataset.comparadorProyecto) === numero;

        boton.setAttribute("aria-pressed", String(seleccionado));
      });

      estado.textContent = `Proyecto ${numero} de 6`;
    } catch (error) {
      if (solicitud !== solicitudActual) return;

      estado.textContent =
        "No se encontraron las fotografías de este proyecto.";

      console.warn(error);
    } finally {
      if (solicitud === solicitudActual) {
        visor.setAttribute("aria-busy", "false");
      }
    }
  }

  /* Interacciones del usuario */

  control.addEventListener("input", actualizarComparador);

  /* Deslizamiento táctil y con mouse: captura del puntero y
     diferenciación entre arrastrar y desplazar la página. */

  if (
    "PointerEvent" in window &&
    typeof visor.setPointerCapture === "function"
  ) {
    const manija = visor.querySelector(".comparador-manija");
    let gesto = null;

    function moverComparador(x) {
      if (control.disabled) return;

      const rect = visor.getBoundingClientRect();
      if (!rect.width) return;

      const porcentaje = Math.round(
        Math.max(0, Math.min(100, ((x - rect.left) / rect.width) * 100)),
      );

      if (Number(control.value) !== porcentaje) {
        control.value = String(porcentaje);
        actualizarComparador();
      }
    }

    visor.addEventListener("pointerdown", (evento) => {
      if (
        control.disabled ||
        gesto ||
        !evento.isPrimary ||
        evento.button !== 0
      ) {
        return;
      }

      const desdeManija = manija.contains(evento.target);
      const esMouse = evento.pointerType === "mouse";

      gesto = {
        id: evento.pointerId,
        x: evento.clientX,
        y: evento.clientY,
        modo: "arrastre",
        desdeManija,
        movido: false,
      };

      // Sigue recibiendo el movimiento aunque el dedo salga del visor.
      visor.setPointerCapture(evento.pointerId);

      if (!desdeManija) {
        moverComparador(evento.clientX);
      }

      if (esMouse) {
        evento.preventDefault();
        control.focus({ preventScroll: true });
      }
    });

    visor.addEventListener("pointermove", (evento) => {
      if (!gesto || evento.pointerId !== gesto.id) return;

      const dx = Math.abs(evento.clientX - gesto.x);
      const dy = Math.abs(evento.clientY - gesto.y);

      if (gesto.modo === "pendiente") {
        if (Math.max(dx, dy) < 6) return;

        // Un gesto vertical sobre la foto sigue desplazando la página.
        gesto.modo = dx >= dy ? "arrastre" : "vertical";
      }

      if (gesto.modo === "arrastre") {
        if (dx > 0) gesto.movido = true;
        if (!gesto.desdeManija || gesto.movido) {
          moverComparador(evento.clientX);
        }
      }
    });

    function finalizarGesto(evento) {
      if (!gesto || evento.pointerId !== gesto.id) return;

      const ultimoGesto = gesto;
      gesto = null;

      // Un toque en la fotografía también permite cambiar la división.
      if (evento.type === "pointerup" && ultimoGesto.modo !== "vertical") {
        const dx = Math.abs(evento.clientX - ultimoGesto.x);
        const dy = Math.abs(evento.clientY - ultimoGesto.y);
        const toque = ultimoGesto.modo === "pendiente" && Math.max(dx, dy) < 6;
        const arrastre =
          ultimoGesto.modo === "arrastre" &&
          (!ultimoGesto.desdeManija || ultimoGesto.movido || dx > 0);

        if (toque || arrastre) moverComparador(evento.clientX);
      }

      if (visor.hasPointerCapture(evento.pointerId)) {
        visor.releasePointerCapture(evento.pointerId);
      }
    }

    visor.addEventListener("pointerup", finalizarGesto);
    visor.addEventListener("pointercancel", finalizarGesto);
    visor.addEventListener("lostpointercapture", (evento) => {
      if (evento.target === visor) finalizarGesto(evento);
    });

    visor.classList.add("comparador-interactivo");
    visor.style.touchAction = "none";
  }

  botonesProyecto.forEach((boton) => {
    boton.setAttribute("aria-pressed", "false");

    boton.addEventListener("click", () => {
      cargarTransformacion(Number(boton.dataset.comparadorProyecto));
    });
  });

  /* Mostrar el primer trabajo */

  /* OPTIMIZACIÓN — CARGA DIFERIDA DEL COMPARADOR */

  if ("IntersectionObserver" in window) {
    const observadorComparador = new IntersectionObserver(
      (entradas, observador) => {
        if (entradas.some((entrada) => entrada.isIntersecting)) {
          if (solicitudActual === 0) {
            cargarTransformacion(1);
          }

          observador.disconnect();
        }
      },
      {
        rootMargin: "350px 0px",
        threshold: 0,
      },
    );

    observadorComparador.observe(seccionComparador);
  } else {
    cargarTransformacion(1);
  }
}

/* TRANSICIONES — CURVAS ORGÁNICAS ANIMADAS */

const seccionesOrganicas = [
  { selector: ".services", invertido: false },
  { selector: ".projects", invertido: true },
  { selector: ".transformaciones", invertido: false },
  { selector: ".contact-wrap", invertido: true },
];

const animarBordes = "IntersectionObserver" in window && !motionReduced.matches;

const observadorBordes = animarBordes
  ? new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          entrada.target.classList.toggle(
            "borde-visible",
            entrada.intersectionRatio >= 0.25,
          );
        });
      },
      {
        threshold: 0.25,
      },
    )
  : null;

seccionesOrganicas.forEach(({ selector, invertido }) => {
  const seccion = document.querySelector(selector);

  if (!seccion) return;

  const borde = `
    <svg
      class="borde-organico
        ${invertido ? "borde-organico--invertido" : ""}
        ${animarBordes ? "borde-animado" : ""}"

      viewBox="0 0 1440 64"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >

      <path
        class="forma-organica"
        d="M0 52
           C230 55 355 16 600 25
           S1040 67 1440 20
           L1440 64
           L0 64 Z"
      />

      <path
        class="trazo-organico"
        pathLength="1"
        d="M0 52
           C230 55 355 16 600 25
           S1040 67 1440 20"
      />

    </svg>
  `;

  seccion.insertAdjacentHTML("afterbegin", borde);

  if (observadorBordes) {
    observadorBordes.observe(seccion.querySelector(".borde-organico"));
  }
});
