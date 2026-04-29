import { app, BrowserWindow, dialog, ipcMain, Menu } from 'electron';
import fs from 'fs';
import path from 'path';

import { db_brands, db_cues, db_orders, reloadDatabase } from './database/json-db';

let mainWindow: BrowserWindow | null = null;

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

function toLocalFilePath(fileUrl: string) {
  let filePath = fileUrl;
  if (filePath.startsWith('file://')) {
    filePath = filePath.replace('file://', '');
    if (filePath.startsWith('/') && filePath.length > 2 && filePath.charAt(2) === ':') {
      filePath = filePath.substring(1);
    }
  }
  return filePath;
}

function deleteLocalFileIfExists(fileUrl: string) {
  if (!fileUrl || !fileUrl.startsWith('file://')) return;
  const filePath = toLocalFilePath(fileUrl);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

function toLocalFileUrl(filePath: string) {
  return `file://${filePath.replace(/\\/g, '/')}`;
}

function generateImportId(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    backgroundColor: '#fdfdfd',
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: '#ffffff',
      symbolColor: '#1f2937',
      height: 58,
    },
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
      preload: path.join(__dirname, 'preload.js'),
      webSecurity: false,
    },
    title: 'TIAN MST台球器材管理系统',
    icon: path.join(__dirname, '../../public/icon.ico'),
  });

  Menu.setApplicationMenu(null);

  if (isDev) {
    mainWindow.loadURL('http://localhost:5000');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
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

ipcMain.handle('db:reload', () => {
  reloadDatabase();
  return { success: true };
});

ipcMain.handle('brands:getAll', () => db_brands.getAll());
ipcMain.handle('brands:getById', (_, id: string) => db_brands.getById(id));
ipcMain.handle('brands:add', (_, data: any) => db_brands.add(data));
ipcMain.handle('brands:update', (_, id: string, data: any) => db_brands.update(id, data));
ipcMain.handle('brands:delete', (_, id: string) => db_brands.delete(id));

ipcMain.handle('cues:getAll', () => db_cues.getAll());
ipcMain.handle('cues:getById', (_, id: string) => db_cues.getById(id));
ipcMain.handle('cues:add', (_, data: any) => db_cues.add(data));
ipcMain.handle('cues:addMany', (_, dataArray: any[]) => db_cues.addMany(dataArray));
ipcMain.handle('cues:update', (_, id: string, data: any) => db_cues.update(id, data));
ipcMain.handle('cues:delete', (_, id: string) => {
  const cue = db_cues.getById(id);
  if (cue?.imageUrl) {
    try {
      deleteLocalFileIfExists(cue.imageUrl);
    } catch (error) {
      console.error('Delete cue image error:', error);
    }
  }
  return db_cues.delete(id);
});
ipcMain.handle('cues:deleteMany', (_, ids: string[]) => {
  try {
    db_cues.getAll()
      .filter((cue) => ids.includes(cue.id))
      .forEach((cue) => {
        if (cue.imageUrl) {
          deleteLocalFileIfExists(cue.imageUrl);
        }
      });
  } catch (error) {
    console.error('Delete many cue images error:', error);
  }
  return db_cues.deleteMany(ids);
});

ipcMain.handle('orders:getAll', () => db_orders.getAll());
ipcMain.handle('orders:getById', (_, id: string) => db_orders.getById(id));
ipcMain.handle('orders:add', (_, data: any) => db_orders.add(data));
ipcMain.handle('orders:update', (_, id: string, data: any) => db_orders.update(id, data));
ipcMain.handle('orders:delete', (_, id: string) => db_orders.delete(id));

ipcMain.handle('file:upload', async (_, imageData: string) => {
  try {
    const matches = imageData.match(/^data:image\/(\w+);base64,(.+)$/);
    if (!matches) {
      throw new Error('Invalid image data');
    }

    const ext = matches[1];
    const base64Data = matches[2];
    const buffer = Buffer.from(base64Data, 'base64');
    const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}.${ext}`;
    const uploadsPath = path.join(app.getPath('userData'), 'uploads');

    if (!fs.existsSync(uploadsPath)) {
      fs.mkdirSync(uploadsPath, { recursive: true });
    }

    const filePath = path.join(uploadsPath, filename);
    fs.writeFileSync(filePath, buffer);

    return {
      success: true,
      url: `file://${filePath.replace(/\\/g, '/')}`,
      path: filePath,
    };
  } catch (error: any) {
    console.error('File upload error:', error);
    return {
      success: false,
      error: error.message || 'Upload failed',
    };
  }
});

