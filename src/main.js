import './style.css';

const app = document.querySelector('#app');

let currentScreen = 'main';
let currentSettingsTab = 'keyboard';
let rooms = [];
let waitingForBind = null;

const defaultSettings = {
  binds: {
    forward: { code: 'KeyW', label: 'W' },
    backward: { code: 'KeyS', label: 'S' },
    left: { code: 'KeyA', label: 'A' },
    right: { code: 'KeyD', label: 'D' },
    jump: { code: 'Space', label: 'SPACE' },
    crouch: { code: 'ControlLeft', label: 'CTRL' },
    interact: { code: 'KeyE', label: 'E' },
    scoreboard: { code: 'Tab', label: 'TAB' },
    menu: { code: 'Escape', label: 'ESC' }
  },
  quality: 'high',
  brightness: 100,
  masterVolume: 80,
  musicVolume: 60,
  effectsVolume: 80,
  showFPS: true,
  language: 'ru',
  interfaceScale: 100
};

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem('browserArenaSettings'));
    if (!saved) return structuredClone(defaultSettings);

    return {
      ...defaultSettings,
      ...saved,
      binds: {
        ...defaultSettings.binds,
        ...(saved.binds || {})
      }
    };
  } catch {
    return structuredClone(defaultSettings);
  }
}

let settings = loadSettings();

function saveSettings() {
  localStorage.setItem(
    'browserArenaSettings',
    JSON.stringify(settings)
  );
}

function applySettings() {
  document.documentElement.style.setProperty(
    '--brightness',
    settings.brightness / 100
  );

  document.documentElement.style.setProperty(
    '--interface-scale',
    settings.interfaceScale / 100
  );
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  })[char]);
}

function footer() {
  return `
    <footer class="footer subpage-footer">
      <span>BROWSER ARENA © 2026</span>
      <span>PROTOTYPE 0.3</span>
      <span>РАЗРАБОТАНО САЙТ СТУДИЯ</span>
    </footer>
  `;
}

function backButton() {
  return `
    <button class="back-btn" data-action="back">
      ← НАЗАД
    </button>
  `;
}

function settingsTabs() {
  const tabs = [
    ['keyboard', 'УПРАВЛЕНИЕ'],
    ['video', 'ВИДЕО'],
    ['audio', 'ЗВУК'],
    ['game', 'ИГРА'],
    ['network', 'СЕТЬ']
  ];

  return `
    <div class="settings-tabs">
      ${tabs.map(([id, title]) => `
        <button
          class="settings-tab ${currentSettingsTab === id ? 'active' : ''}"
          data-tab="${id}">
          ${title}
        </button>
      `).join('')}
    </div>
  `;
}

function settingRow(title, description, control) {
  return `
    <div class="config-row">
      <div class="config-info">
        <h3>${title}</h3>
        <p>${description}</p>
      </div>
      <div class="config-control">${control}</div>
    </div>
  `;
}

function rangeControl(name, value, min = 0, max = 100) {
  return `
    <div class="range-control">
      <input
        type="range"
        min="${min}"
        max="${max}"
        value="${value}"
        data-setting="${name}"
      >
      <span data-output="${name}">${value}%</span>
    </div>
  `;
}

function toggleControl(name, checked) {
  return `
    <label class="toggle">
      <input
        type="checkbox"
        data-setting="${name}"
        ${checked ? 'checked' : ''}
      >
      <span class="toggle-slider"></span>
    </label>
  `;
}

function selectControl(name, value, options) {
  return `
    <select data-setting="${name}" class="config-select">
      ${options.map(([optionValue, label]) => `
        <option
          value="${optionValue}"
          ${value === optionValue ? 'selected' : ''}>
          ${label}
        </option>
      `).join('')}
    </select>
  `;
}

function renderKeyboardSettings() {
  const actions = [
    ['forward', 'Движение вперёд', 'Перемещение вперёд'],
    ['backward', 'Движение назад', 'Перемещение назад'],
    ['left', 'Движение влево', 'Перемещение влево'],
    ['right', 'Движение вправо', 'Перемещение вправо'],['jump', 'Прыжок', 'Основное действие прыжка'],
    ['crouch', 'Присесть', 'Изменение положения персонажа'],
    ['interact', 'Взаимодействие', 'Использовать объекты'],
    ['scoreboard', 'Таблица игроков', 'Открыть таблицу участников'],
    ['menu', 'Игровое меню', 'Открыть меню']
  ];

  return `
    <div class="config-heading">
      <span>КЛАВИАТУРА</span>
      <span>НАЗНАЧЕНИЕ КЛАВИШ</span>
    </div>

    <div class="bind-list">
      ${actions.map(([id, title, description]) => `
        <div class="bind-row">
          <div class="config-info">
            <h3>${title}</h3>
            <p>${description}</p>
          </div>

          <button
            class="bind-button ${waitingForBind === id ? 'waiting' : ''}"
            data-bind="${id}">
            ${waitingForBind === id
              ? 'НАЖМИ КЛАВИШУ'
              : escapeHTML(settings.binds[id].label)}
          </button>
        </div>
      `).join('')}
    </div>

    <p class="settings-hint">
      Нажми на назначенную клавишу, затем нажми новую.
      Повторное назначение одной клавиши запрещено.
    </p>

    <button class="secondary-btn" data-action="reset-binds">
      ВОССТАНОВИТЬ СТАНДАРТНЫЕ КЛАВИШИ
    </button>
  `;
}

