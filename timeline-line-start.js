(() => {
  const getFirstVisibleNode = (track) => {
    const entries = Array.from(track.querySelectorAll('.timeline-entry'));
    for (const entry of entries) {
      const style = window.getComputedStyle(entry);
      if (entry.hidden || entry.classList.contains('hidden') || style.display === 'none' || style.visibility === 'hidden') continue;
      const node = entry.querySelector('.timeline-entry__node');
      if (node) return node;
    }
    return null;
  };

  const update = () => {
    const track = document.getElementById('timelineTrack');
    if (!track) return;
    const node = getFirstVisibleNode(track);
    if (!node) return;

    const trackRect = track.getBoundingClientRect();
    const nodeRect = node.getBoundingClientRect();
    const start = Math.max(0, nodeRect.top - trackRect.top + (nodeRect.height / 2));
    track.style.setProperty('--timeline-line-start', `${start}px`);
  };

  const schedule = () => requestAnimationFrame(() => requestAnimationFrame(update));

  const boot = () => {
    const track = document.getElementById('timelineTrack');
    if (!track) return;
    schedule();
    new MutationObserver(schedule).observe(track, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'hidden', 'style']
    });
    window.addEventListener('resize', schedule, { passive: true });
    window.addEventListener('load', schedule, { once: true });
    setTimeout(schedule, 100);
    setTimeout(schedule, 400);
    setTimeout(schedule, 1000);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
