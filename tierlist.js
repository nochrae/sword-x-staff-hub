const modes = ["PvE", "Dragon & Chaos", "PvP", "4v4"];
let activeMode = "PvE";

const regions = {
  1: {
    name: "Verdantglade", color: "#55d98a", rgb: "85,217,138",
    subtitle: "Primeira região · Warrior e Mage",
    phase: "Fundação da conta",
    verdict: "Aqui não existe uma diferença relevante de força. A decisão certa é escolher a linhagem que queres manter a longo prazo.",
    points: ["Prioridade: <b>subir nível</b>", "Evita trocar de classe apenas por diferenças mínimas", "O investimento ainda pesa mais do que o meta"],
    early: true, rows: []
  },
  2: {
    name: "Cinder Ridge", color: "#e88742", rgb: "232,135,66",
    subtitle: "Segunda evolução · desbloqueio de especialização",
    phase: "Primeira escolha real",
    verdict: "Duelist e Knight definem a direção da Warrior; Sorcerer e Sage fazem o mesmo para Mage. Ainda não há um vencedor absoluto.",
    points: ["Escolhe pelo <b>estilo de jogo</b>", "Duelist entrega valor cedo", "Sorcerer exige mais investimento"],
    early: true, rows: []
  },
  3: {
    name: "Aqualis", color: "#64bfff", rgb: "100,191,255",
    subtitle: "Terceira evolução · reclass disponível",
    phase: "Primeiro meta consistente",
    verdict: "Archmage e Berserker lideram esta fase. Paladin e Arcanist continuam seguros, mas com impacto menor.",
    points: ["Archmage escala melhor com investimento", "Berserker oferece retorno mais imediato", "Reclass começa a ter valor estratégico"],
    rows: [
      { grade: "A", label: "Strong", classes: ["Archmage", "Berserker"] },
      { grade: "B", label: "Solid", classes: ["Paladin", "Arcanist"] }
    ]
  },
  4: {
    name: "Loong Haven", color: "#d9bd4a", rgb: "217,189,74",
    subtitle: "Quarta evolução · Season 2",
    phase: "Pico de Conqueror",
    verdict: "Conqueror é a opção mais completa. Destroyer e Guardian mantêm excelente desempenho; Dominator é consistente, mas menos dominante.",
    points: ["Conqueror: melhor pacote geral", "Guardian: escolha estável e segura", "Dominator: sólido em controlo"],
    rows: [
      { grade: "S", label: "Top pick", classes: ["Conqueror"] },
      { grade: "A", label: "Strong", classes: ["Destroyer", "Guardian"] },
      { grade: "B", label: "Solid", classes: ["Dominator"] }
    ]
  },
  5: {
    name: "Aethyris", color: "#aaa8ff", rgb: "170,168,255",
    subtitle: "Quinta evolução",
    phase: "Meta de Prophet",
    verdict: "Prophet assume a liderança. Magister e Templar continuam fortes, enquanto Ravager torna-se uma escolha mais situacional.",
    points: ["Prophet domina utilidade e consistência", "Magister e Templar têm boa estabilidade", "Ravager perde eficiência relativa"],
    rows: [
      { grade: "S", label: "Top pick", classes: ["Prophet"] },
      { grade: "A", label: "Strong", classes: ["Magister", "Templar"] },
      { grade: "C", label: "Situational", classes: ["Ravager"], avoid: true }
    ]
  },
  6: {
    name: "Hapadi", color: "#f05275", rgb: "240,82,117",
    subtitle: "Sexta evolução",
    phase: "Escala de endgame",
    verdict: "Reaver lidera com clareza. Cataclyst mantém ótimo dano, Empyrean oferece segurança e Oracle fica dependente da composição.",
    points: ["Reaver: melhor pressão geral", "Cataclyst: dano muito competitivo", "Oracle: desempenho condicionado pela equipa"],
    rows: [
      { grade: "S", label: "Top pick", classes: ["Reaver"] },
      { grade: "A", label: "Strong", classes: ["Cataclyst"] },
      { grade: "B", label: "Solid", classes: ["Empyrean"] },
      { grade: "C", label: "Situational", classes: ["Oracle"], avoid: true }
    ]
  },
  7: {
    name: "Ignis", color: "#ff6464", rgb: "255,100,100",
    subtitle: "Sétima evolução",
    phase: "Endgame atual",
    verdict: "Voidcaller e Seraph formam o topo atual. Annihilator e Ascendant continuam viáveis, mas com menor impacto global.",
    points: ["Voidcaller: teto de dano elevado", "Seraph: pacote defensivo superior", "Annihilator e Ascendant permanecem sólidos"],
    rows: [
      { grade: "S", label: "Top pick", classes: ["Voidcaller", "Seraph"] },
      { grade: "B", label: "Solid", classes: ["Annihilator", "Ascendant"] }
    ]
  }
};

const classInfo = {
  Berserker: ["Duelist line", "duelist", "BE"], Conqueror: ["Duelist line", "duelist", "CO"], Ravager: ["Duelist line", "duelist", "RA"], Reaver: ["Duelist line", "duelist", "RE"], Annihilator: ["Duelist line", "duelist", "AN"],
  Paladin: ["Knight line", "knight", "PA"], Guardian: ["Knight line", "knight", "GU"], Templar: ["Knight line", "knight", "TE"], Empyrean: ["Knight line", "knight", "EM"], Seraph: ["Knight line", "knight", "SE"],
  Archmage: ["Sorcerer line", "sorcerer", "AR"], Destroyer: ["Sorcerer line", "sorcerer", "DE"], Magister: ["Sorcerer line", "sorcerer", "MA"], Cataclyst: ["Sorcerer line", "sorcerer", "CA"], Voidcaller: ["Sorcerer line", "sorcerer", "VO"],
  Arcanist: ["Sage line", "sage", "AR"], Dominator: ["Sage line", "sage", "DO"], Prophet: ["Sage line", "sage", "PR"], Oracle: ["Sage line", "sage", "OR"], Ascendant: ["Sage line", "sage", "AS"]
};