function renderVideoSettings() {
  return `
    <div class="config-heading">
      <span>ИЗОБРАЖЕНИЕ</span>
      <span>ПАРАМЕТРЫ</span>
    </div>

    ${settingRow(
      'КАЧЕСТВО ГРАФИКИ',
      'Предпочитаемый уровень качества',
      selectControl('quality', settings.quality, [
        ['low', 'Низкое'],
        ['medium', 'Среднее'],
        ['high', 'Высокое']
      ])
    )}

    ${settingRow(
      'ЯРКОСТЬ',
      'Уровень яркости интерфейса',
      rangeControl('brightness', settings.brightness)
    )}

    ${settingRow(
      'МАСШТАБ ИНТЕРФЕЙСА',
      'Размер элементов меню',
      rangeControl('interfaceScale', settings.interfaceScale, 80, 120)
    )}

    ${settingRow(
      'РАЗРЕШЕНИЕ',
      'Текущий размер окна браузера',
      `<span class="setting-value">${window.innerWidth} × ${window.innerHeight}</span>`
    )}

    <button class="secondary-btn" data-action="fullscreen">
      ПОЛНОЭКРАННЫЙ РЕЖИМ
    </button>

    <p class="settings-hint">
      Качество графики будет применяться после подключения
      игрового движка. Размер окна определяется браузером.
    </p>
  `;
}

function renderAudioSettings() {
  return `
    <div class="config-heading">
      <span>ГРОМКОСТЬ</span>
      <span>УРОВЕНЬ</span>
    </div>

    ${settingRow(
      'ОБЩАЯ ГРОМКОСТЬ',
      'Общий уровень звука',
      rangeControl('masterVolume', settings.masterVolume)
    )}

    ${settingRow(
      'МУЗЫКА',
      'Громкость фоновой музыки',
      rangeControl('musicVolume', settings.musicVolume)
    )}

    ${settingRow(
      'ЗВУКОВЫЕ ЭФФЕКТЫ',
      'Громкость звуков интерфейса и игры',
      rangeControl('effectsVolume', settings.effectsVolume)
    )}

    <p class="settings-hint">
      Значения сохраняются. Реальное управление звуком
      заработает после подключения аудиосистемы.
    </p>
  `;
}

function renderGameSettings() {
  return `
    <div class="config-heading">
      <span>ОБЩИЕ ПАРАМЕТРЫ</span>
      <span>ЗНАЧЕНИЕ</span>
    </div>

    ${settingRow(
      'СЧЁТЧИК FPS',
      'Отображение кадров в секунду',
      toggleControl('showFPS', settings.showFPS)
    )}

    ${settingRow(
      'ЯЗЫК ИНТЕРФЕЙСА',
      'Язык меню',
      selectControl('language', settings.language, [
        ['ru', 'Русский'],
        ['en', 'English']
      ])
    )}

    <p class="settings-hint">
      Переключение языка и счётчик FPS будут подключены
      к игровому интерфейсу на следующем этапе.
    </p>
  `;
}

function renderNetworkSettings() {
  return `
    <div class="config-heading">
      <span>СЕТЕВОЕ ПОДКЛЮЧЕНИЕ</span>
      <span>СТАТУС</span>
    </div>

    ${settingRow(
      'РЕЖИМ ПОДКЛЮЧЕНИЯ',
      'Сетевой сервер',
      '<span class="setting-value offline">OFFLINE</span>'
    )}

    ${settingRow('ЗАДЕРЖКА',
      'Время отклика сервера',
      '<span class="setting-value">N/A</span>'
    )}

    ${settingRow(
      'ПОТЕРЯ ПАКЕТОВ',
      'Состояние сетевого соединения',
      '<span class="setting-value">N/A</span>'
    )}

    <p class="settings-hint">
      Онлайн-сервер ещё не подключён. Эти показатели
      появятся после реализации мультиплеера.
    </p>
  `;
}

