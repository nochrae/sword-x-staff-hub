(() => {
  'use strict';

  const STORAGE_KEY = 'sxs-selected-server';
  const TIME_ZONE = 'Europe/Lisbon';
  const RESET_HOUR = 14;
  const TOTAL_DAYS = 215;

  /*
   * To add or update a server, edit only this list.
   * referenceDay is the server day at the Portugal reset identified by
   * referenceReset. The day then advances automatically at 14:00 Portugal.
   */
  const SERVERS = [
    {
      id: 'misty-isle',
      name: 'Misty Isle',
      referenceDay: 46,
      referenceReset: { year: 2026, month: 7, day: 20, hour: 14, minute: 0, second: 0 }
    },
    {
      id: 'witch-tea',
      name: 'Witch Tea',
      referenceDay: 46,
      referenceReset: { year: 2026, month: 7, day: 20, hour: 14, minute: 0, second: 0 }
    },
    {
      id: 'first-dawn',
      name: 'First Dawn',
      referenceDay: 64,
      referenceReset: { year: 2026, month: 7, day: 20, hour: 14, minute: 0, second: 0 }
    },
    {
      id: 'otherworld-inn',
      name: 'Otherworld Inn',
      referenceDay: 46,
      referenceReset: { year: 2026, month: 7, day: 20, hour: 14, minute: 0, second: 0 }
    },
    {
      id: 'alchemy-den',
      name: 'Alchemy Den',
      referenceDay: 46,
      referenceReset: { year: 2026, month: 7, day: 20, hour: 14, minute: 0, second: 0 }
    },
    {
      id: 'test-1',
      name: 'Test 1',
      referenceDay: 1,
      referenceReset: { year: 2026, month: 7, day: 20, hour: 14, minute: 0, second: 0 }
    },
    {
      id: 'test-2',
      name: 'Test 2',
      referenceDay: 7,
      referenceReset: { year: 2026, month: 7, day: 20, hour: 14, minute: 0, second: 0 }
    },
    {
      id: 'test-3',
      name: 'Test 3',
      referenceDay: 107,
      referenceReset: { year: 2026, month: 7, day: 20, hour: 14, minute: 0, second: 0 }
    }
  ];

  function zonedParts(date) {
    return Object.fromEntries(
      new Intl.DateTimeFormat('en-GB', {
        timeZone: TIME_ZONE,
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit',
        hourCycle: 'h23'
      }).formatToParts(date)
        .filter(part => part.type !== 'literal')
        .map(part => [part.type, Number(part.value)])
    );
  }

  function localToUtc(parts) {
    const desired = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour || 0, parts.minute || 0, parts.second || 0);
    let guess = desired;
    for (let i = 0; i < 4; i += 1) {
      const actual = zonedParts(new Date(guess));
      const actualUtc = Date.UTC(actual.year, actual.month - 1, actual.day, actual.hour, actual.minute, actual.second);
      const difference = desired - actualUtc;
      guess += difference;
      if (!difference) break;
    }
    return new Date(guess);
  }

  function addDays(parts, days) {
    const date = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + days, parts.hour || 0, parts.minute || 0, parts.second || 0));
    return {
      year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate(),
      hour: date.getUTCHours(), minute: date.getUTCMinutes(), second: date.getUTCSeconds()
    };
  }

  function selectedId() {
    const saved = localStorage.getItem(STORAGE_KEY);
    return SERVERS.some(server => server.id === saved) ? saved : SERVERS[0].id;
  }

  function getSelected() {
    return SERVERS.find(server => server.id === selectedId()) || SERVERS[0];
  }

  function getDay(server = getSelected(), now = new Date()) {
    const reference = localToUtc(server.referenceReset);
    const elapsedResets = Math.floor((now.getTime() - reference.getTime()) / 86400000);
    return Math.min(TOTAL_DAYS, Math.max(1, server.referenceDay + elapsedResets));
  }

  function getDateForDay(targetDay, server = getSelected()) {
    return localToUtc(addDays(server.referenceReset, targetDay - server.referenceDay));
  }

  function language() {
    return localStorage.getItem('sxs-language') === 'pt' ? 'pt' : 'en';
  }

  function selectorMarkup(compact = false) {
    const selected = getSelected();
    const label = language() === 'pt' ? 'Selecionar servidor' : 'Select server';
    return `
      <div class="server-selector${compact ? ' server-selector--compact' : ''}" data-server-selector>
        <button class="server-selector__button" type="button" aria-haspopup="listbox" aria-expanded="false" aria-label="${label}">
          <span class="status-dot"></span>
          <span class="server-selector__name">${selected.name}</span>
          <span class="server-selector__suffix">${language() === 'pt' ? 'Servidor' : 'Server'}</span>
          <span class="server-selector__chevron" aria-hidden="true">⌄</span>
        </button>
        <div class="server-selector__menu" role="listbox" hidden>
          ${SERVERS.map(server => `
            <button type="button" role="option" data-server-id="${server.id}" aria-selected="${server.id === selected.id}">
              <span><strong>${server.name}</strong><small>${language() === 'pt' ? 'Dia' : 'Day'} ${getDay(server)}</small></span>
              ${server.id === selected.id ? '<i aria-hidden="true">✓</i>' : ''}
            </button>`).join('')}
        </div>
      </div>`;
  }

  function bindSelector(root) {
    const shell = root.querySelector('[data-server-selector]');
    if (!shell) return;
    const trigger = shell.querySelector('.server-selector__button');
    const menu = shell.querySelector('.server-selector__menu');

    const close = () => {
      menu.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      shell.classList.remove('is-open');
    };

    trigger.addEventListener('click', event => {
      event.stopPropagation();
      const open = menu.hidden;
      document.querySelectorAll('[data-server-selector].is-open').forEach(other => {
        if (other !== shell) {
          other.classList.remove('is-open');
          other.querySelector('.server-selector__menu').hidden = true;
          other.querySelector('.server-selector__button').setAttribute('aria-expanded', 'false');
        }
      });
      menu.hidden = !open;
      trigger.setAttribute('aria-expanded', String(open));
      shell.classList.toggle('is-open', open);
    });

    menu.querySelectorAll('[data-server-id]').forEach(option => {
      option.addEventListener('click', () => {
        localStorage.setItem(STORAGE_KEY, option.dataset.serverId);
        window.dispatchEvent(new CustomEvent('sxs-server-change', { detail: getSelected() }));
        location.reload();
      });
    });

    document.addEventListener('click', event => {
      if (!shell.contains(event.target)) close();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') close();
    });
  }

  function installSelectors() {
    const homeTarget = document.querySelector('.hero__eyebrow');
    if (homeTarget) {
      homeTarget.outerHTML = selectorMarkup(false);
      bindSelector(document);
    }

    const timelinePage = document.body && document.body.classList.contains('timeline-page');
    if (timelinePage && !document.querySelector('.timeline-server-selector--floating [data-server-selector]')) {
      const wrap = document.createElement('div');
      wrap.className = 'timeline-server-selector timeline-server-selector--floating';
      wrap.innerHTML = selectorMarkup(true);
      document.body.appendChild(wrap);
      bindSelector(wrap);
    }
  }

  window.SXSServers = {
    list: SERVERS.map(server => ({ ...server })),
    getSelected,
    getDay,
    getDateForDay,
    totalDays: TOTAL_DAYS,
    storageKey: STORAGE_KEY
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', installSelectors);
  else installSelectors();
})();
