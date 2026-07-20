
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function createPageLoader() {
  if (document.getElementById("pageLoader")) return;

  const loader = document.createElement("div");
  loader.id = "pageLoader";
  loader.className = "page-loader";
  loader.setAttribute("aria-hidden", "true");
  loader.innerHTML = `
    <div class="page-loader__inner">
      <img src="assets/sword-staff-logo.png" alt="" />
      <span>Sword x Staff Hub</span>
    </div>
  `;
  document.body.appendChild(loader);

  requestAnimationFrame(() => {
    document.body.classList.add("page-ready");
  });

  window.setTimeout(() => {
    loader.classList.add("page-loader--hidden");
  }, reducedMotion ? 0 : 420);
}

function setupPageTransitions() {
  const links = [...document.querySelectorAll('a[href]')];

  links.forEach((link) => {
    const href = link.getAttribute("href");

    if (
      !href ||
      href.startsWith("#") ||
      href.startsWith("mailto:") ||
      href.startsWith("tel:") ||
      link.target === "_blank"
    ) {
      return;
    }

    let url;
    try {
      url = new URL(link.href, window.location.href);
    } catch {
      return;
    }

    if (url.origin !== window.location.origin) return;

    link.addEventListener("click", (event) => {
      if (
        event.defaultPrevented ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const sameDocumentAnchor =
        url.pathname === window.location.pathname &&
        url.search === window.location.search &&
        url.hash;

      if (sameDocumentAnchor) return;

      event.preventDefault();
      document.body.classList.add("page-leaving");

      window.setTimeout(() => {
        window.location.href = link.href;
      }, reducedMotion ? 0 : 260);
    });
  });
}

function setupCursorGlow() {
  if (
    reducedMotion ||
    window.matchMedia("(pointer: coarse)").matches ||
    window.innerWidth < 900
  ) {
    return;
  }

  const glow = document.createElement("div");
  glow.className = "cursor-glow";
  glow.setAttribute("aria-hidden", "true");
  document.body.appendChild(glow);

  let targetX = window.innerWidth / 2;
  let targetY = window.innerHeight / 2;
  let currentX = targetX;
  let currentY = targetY;

  window.addEventListener("pointermove", (event) => {
    targetX = event.clientX;
    targetY = event.clientY;
    glow.classList.add("cursor-glow--visible");
  });

  window.addEventListener("pointerleave", () => {
    glow.classList.remove("cursor-glow--visible");
  });

  function animate() {
    currentX += (targetX - currentX) * 0.12;
    currentY += (targetY - currentY) * 0.12;

    glow.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
    requestAnimationFrame(animate);
  }

  animate();
}

function setupInteractiveGlow() {
  const interactive = document.querySelectorAll(
    ".portal-card, .timeline-entry__card, .image-frame, .season-summary article, .button"
  );

  interactive.forEach((element) => {
    element.classList.add("interactive-glow");

    element.addEventListener("pointermove", (event) => {
      const rect = element.getBoundingClientRect();
      element.style.setProperty("--pointer-x", `${event.clientX - rect.left}px`);
      element.style.setProperty("--pointer-y", `${event.clientY - rect.top}px`);
    });
  });
}

function setupParallax() {
  if (reducedMotion || window.matchMedia("(pointer: coarse)").matches) return;

  const layers = [
    ...document.querySelectorAll(
      ".background-glow, .flower, .mist, .water-light, .will-o-wisp"
    )
  ];

  if (!layers.length) return;

  window.addEventListener("pointermove", (event) => {
    const x = event.clientX / window.innerWidth - 0.5;
    const y = event.clientY / window.innerHeight - 0.5;

    layers.forEach((layer, index) => {
      const depth = (index % 5 + 1) * 1.8;
      layer.style.setProperty("--parallax-x", `${x * depth}px`);
      layer.style.setProperty("--parallax-y", `${y * depth}px`);
    });
  });
}

function setupScrollDepth() {
  const root = document.documentElement;

  function update() {
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    root.style.setProperty("--scroll-progress", progress.toFixed(4));
  }

  update();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
}

createPageLoader();
setupPageTransitions();
setupCursorGlow();
setupInteractiveGlow();
setupParallax();
setupScrollDepth();

function setupLivingHeroScroll() {
  const hero = document.querySelector('.hero--illustrated');
  if (!hero) return;

  let ticking = false;
  const updateHero = () => {
    const rect = hero.getBoundingClientRect();
    const travelled = Math.max(0, Math.min(hero.offsetHeight, -rect.top));
    const pan = Math.min(150, travelled * 0.18);
    hero.style.setProperty('--hero-pan', `${pan}px`);
    ticking = false;
  };

  const requestUpdate = () => {
    if (!ticking) {
      requestAnimationFrame(updateHero);
      ticking = true;
    }
  };

  updateHero();
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
}

setupLivingHeroScroll();
