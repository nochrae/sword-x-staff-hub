const loreReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function setupLoreReveal() {
  const items = document.querySelectorAll(".lore-reveal, .foundation-card, .companion-card, .hieromon-card, .region-tile");
  if (loreReducedMotion || !("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -30px" });

  items.forEach((item, index) => {
    item.style.setProperty("--reveal-delay", `${Math.min(index % 8, 6) * 45}ms`);
    observer.observe(item);
  });
}

function setupLoreGlow() {
  document.querySelectorAll(".foundation-card, .companion-card, .hieromon-card, .region-tile, .world-feature").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--glow-x", `${event.clientX - rect.left}px`);
      card.style.setProperty("--glow-y", `${event.clientY - rect.top}px`);
    });
  });
}

setupLoreReveal();
setupLoreGlow();
