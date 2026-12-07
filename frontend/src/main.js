import { store } from './store/state.js';
import { renderHeader, bindHeaderEvents } from './components/Header.js';
import { renderSidebar, bindSidebarEvents } from './components/Sidebar.js';
import { renderLoginView, bindLoginEvents } from './views/LoginView.js';
import { renderWorkerRouter, bindWorkerEvents } from './views/worker/index.js';
import { renderRespRouter, bindRespEvents } from './views/resp/index.js';
import { renderAdminRouter, bindAdminEvents } from './views/admin/index.js';

const appRoot = document.getElementById('app');

function renderApp() {
  if (!store.currentUser) {
    appRoot.innerHTML = renderLoginView();
    bindLoginEvents();
    return;
  }

  const role = store.activeRole;
  const mainHTML =
    role === 'admin' ? renderAdminRouter() :
    role === 'resp'  ? renderRespRouter() :
                       renderWorkerRouter();

  appRoot.innerHTML = `
    ${renderHeader()}
    <div class="lay">
      ${renderSidebar()}
      <main id="main-view">${mainHTML}</main>
    </div>
  `;

  bindHeaderEvents();
  bindSidebarEvents();

  if (role === 'admin') bindAdminEvents();
  else if (role === 'resp') bindRespEvents();
  else bindWorkerEvents();
}

store.subscribe(renderApp);
document.documentElement.setAttribute('data-theme', store.theme);
renderApp();