function renderSettingsContent() {
  switch (currentSettingsTab) {
    case 'keyboard':
      return renderKeyboardSettings();
    case 'video':
      return renderVideoSettings();
    case 'audio':
      return renderAudioSettings();
    case 'game':
      return renderGameSettings();
    case 'network':
      return renderNetworkSettings();
    default:
      return renderKeyboardSettings();
  }
}

function renderSettings() {
  return `
    <main class="subpage settings-page">
      ${backButton()}

      <div class="eyebrow">OPTIONS / CONFIGURATION</div>
      <h1>НАСТРОЙКИ</h1>

      <div class="settings-window">
        <div class="settings-window-title">
          <span>BROWSER ARENA — CONFIGURATION</span>
          <span>BA / 003</span>
        </div>

        ${settingsTabs()}

        <div class="settings-content">
          ${renderSettingsContent()}
        </div>

        <div class="settings-actions">
          <button class="secondary-btn" data-action="reset-settings">
            СБРОСИТЬ ВСЕ НАСТРОЙКИ
          </button>
          <span class="save-status">ИЗМЕНЕНИЯ СОХРАНЯЮТСЯ АВТОМАТИЧЕСКИ</span>
        </div>
      </div>

      ${footer()}
    </main>
  `;
}

function render() {
  if (currentScreen === 'main') {
    app.innerHTML = `
      <div class="background"></div>

      <main class="layout">
        <header class="topbar">
          <div class="logo">BROWSER<span>ARENA</span></div>
          <div class="online-status">
            <span class="status-dot"></span>
            OFFLINE PROTOTYPE
          </div>
        </header>

        <section class="hero">
          <div class="hero-content">
            <div class="eyebrow">MULTIPLAYER EXPERIENCE</div>
            <h1>ENTER THE<br><span>ARENA.</span></h1>

            <p class="description">
              Создавай комнаты, собирай команду
              и соревнуйся с другими игроками.
            </p>

            <div class="menu-buttons">
              <button class="primary-btn" data-action="find">
                <span>01</span> НАЙТИ КОМНАТУ <b>↗</b>
              </button>

              <button class="menu-btn" data-action="create">
                <span>02</span> СОЗДАТЬ КОМНАТУ <b>↗</b>
              </button>

              <button class="menu-btn" data-action="settings">
                <span>03</span> НАСТРОЙКИ <b>↗</b>
              </button>
            </div>
          </div>

          <div class="hero-visual">
            <div class="visual-circle"></div>
            <div class="visual-cross">+</div>
            <div class="visual-label">BA / 001</div>
            <div class="visual-number">01</div>
            <div class="visual-caption">
              <span>TACTICAL MULTIPLAYER</span>
              <span>EST. 2026</span>
            </div>
          </div>
        </section>

        <footer class="footer">
          <span>BROWSER ARENA © 2026</span>
          <span>PROTOTYPE 0.3</span>
          <span>РАЗРАБОТАНО САЙТ СТУДИЯ</span>
        </footer>
      </main>
    `;
  }

  if (currentScreen === 'find') {
    app.innerHTML = `
      <main class="subpage">
        ${backButton()}
        <div class="eyebrow">MULTIPLAYER / ROOMS</div>
        <h1>НАЙТИ <span>КОМНАТУ</span></h1>
        <p class="description">Выбери комнату для подключения.</p>

        <div class="room-list">
          ${rooms.length ? rooms.map((room, i) => `
            <div class="room-card">
              <div>
                <span class="room-index">ROOM 0${i + 1}</span>
                <h3>${escapeHTML(room.name)}</h3><p>${room.players}/${room.size} ИГРОКОВ</p>
              </div>
              <button class="small-btn" data-room="${i}">ВЫБРАТЬ</button>
            </div>
          `).join('') : `
            <div class="empty-state">
              <div class="empty-icon">◎</div>
              <h3>КОМНАТ ПОКА НЕТ</h3>
              <p>Создай первую комнату.</p>
            </div>
          `}
        </div>

        <button class="primary-btn create-bottom" data-action="create">
          СОЗДАТЬ КОМНАТУ ↗
        </button>

        ${footer()}
      </main>
    `;
  }

  if (currentScreen === 'create') {
    app.innerHTML = `
      <main class="subpage">
        ${backButton()}
        <div class="eyebrow">MULTIPLAYER / NEW ROOM</div>
        <h1>СОЗДАТЬ <span>КОМНАТУ</span></h1>

        <div class="form-panel">
          <label>НАЗВАНИЕ КОМНАТЫ</label>
          <input id="room-name" maxlength="24"
            placeholder="Например, Arena 01">

          <label>КОЛИЧЕСТВО ИГРОКОВ</label>
          <select id="room-size">
            <option value="4">4 игрока</option>
            <option value="6">6 игроков</option>
            <option value="8" selected>8 игроков</option>
          </select>

          <button class="primary-btn" id="create-room">
            СОЗДАТЬ ↗
          </button>

          <p class="form-note">
            Сейчас комнаты работают только в этом прототипе.
          </p>
        </div>

        ${footer()}
      </main>
    `;
  }

  if (currentScreen === 'settings') {
    app.innerHTML = renderSettings();
  }

  if (currentScreen === 'lobby') {
    app.innerHTML = `
      <main class="subpage">
        ${backButton()}
        <div class="eyebrow">MULTIPLAYER / LOBBY</div>
        <h1>КОМНАТА <span>СОЗДАНА</span></h1>

        <div class="form-panel">
          <div class="lobby-code">
            ${escapeHTML(rooms[rooms.length - 1]?.name || '')}
          </div>

          <p class="description">
            Локальная демонстрационная комната.
            Онлайн-подключение появится позже.
          </p>

          <button class="primary-btn" data-action="find">
            К СПИСКУ КОМНАТ ↗
          </button>
        </div>

        ${footer()}
      </main>
    `;
  }

  applySettings();
}

