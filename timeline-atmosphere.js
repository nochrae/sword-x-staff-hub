(() => {
  "use strict";

  const body = document.body;
  if (!body || !body.classList.contains("timeline-page")) return;

  const supported = new Set(["verdantglade", "cinder", "aqualis", "loong"]);
  let frame = 0;
  let lastRegion = "";

  function regionFromHeading(heading) {
    if (!heading) return "neutral";
    const explicit = heading.dataset.region;
    if (explicit) return supported.has(explicit) ? explicit : "neutral";
    for (const name of supported) {
      if (heading.classList.contains(`region-${name}`)) return name;
    }
    return "neutral";
  }

  function headings() {
    return Array.from(document.querySelectorAll(".season-heading"))
      .filter((el) => !el.classList.contains("hidden") && el.getClientRects().length)
      .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
  }

  function chooseRegion() {
    const list = headings();
    if (!list.length) return "neutral";

    const readingY = Math.min(window.innerHeight * 0.40, 360);
    const firstRect = list[0].getBoundingClientRect();

    // Hero, progress and controls remain neutral. Verdant begins only when its banner reaches the reading zone.
    if (firstRect.top > readingY) return "neutral";

    let active = list[0];
    for (let i = 0; i < list.length; i += 1) {
      const current = list[i];
      const next = list[i + 1];
      const currentRect = current.getBoundingClientRect();
      const nextRect = next ? next.getBoundingClientRect() : null;
      const boundary = nextRect ? (currentRect.top + nextRect.top) / 2 : Infinity;
      if (readingY < boundary) {
        active = current;
        break;
      }
      active = current;
    }
    return regionFromHeading(active);
  }

  function update() {
    frame = 0;
    const region = chooseRegion();
    if (region === lastRegion) return;
    lastRegion = region;
    body.dataset.timelineRegion = region;
  }

  function schedule() {
    if (frame) return;
    frame = requestAnimationFrame(update);
  }

  body.dataset.timelineRegion = "neutral";
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  window.addEventListener("pageshow", schedule);
  document.addEventListener("DOMContentLoaded", schedule, { once: true });

  const track = document.getElementById("timelineTrack");
  if (track && "MutationObserver" in window) {
    new MutationObserver(schedule).observe(track, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "data-region"]
    });
  }

  schedule();
  setTimeout(schedule, 120);
  setTimeout(schedule, 650);
})();