ipcMain.handle('file:delete', async (_, fileUrl: string) => {
  try {
    const filePath = toLocalFilePath(fileUrl);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    return { success: true };
  } catch (error: any) {
    console.error('File delete error:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('dialog:openFile', async (_, options: any) => {
  if (!mainWindow) return null;

  return dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: options?.filters || [
      { name: 'Excel Files', extensions: ['xlsx', 'xls'] },
      { name: 'All Files', extensions: ['*'] },
    ],
  });
});

ipcMain.handle('database:backup', async () => {
  if (!mainWindow) return null;

  const result = await dialog.showSaveDialog(mainWindow, {
    defaultPath: `billiards-backup-${Date.now()}.json`,
    filters: [
      { name: 'JSON Files', extensions: ['json'] },
      { name: 'All Files', extensions: ['*'] },
    ],
  });

  if (result.filePath) {
    const userDataPath = app.getPath('userData');
    const dbFile = path.join(userDataPath, 'database', 'data.json');
    if (fs.existsSync(dbFile)) {
      fs.copyFileSync(dbFile, result.filePath);
      return { success: true, path: result.filePath };
    }
  }

  return { success: false };
});

ipcMain.handle('database:restore', async () => {
  if (!mainWindow) return null;

  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: [
      { name: 'JSON Files', extensions: ['json'] },
      { name: 'All Files', extensions: ['*'] },
    ],
  });

  if (result.filePaths && result.filePaths[0]) {
    try {
      const sourceFile = result.filePaths[0];
      const userDataPath = app.getPath('userData');
      const dbFile = path.join(userDataPath, 'database', 'data.json');
      fs.copyFileSync(sourceFile, dbFile);
      reloadDatabase();
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  return { success: false };
});

