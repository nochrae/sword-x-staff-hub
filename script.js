const menuButton = document.getElementById("menuButton");
const mainNav = document.getElementById("mainNav");

if (menuButton && mainNav) {
  menuButton.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });
}

/*
 * CONFIGURAÇÃO DA ROADMAP
 *
 * O dia do servidor muda todos os dias às 14:00 em Portugal.
 * A data abaixo foi configurada para o Dia 1 começar em:
 * 4 de junho de 2026, às 14:00, em Portugal.
 *
 * Para alterar no futuro, basta mudar SERVER_START_LOCAL.
 */
const PORTUGAL_TIME_ZONE = "Europe/Lisbon";
const RESET_HOUR = 14;
const TOTAL_ROADMAP_DAYS = 215;

/*
 * Dias de abertura de cada região.
 * Estes valores controlam a posição visual dos nomes na barra.
 */
const ROADMAP_MILESTONES = {
  verdantglade: 1,
  "cinder-ridge": 4,
  aqualis: 12,
  "loong-haven": 47,
  aethyris: 114,
  hapadi: 215,
  ignis: 260
};

const SERVER_START_LOCAL = {
  year: 2026,
  month: 6,
  day: 5,
  hour: 14,
  minute: 0,
  second: 0
};

/*
 * Loong Haven foi colocado como início do Dia 47.
 * Esta constante é fácil de alterar quando confirmarmos o dia exato.
 */
const LOONG_HAVEN_DAY = 47;

const SEASON_2_LOCAL = {
  year: 2026,
  month: 7,
  day: 21,
  hour: 14,
  minute: 0,
  second: 0
};

const portugalFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: PORTUGAL_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23"
});

function getZonedParts(date, timeZone = PORTUGAL_TIME_ZONE) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23"
  }).formatToParts(date);

  return Object.fromEntries(
    parts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, Number(part.value)])
  );
}

/*
 * Converte uma data/hora civil de Portugal num instante UTC.
 * A iteração torna o cálculo robusto às mudanças entre hora de verão e inverno.
 */
function zonedLocalToUtc(localParts, timeZone = PORTUGAL_TIME_ZONE) {
  const desiredAsUtc = Date.UTC(
    localParts.year,
    localParts.month - 1,
    localParts.day,
    localParts.hour || 0,
    localParts.minute || 0,
    localParts.second || 0
  );

  let guess = desiredAsUtc;

  for (let index = 0; index < 4; index += 1) {
    const actual = getZonedParts(new Date(guess), timeZone);
    const actualAsUtc = Date.UTC(
      actual.year,
      actual.month - 1,
      actual.day,
      actual.hour,
      actual.minute,
      actual.second
    );

    const difference = desiredAsUtc - actualAsUtc;
    guess += difference;

    if (difference === 0) {
      break;
    }
  }

  return new Date(guess);
}

function addCalendarDays(localParts, days) {
  const date = new Date(Date.UTC(
    localParts.year,
    localParts.month - 1,
    localParts.day + days,
    localParts.hour || 0,
    localParts.minute || 0,
    localParts.second || 0
  ));

  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
    hour: date.getUTCHours(),
    minute: date.getUTCMinutes(),
    second: date.getUTCSeconds()
  };
}

function getNextPortugalReset(now) {
  const localNow = getZonedParts(now);
  const todayResetLocal = {
    year: localNow.year,
    month: localNow.month,
    day: localNow.day,
    hour: RESET_HOUR,
    minute: 0,
    second: 0
  };

  const todayReset = zonedLocalToUtc(todayResetLocal);

  if (now.getTime() < todayReset.getTime()) {
    return todayReset;
  }

  return zonedLocalToUtc(addCalendarDays(todayResetLocal, 1));
}

