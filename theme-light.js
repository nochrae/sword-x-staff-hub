(() => {
  const count = window.innerWidth < 760 ? 7 : 14;
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < count; i += 1) {
    const particle = document.createElement('span');
    particle.className = 'anime-particle';
    particle.style.left = `${Math.random() * 100}vw`;
    particle.style.setProperty('--duration', `${13 + Math.random() * 12}s`);
    particle.style.setProperty('--drift', `${-90 + Math.random() * 180}px`);
    particle.style.animationDelay = `${-Math.random() * 18}s`;
    particle.style.transform = `scale(${0.55 + Math.random() * 0.9})`;
    fragment.appendChild(particle);
  }
  document.body.appendChild(fragment);
})();


(() => {
  if (document.querySelector('.global-reset-widget')) return;
  const widget = document.createElement('aside');
  widget.className = 'global-reset-widget';
  widget.setAttribute('aria-label', 'Contagem decrescente até ao reset diário');
  widget.innerHTML = `
    <span class="global-reset-widget__dot" aria-hidden="true"></span>
    <div>
      <span class="global-reset-widget__label">Reset diário</span>
      <strong class="global-reset-widget__time">--:--:--</strong>
    </div>
    <span class="global-reset-widget__meta">Portugal · 14:00</span>`;
  document.body.appendChild(widget);

  const timeEl = widget.querySelector('.global-reset-widget__time');
  const update = () => {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Lisbon', year:'numeric', month:'2-digit', day:'2-digit',
      hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:false
    }).formatToParts(now).reduce((acc,p) => (acc[p.type]=p.value,acc),{});
    const lisbonNow = new Date(`${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}`);
    const reset = new Date(lisbonNow);
    reset.setHours(14,0,0,0);
    if (lisbonNow >= reset) reset.setDate(reset.getDate()+1);
    let diff = Math.max(0, reset-lisbonNow);
    const h = Math.floor(diff/3600000);
    diff -= h*3600000;
    const m = Math.floor(diff/60000);
    diff -= m*60000;
    const s = Math.floor(diff/1000);
    timeEl.textContent = [h,m,s].map(v=>String(v).padStart(2,'0')).join(':');
  };
  update();
  setInterval(update,1000);
})();