const gradeColors = { S: "#ff747b", A: "#58d889", B: "#72d8ca", C: "#a9b5ca" };

function classCard(name, avoid = false) {
  const [line, type, initials] = classInfo[name];
  return `<article class="class-rank-card class-rank-card--${type}${avoid ? ' is-avoid' : ''}" data-initials="${initials}">
    <strong>${name}</strong><small>${line}</small>
  </article>`;
}

function modeSwitcher() {
  return `<div class="mode-switcher">${modes.map(mode => `<button class="mode-button${mode === activeMode ? ' active' : ''}" data-mode="${mode}">${mode}</button>`).join('')}</div>`;
}

function rankBoard(region) {
  const lanes = region.rows.map(row => {
    const cards = row.classes.map((name, index) => classCard(name, row.avoid && index === row.classes.length - 1)).join('');
    return `<div class="rank-lane" style="--grade:${gradeColors[row.grade]}">
      <div class="rank-lane__grade"><strong>${row.grade}</strong><small>${row.label}</small></div>
      <div class="rank-lane__classes">${cards}</div>
    </div>`;
  }).join('');

  return `<section class="mode-board">
    <div class="mode-board__top">
      <div><span class="section-kicker">Ranking atual</span><h3>${activeMode}</h3><p>Classificação editorial para ${region.name}.</p></div>
      ${modeSwitcher()}
    </div>
    <div class="rank-lanes">${lanes}</div>
  </section>`;
}

function earlyBoard(region, tier) {
  if (tier === 1) {
    return `<section class="early-paths">
      <span class="section-kicker">Classes base</span>
      <h3>Aqui a escolha é apenas entre Warrior e Mage</h3>
      <p>${region.verdict}</p>
      <div class="path-choice-grid path-choice-grid--base">
        <article class="path-choice path-choice--warrior"><strong>Warrior</strong><span>Classe base física</span><p>Linha focada em combate corpo a corpo, progressão direta e acesso futuro aos ramos Duelist e Knight.</p></article>
        <article class="path-choice path-choice--mage"><strong>Mage</strong><span>Classe base mágica</span><p>Linha focada em magia, utilidade e escalabilidade, abrindo caminho para Sorcerer ou Sage.</p></article>
      </div>
    </section>`;
  }

  return `<section class="early-paths">
    <span class="section-kicker">Escolha de progressão</span>
    <h3>Sem tier obrigatório nesta fase</h3>
    <p>${region.verdict}</p>
    <div class="path-choice-grid">
      <article class="path-choice path-choice--duelist"><strong>Duelist</strong><span>Warrior ofensivo</span><p>Valor imediato, pressão e progressão direta.</p></article>
      <article class="path-choice path-choice--knight"><strong>Knight</strong><span>Warrior defensivo</span><p>Maior segurança, resistência e estabilidade.</p></article>
      <article class="path-choice path-choice--sorcerer"><strong>Sorcerer</strong><span>Mage dano</span><p>Escala elevada, mas exige investimento consistente.</p></article>
      <article class="path-choice path-choice--sage"><strong>Sage</strong><span>Mage controlo</span><p>Utilidade, summon e controlo do campo.</p></article>
    </div>
  </section>`;
}

function renderTier(tier) {
  const region = regions[tier];
  const stage = document.getElementById('tierStage');
  stage.style.setProperty('--region', region.color);
  stage.style.setProperty('--region-rgb', region.rgb);

  stage.innerHTML = `
    <div class="region-overview">
      <section class="region-banner">
        <span class="region-banner__tier">Region T${tier}</span>
        <h2>${region.name}</h2>
        <p>${region.subtitle}</p>
        <div class="region-banner__meta"><span>${region.phase}</span><span>${tier === 1 ? 'Classes base' : `${tier}.ª evolução`}</span></div>
      </section>
      <aside class="verdict-card">
        <span class="verdict-card__badge">Hub verdict</span>
        <h3>${region.phase}</h3>
        <p>${region.verdict}</p>
        <div class="verdict-points">${region.points.map(point => `<div class="verdict-point">${point}</div>`).join('')}</div>
      </aside>
    </div>
    ${region.early ? earlyBoard(region, tier) : rankBoard(region)}
  `;

  document.querySelectorAll('.region-card').forEach(button => {
    button.classList.toggle('active', Number(button.dataset.tier) === tier);
  });

  document.querySelectorAll('.mode-button').forEach(button => {
    button.addEventListener('click', () => {
      activeMode = button.dataset.mode;
      renderTier(tier);
    });
  });

  localStorage.setItem('sxs-tierlist-region', String(tier));
}

document.querySelectorAll('.region-card').forEach(button => {
  button.addEventListener('click', () => renderTier(Number(button.dataset.tier)));
});

const savedTier = Number(localStorage.getItem('sxs-tierlist-region'));
renderTier(regions[savedTier] ? savedTier : 1);
