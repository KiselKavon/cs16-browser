import './style.css';

const app = document.querySelector('#app');

app.innerHTML = `
  <div class="menu">
    <div class="logo">BROWSER <span>ARENA</span></div>

    <div class="subtitle">MULTIPLAYER EXPERIENCE</div>

    <nav class="menu-buttons">
      <button id="find">НАЙТИ КОМНАТУ</button>
      <button id="create">СОЗДАТЬ КОМНАТУ</button>
      <button id="settings">НАСТРОЙКИ</button>
    </nav>

    <div class="footer">BROWSER ARENA · PROTOTYPE 0.1</div>
  </div>
`;

document.querySelector('#find').onclick = () => {
  alert('Список комнат скоро появится');
};

document.querySelector('#create').onclick = () => {
  alert('Создание комнаты скоро появится');
};

document.querySelector('#settings').onclick = () => {
  alert('Настройки скоро появятся');
};