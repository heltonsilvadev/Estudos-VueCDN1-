// Importa o createApp do Vue (disponível globalmente pela CDN).
const { createApp } = Vue;

// Importa o componente raiz da aplicação.
import App from './components/App.js';

// Cria e monta a instância da aplicação Vue no elemento com id="app".
createApp(App).mount('#app');

// Ponto de entrada da aplicação:
// 1. Importa as dependências (Vue e o componente App).
// 2. Cria a instância do Vue com o componente App.
// 3. Monta a aplicação no DOM, injetando-a no <div id="app">.