function formatDuration(totalMilliseconds, includeDays = false) {
  const totalSeconds = Math.max(0, Math.floor(totalMilliseconds / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (value) => String(value).padStart(2, "0");

  if (includeDays) {
    return {
      days: pad(days),
      hours: pad(hours),
      minutes: pad(minutes),
      seconds: pad(seconds)
    };
  }

  const totalHours = Math.floor(totalSeconds / 3600);
  return `${pad(totalHours)}:${pad(minutes)}:${pad(seconds)}`;
}

function updateDailyReset(now) {
  const nextReset = getNextPortugalReset(now);
  const remaining = nextReset.getTime() - now.getTime();

  const timer = document.getElementById("dailyResetTimer");
  const portugalTime = document.getElementById("portugalTime");

  if (timer) {
    timer.textContent = formatDuration(remaining);
  }

  if (portugalTime) {
    portugalTime.textContent = `Hora de Portugal: ${portugalFormatter.format(now).split(", ")[1]}`;
  }
}

function positionRoadmapMilestones() {
  // The new Sword x Staff roadmap uses an evenly spaced grid.
  // Positions are controlled by CSS rather than inline percentage offsets.
}

function updateRoadmapProgress(now) {
  const currentDay = window.SXSServers
    ? window.SXSServers.getDay(window.SXSServers.getSelected(), now)
    : 1;

  /*
   * The nodes are evenly spaced visually, but the regions do not last the
   * same number of days. Interpolate inside the active Timeline segment so
   * the fill reaches each region node on its exact opening day.
   * Ignis remains outside the confirmed 215-day roadmap.
   */
  const confirmedMilestones = [
    { name: "verdantglade", day: ROADMAP_MILESTONES.verdantglade, position: 0 / 6 },
    { name: "cinder-ridge", day: ROADMAP_MILESTONES["cinder-ridge"], position: 1 / 6 },
    { name: "aqualis", day: ROADMAP_MILESTONES.aqualis, position: 2 / 6 },
    { name: "loong-haven", day: ROADMAP_MILESTONES["loong-haven"], position: 3 / 6 },
    { name: "aethyris", day: ROADMAP_MILESTONES.aethyris, position: 4 / 6 },
    { name: "hapadi", day: ROADMAP_MILESTONES.hapadi, position: 5 / 6 }
  ];

  let visualProgress = confirmedMilestones[0].position;
  let activeIndex = 0;

  for (let index = 0; index < confirmedMilestones.length; index += 1) {
    if (currentDay >= confirmedMilestones[index].day) activeIndex = index;
  }

  if (currentDay >= confirmedMilestones.at(-1).day) {
    visualProgress = confirmedMilestones.at(-1).position;
  } else {
    const from = confirmedMilestones[activeIndex];
    const to = confirmedMilestones[activeIndex + 1];
    const segmentProgress = Math.min(1, Math.max(0,
      (currentDay - from.day) / Math.max(1, to.day - from.day)
    ));
    visualProgress = from.position + (to.position - from.position) * segmentProgress;
  }

  const timelinePercentage = Math.min(100, Math.max(0,
    ((currentDay - 1) / Math.max(1, TOTAL_ROADMAP_DAYS - 1)) * 100
  ));
  const visualPercentage = visualProgress * 100;

  const fill = document.getElementById("globalProgressFill");
  const track = document.getElementById("globalProgressTrack");
  const dayLabel = document.getElementById("serverDay");
  const heading = document.querySelector(".server-progress__heading strong");
  const selectedLanguage = localStorage.getItem("sxs-language") || "en";
  const isPortuguese = selectedLanguage === "pt";

  if (fill) fill.style.width = `${visualPercentage.toFixed(4)}%`;

  if (track) {
    track.setAttribute("aria-valuenow", timelinePercentage.toFixed(2));
    track.setAttribute(
      "aria-valuetext",
      isPortuguese
        ? `Dia ${currentDay} de ${TOTAL_ROADMAP_DAYS}`
        : `Day ${currentDay} of ${TOTAL_ROADMAP_DAYS}`
    );
  }

  if (dayLabel) {
    dayLabel.innerHTML = `<i aria-hidden="true">✦</i> ${isPortuguese ? "Dia" : "Day"} ${currentDay} / ${TOTAL_ROADMAP_DAYS}`;
  }

  const activeMilestone = confirmedMilestones[activeIndex];
  const nextMilestone = confirmedMilestones[activeIndex + 1] || null;
  const daysUntilNextMilestone = nextMilestone ? nextMilestone.day - currentDay : Infinity;
  const nextMilestoneIsImminent = daysUntilNextMilestone >= 1 && daysUntilNextMilestone <= 5;
  const highlightedMilestone = nextMilestoneIsImminent ? nextMilestone : activeMilestone;

  if (heading) {
    if (nextMilestone) {
      heading.textContent = isPortuguese
        ? `${document.querySelector(`[data-milestone="${nextMilestone.name}"] strong`)?.textContent || nextMilestone.name} aproxima-se`
        : `${document.querySelector(`[data-milestone="${nextMilestone.name}"] strong`)?.textContent || nextMilestone.name} is approaching`;
    } else {
      heading.textContent = isPortuguese ? "Hapadi está disponível" : "Hapadi is now available";
    }
  }

  document.querySelectorAll(".sxs-roadmap__node").forEach((node) => {
    const name = node.dataset.milestone;
    const milestoneDay = ROADMAP_MILESTONES[name];
    const label = node.querySelector("small");

    node.classList.remove("is-complete", "is-current", "is-next", "sxs-roadmap__node--featured");

    if (label) {
      label.textContent = isPortuguese
        ? (label.dataset.defaultPt || label.dataset.defaultEn || label.textContent)
        : (label.dataset.defaultEn || label.textContent);
    }

    if (name === "ignis") return;

    const isCurrent = name === activeMilestone.name;
    const isNextNode = Boolean(nextMilestone && name === nextMilestone.name);
    const isImminentNext = isNextNode && nextMilestoneIsImminent;

    node.classList.toggle("is-complete", milestoneDay < activeMilestone.day);
    node.classList.toggle("is-current", isCurrent);
    node.classList.toggle("is-next", isImminentNext);
    node.classList.toggle("sxs-roadmap__node--featured", name === highlightedMilestone.name);

    if (label && isCurrent) {
      label.textContent = isPortuguese ? "Reino Atual" : "Current Kingdom";
    } else if (label && isNextNode) {
      label.textContent = isPortuguese ? "A seguir" : "Up next";
    }
  });
}

function updateSeasonCountdown(now) {
  const selectedServer = window.SXSServers ? window.SXSServers.getSelected() : null;
  const selectedServerDay = window.SXSServers ? window.SXSServers.getDay(selectedServer, now) : 1;
  const milestones = [
    { nameEn: "Server Launch", namePt: "Lançamento do servidor", day: 1 },
    { nameEn: "Season 1", namePt: "Season 1", day: 12 },
    { nameEn: "Season 2", namePt: "Season 2", day: 47 },
    { nameEn: "Season 3", namePt: "Season 3", day: 114 },
    { nameEn: "Season 4", namePt: "Season 4", day: 215 }
  ];

  const activeMilestone = [...milestones].reverse().find((milestone) => selectedServerDay >= milestone.day) || milestones[0];
  const milestoneDate = window.SXSServers
    ? window.SXSServers.getDateForDay(activeMilestone.day, selectedServer)
    : zonedLocalToUtc(addCalendarDays(SERVER_START_LOCAL, activeMilestone.day - 1));
  const displayedDuration = formatDuration(now.getTime() - milestoneDate.getTime(), true);

  const ids = {
    seasonDays: displayedDuration.days,
    seasonHours: displayedDuration.hours,
    seasonMinutes: displayedDuration.minutes,
    seasonSeconds: displayedDuration.seconds
  };

  Object.entries(ids).forEach(([id, value]) => {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  });

  const panel = document.querySelector(".countdown-panel--season");
  if (!panel) return;

  panel.classList.add("is-live");
  const label = panel.querySelector(".countdown-panel__label");
  const meta = panel.querySelector(".countdown-panel__meta");
  const isPortuguese = (localStorage.getItem("sxs-language") || "en") === "pt";
  const milestoneName = isPortuguese ? activeMilestone.namePt : activeMilestone.nameEn;

  if (label) {
    if (activeMilestone.day === 1) {
      label.innerHTML = `<span class="status-dot"></span> ${isPortuguese ? "Servidor lançado há" : "Server has been live for"}`;
    } else {
      label.innerHTML = `<span class="status-dot"></span> ${milestoneName} ${isPortuguese ? "está ativa há" : "has been live for"}`;
    }
  }

  if (meta) {
    meta.textContent = activeMilestone.day === 1
      ? (isPortuguese ? "Lançamento no Dia 1" : "Launched on Day 1")
      : (isPortuguese ? `Começou no Dia ${activeMilestone.day}` : `Started on Day ${activeMilestone.day}`);
  }
}

function updateMilestoneCountdown(now) {
  const milestoneDate = window.SXSServers
    ? window.SXSServers.getDateForDay(LOONG_HAVEN_DAY)
    : zonedLocalToUtc(addCalendarDays(SERVER_START_LOCAL, LOONG_HAVEN_DAY - 1));
  const duration = formatDuration(milestoneDate.getTime() - now.getTime(), true);

  const values = {
    milestoneDays: duration.days,
    milestoneHours: duration.hours,
    milestoneMinutes: duration.minutes,
    milestoneSeconds: duration.seconds
  };

  Object.entries(values).forEach(([id, value]) => {
    const element = document.getElementById(id);
    if (element) {
      element.textContent = value;
    }
  });
}

function updateAllTimers() {
  const now = new Date();
  updateDailyReset(now);
  updateSeasonCountdown(now);
  updateRoadmapProgress(now);
  updateMilestoneCountdown(now);
}

positionRoadmapMilestones();
updateAllTimers();
setInterval(updateAllTimers, 1000);