ipcMain.handle('data:exportAll', async () => {
  if (!mainWindow) return { success: false, error: 'No window' };

  const result = await dialog.showOpenDialog(mainWindow, {
    title: '选择导出文件夹',
    properties: ['openDirectory', 'createDirectory'],
  });

  if (!result.filePaths || !result.filePaths[0]) {
    return { success: false, error: '未选择文件夹' };
  }

  try {
    const exportDir = result.filePaths[0];
    const userDataPath = app.getPath('userData');
    const dbFile = path.join(userDataPath, 'database', 'data.json');

    if (fs.existsSync(dbFile)) {
      fs.copyFileSync(dbFile, path.join(exportDir, 'data.json'));
    }

    const uploadsDst = path.join(exportDir, 'uploads');
    const referencedImages = new Set<string>();

    db_cues.getAll().forEach((cue) => {
      if (typeof cue.imageUrl === 'string' && cue.imageUrl.startsWith('file://')) {
        referencedImages.add(cue.imageUrl);
      }
    });

    db_orders.getAll().forEach((order) => {
      if (!Array.isArray(order.items)) return;
      order.items.forEach((item: { imageUrl?: string }) => {
        if (typeof item.imageUrl === 'string' && item.imageUrl.startsWith('file://')) {
          referencedImages.add(item.imageUrl);
        }
      });
    });

    if (referencedImages.size > 0 && !fs.existsSync(uploadsDst)) {
      fs.mkdirSync(uploadsDst, { recursive: true });
    }

    referencedImages.forEach((fileUrl) => {
      const srcFile = toLocalFilePath(fileUrl);
      if (!fs.existsSync(srcFile) || !fs.statSync(srcFile).isFile()) return;
      fs.copyFileSync(srcFile, path.join(uploadsDst, path.basename(srcFile)));
    });

    if (fs.existsSync(uploadsDst) && fs.readdirSync(uploadsDst).length === 0) {
      fs.rmdirSync(uploadsDst);
    }

    return { success: true, path: exportDir };
  } catch (error: any) {
    console.error('Export error:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('data:importAll', async () => {
  if (!mainWindow) return { success: false, error: 'No window' };

  const result = await dialog.showOpenDialog(mainWindow, {
    title: '选择导入文件夹（包含 data.json 和 uploads）',
    properties: ['openDirectory'],
  });

  if (!result.filePaths || !result.filePaths[0]) {
    return { success: false, error: '未选择文件夹' };
  }

  try {
    const importDir = result.filePaths[0];
    const userDataPath = app.getPath('userData');
    const srcDataFile = path.join(importDir, 'data.json');
    const srcUploads = path.join(importDir, 'uploads');
    const dstUploads = path.join(userDataPath, 'uploads');

    if (!fs.existsSync(srcDataFile)) {
      return { success: false, error: '所选文件夹中没有找到 data.json 文件' };
    }

    const importData = JSON.parse(fs.readFileSync(srcDataFile, 'utf8'));
    const dbFile = path.join(userDataPath, 'database', 'data.json');
    let existingData: any = { brands: [], cues: [], orders: [] };

    if (fs.existsSync(dbFile)) {
      existingData = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
    }

    let importedImageCount = 0;
    if (fs.existsSync(srcUploads)) {
      if (!fs.existsSync(dstUploads)) {
        fs.mkdirSync(dstUploads, { recursive: true });
      }

      const files = fs.readdirSync(srcUploads);
      for (const file of files) {
        const srcFile = path.join(srcUploads, file);
        const dstFile = path.join(dstUploads, file);
        if (fs.statSync(srcFile).isFile() && !fs.existsSync(dstFile)) {
          fs.copyFileSync(srcFile, dstFile);
          importedImageCount++;
        }
      }
    }

    const remapImportedImageUrl = (imageUrl?: string) => {
      if (!imageUrl || !imageUrl.startsWith('file://')) return imageUrl;
      const fileName = path.basename(toLocalFilePath(imageUrl));
      const mappedFilePath = path.join(dstUploads, fileName);
      if (fs.existsSync(mappedFilePath)) {
        return toLocalFileUrl(mappedFilePath);
      }
      return imageUrl;
    };

    const existingBrandNames = new Set((existingData.brands || []).map((brand: any) => brand.name));
    const mergedBrands = [...(existingData.brands || [])];
    const brandIdMap: Record<string, string> = {};

    for (const brand of importData.brands || []) {
      if (!existingBrandNames.has(brand.name)) {
        const newId = `brand_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        brandIdMap[brand.id] = newId;
        brand.id = newId;
        mergedBrands.push(brand);
        existingBrandNames.add(brand.name);
      } else {
        const existingBrand = mergedBrands.find((item: any) => item.name === brand.name);
        brandIdMap[brand.id] = existingBrand.id;
      }
    }

    const existingCueKeys = new Set(
      (existingData.cues || []).map((cue: any) => `${cue.name}_${cue.model || ''}_${cue.style || ''}`),
    );
    const existingCueIdByKey = new Map(
      (existingData.cues || []).map((cue: any) => [`${cue.name}_${cue.model || ''}_${cue.style || ''}`, cue.id]),
    );
    const mergedCues = [...(existingData.cues || [])];
    const cueIdMap: Record<string, string> = {};

    for (const cue of importData.cues || []) {
      const oldCueId = cue.id;
      const cueKey = `${cue.name}_${cue.model || ''}_${cue.style || ''}`;
      if (existingCueKeys.has(cueKey)) {
        cueIdMap[oldCueId] = existingCueIdByKey.get(cueKey) || oldCueId;
        continue;
      }

      const newCueId = generateImportId('cue');
      if (cue.brandId && brandIdMap[cue.brandId]) {
        cue.brandId = brandIdMap[cue.brandId];
      }
      cue.id = newCueId;
      cueIdMap[oldCueId] = newCueId;
      cue.imageUrl = remapImportedImageUrl(cue.imageUrl);
      mergedCues.push(cue);
      existingCueKeys.add(cueKey);
      existingCueIdByKey.set(cueKey, newCueId);
    }

    const existingOrderIds = new Set((existingData.orders || []).map((order: any) => order.id));
    const mergedOrders = [...(existingData.orders || [])];

    for (const order of importData.orders || []) {
      if (order?.id && existingOrderIds.has(order.id)) continue;

      const nextOrderId = order?.id && !existingOrderIds.has(order.id)
        ? order.id
        : generateImportId('order');

      const mappedItems = Array.isArray(order.items)
        ? order.items.map((item: any) => ({
            ...item,
            cueId: item.cueId ? (cueIdMap[item.cueId] || item.cueId) : item.cueId,
            imageUrl: remapImportedImageUrl(item.imageUrl),
          }))
        : [];

      mergedOrders.push({
        ...order,
        id: nextOrderId,
        items: mappedItems,
      });
      existingOrderIds.add(nextOrderId);
    }

    const dbDir = path.join(userDataPath, 'database');
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }

    fs.writeFileSync(
      dbFile,
      JSON.stringify({ brands: mergedBrands, cues: mergedCues, orders: mergedOrders }, null, 2),
      'utf8',
    );

    reloadDatabase();

    return {
      success: true,
      importedBrands: mergedBrands.length - (existingData.brands || []).length,
      importedCues: mergedCues.length - (existingData.cues || []).length,
      importedOrders: mergedOrders.length - (existingData.orders || []).length,
      importedImages: importedImageCount,
    };
  } catch (error: any) {
    console.error('Import error:', error);
    return { success: false, error: error.message };
  }
});

console.log('Main process initialized');
