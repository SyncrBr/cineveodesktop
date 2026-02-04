/* eslint-disable @typescript-eslint/no-explicit-any */
import { app, BrowserWindow, ipcMain, net } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';

// IMPORTANTE: Em ESM, referenciamos o arquivo final ou sem extensão. 
// Se o TSC compilar para .js, o Node encontrará.
import { loginWithAppToken } from './database.ts'; 
import { sessionStore } from './store.ts';
import { registerViewsHandlers } from './handlers/views.handler.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    autoHideMenuBar: true,
    backgroundColor: '#0f0f0f',
    webPreferences: {
      // O TSC transforma preload.ts em preload.js. O Electron precisa do .js
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  // DETERMINA SE ESTÁ EM DEV
  const isDev = !app.isPackaged || process.env.NODE_ENV === 'development';

  if (isDev) {
    // Carrega a URL do servidor local do Vite
    win.loadURL('http://localhost:5173').catch((err) => {
      console.error("Erro ao carregar URL do Vite:", err);
    });
    
    // Abre o console automaticamente para você ver erros de rede/front
    win.webContents.openDevTools();
  } else {
    // Em produção, carrega o arquivo buildado dentro de dist
    // Ajuste o caminho se sua estrutura for diferente
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

// --- HANDLERS DE AUTENTICAÇÃO ---

ipcMain.handle('auth:login', async (_, token: string) => {
  try {
    const user = await loginWithAppToken(token);
    
    if (user) {
      sessionStore.set({ token, user });
      return { success: true, user };
    }
    
    return { success: false, error: 'Token inválido ou expirado' };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('auth:check', async () => {
  const session = sessionStore.get();
  return session && session.user ? session.user : null;
});

ipcMain.handle('auth:logout', async () => {
  sessionStore.clear();
  return true;
});

// --- MONITORAMENTO DE REDE ---
ipcMain.handle('network:status', () => {
  return net.isOnline();
});

app.whenReady().then(() => {
  // Registra os handlers de Views (API)
  registerViewsHandlers();

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});