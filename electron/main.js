import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    titleBarStyle: 'hidden', // Custom window frame
    titleBarOverlay: {
      color: '#09090b',
      symbolColor: '#ffffff',
    },
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC handler for history
ipcMain.handle('get-history', async () => {
  try {
    const historyFilePath = path.join(app.getPath('userData'), 'request-history.json');
    if (fs.existsSync(historyFilePath)) {
      const data = fs.readFileSync(historyFilePath, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Failed to read history', error);
  }
  return [];
});

ipcMain.handle('save-history', async (event, historyList) => {
  try {
    const historyFilePath = path.join(app.getPath('userData'), 'request-history.json');
    fs.writeFileSync(historyFilePath, JSON.stringify(historyList, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('Failed to save history', error);
    return false;
  }
});

// IPC handler for requests
ipcMain.handle('send-request', async (event, requestConfig) => {
  const { url, method = 'GET', headers = {}, body } = requestConfig;
  const startTime = Date.now();

  try {
    const fetchOptions = {
      method,
      headers,
    };

    if (method !== 'GET' && method !== 'HEAD' && body) {
      fetchOptions.body = body;
    }

    const response = await fetch(url, fetchOptions);
    const endTime = Date.now();

    // Read the response text
    const textData = await response.text();

    // Attempt JSON parse
    let parsedData = textData;
    let isJson = false;
    try {
      parsedData = JSON.parse(textData);
      isJson = true;
    } catch (e) {
      // Keep as text if not JSON
    }

    const responseHeaders = {};
    for (const [key, value] of response.headers.entries()) {
      responseHeaders[key] = value;
    }

    return {
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders,
      data: parsedData,
      isJson,
      time: endTime - startTime,
      size: Buffer.byteLength(textData, 'utf8'),
      error: null
    };

  } catch (error) {
    return {
      status: 0,
      statusText: 'Error',
      headers: {},
      data: null,
      isJson: false,
      time: Date.now() - startTime,
      size: 0,
      error: error.message || 'Network error'
    };
  }
});