function formatKey(event) {
  const special = {
    ' ': 'SPACE',
    Escape: 'ESC',
    Control: 'CTRL',
    Shift: 'SHIFT',
    Alt: 'ALT',
    Tab: 'TAB',
    Enter: 'ENTER',
    Backspace: 'BACKSPACE',
    ArrowUp: '↑',
    ArrowDown: '↓',
    ArrowLeft: '←',
    ArrowRight: '→'
  };

  return special[event.key] || event.key.toUpperCase();
}

function handleBindKey(event) {
  if (!waitingForBind) return;

  event.preventDefault();
  event.stopPropagation();

  if (event.code === 'Escape') {
    waitingForBind = null;
    render();
    return;
  }

  if (event.repeat) return;

  const duplicate = Object.entries(settings.binds).find(
    ([id, bind]) =>
      id !== waitingForBind && bind.code === event.code
  );

  if (duplicate) {
    alert(`Эта клавиша уже назначена: ${duplicate[0]}`);
    waitingForBind = null;
    render();
    return;
  }

  settings.binds[waitingForBind] = {
    code: event.code,
    label: formatKey(event)
  };

  waitingForBind = null;
  saveSettings();
  render();
}

document.addEventListener('keydown', handleBindKey, true);

app.addEventListener('click', async event => {
  const button = event.target.closest('button');
  if (!button) return;

  if (button.dataset.bind) {
    waitingForBind = button.dataset.bind;
    render();
    return;
  }

  if (button.dataset.tab) {
    currentSettingsTab = button.dataset.tab;
    waitingForBind = null;
    render();
    return;
  }

  if (button.dataset.action) {
    const action = button.dataset.action;

    if (action === 'back') {
      waitingForBind = null;
      currentScreen = 'main';
      render();
      return;
    }

    if (action === 'reset-binds') {
      settings.binds = structuredClone(defaultSettings.binds);waitingForBind = null;
      saveSettings();
      render();
      return;
    }

    if (action === 'reset-settings') {
      settings = structuredClone(defaultSettings);
      waitingForBind = null;
      saveSettings();
      render();
      return;
    }

    if (action === 'fullscreen') {
      try {
        if (!document.fullscreenElement) {
          await document.documentElement.requestFullscreen();
        } else {
          await document.exitFullscreen();
        }
      } catch {
        alert('Полноэкранный режим недоступен в этом браузере.');
      }
      return;
    }

    currentScreen = action;
    render();
    return;
  }

  if (button.id === 'create-room') {
    const name = document.querySelector('#room-name').value.trim();
    const size = Number(document.querySelector('#room-size').value);

    if (!name) {
      alert('Введи название комнаты.');
      return;
    }

    rooms.push({ name, players: 1, size });
    currentScreen = 'lobby';
    render();
    return;
  }

  if (button.dataset.room !== undefined) {
    alert('Подключение к онлайн-комнатам появится после создания сервера.');
  }
});

function updateSetting(name, value) {
  if (!(name in settings)) return;

  if (typeof settings[name] === 'number') {
    settings[name] = Number(value);
  } else {
    settings[name] = value;
  }

  saveSettings();
  applySettings();
}

app.addEventListener('input', event => {
  const control = event.target;
  const name = control.dataset.setting;

  if (!name) return;

  updateSetting(name, control.type === 'checkbox'
    ? control.checked
    : control.value);

  const output = app.querySelector(`[data-output="${name}"]`);
  if (output) output.textContent = `${control.value}%`;
});

app.addEventListener('change', event => {
  const control = event.target;
  const name = control.dataset.setting;

  if (!name) return;

  updateSetting(name, control.type === 'checkbox'
    ? control.checked
    : control.value);

  if (control.tagName === 'SELECT') {
    render();
  }
});

render();