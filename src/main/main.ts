<<<<<<< HEAD
import { app, BrowserWindow, dialog, ipcMain, Menu } from 'electron';
import fs from 'fs';
import path from 'path';

=======
import { app, BrowserWindow, ipcMain, dialog, Menu } from 'electron';
import path from 'path';
import fs from 'fs';
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
import { db_brands, db_cues, db_orders, reloadDatabase } from './database/json-db';

let mainWindow: BrowserWindow | null = null;

<<<<<<< HEAD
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

=======
// 判断是否是开发环境
const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
<<<<<<< HEAD
      sandbox: false,
      preload: path.join(__dirname, 'preload.js'),
      webSecurity: false,
=======
      sandbox: false, // 必须！否则 preload 的 import 无法工作，window.electronAPI 不会注入
      preload: path.join(__dirname, 'preload.js'),
      webSecurity: false, // 允许加载本地文件（图片）
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
    },
    title: 'TIAN MST台球器材管理系统',
    icon: path.join(__dirname, '../../public/icon.ico'),
  });

<<<<<<< HEAD
  Menu.setApplicationMenu(null);

=======
  // 隐藏菜单栏（去掉 File Edit View Window Help）
  Menu.setApplicationMenu(null);

  // 加载页面
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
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

<<<<<<< HEAD
=======
// 应用就绪
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

<<<<<<< HEAD
=======
// 所有窗口关闭时退出
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

<<<<<<< HEAD
=======
// ==================== IPC 处理 ====================

// 重新加载数据库
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
ipcMain.handle('db:reload', () => {
  reloadDatabase();
  return { success: true };
});

<<<<<<< HEAD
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
=======
// ==================== 品牌 CRUD ====================
ipcMain.handle('brands:getAll', () => {
  return db_brands.getAll();
});

ipcMain.handle('brands:getById', (_, id: string) => {
  return db_brands.getById(id);
});

ipcMain.handle('brands:add', (_, data: any) => {
  return db_brands.add(data);
});

ipcMain.handle('brands:update', (_, id: string, data: any) => {
  return db_brands.update(id, data);
});

ipcMain.handle('brands:delete', (_, id: string) => {
  return db_brands.delete(id);
});

// ==================== 球杆 CRUD ====================
ipcMain.handle('cues:getAll', () => {
  return db_cues.getAll();
});

ipcMain.handle('cues:getById', (_, id: string) => {
  return db_cues.getById(id);
});

ipcMain.handle('cues:add', (_, data: any) => {
  return db_cues.add(data);
});

ipcMain.handle('cues:addMany', (_, dataArray: any[]) => {
  return db_cues.addMany(dataArray);
});

ipcMain.handle('cues:update', (_, id: string, data: any) => {
  return db_cues.update(id, data);
});

ipcMain.handle('cues:delete', (_, id: string) => {
  return db_cues.delete(id);
});

ipcMain.handle('cues:deleteMany', (_, ids: string[]) => {
  return db_cues.deleteMany(ids);
});

// ==================== 订单 CRUD ====================
ipcMain.handle('orders:getAll', () => {
  return db_orders.getAll();
});

ipcMain.handle('orders:getById', (_, id: string) => {
  return db_orders.getById(id);
});

ipcMain.handle('orders:add', (_, data: any) => {
  return db_orders.add(data);
});

ipcMain.handle('orders:update', (_, id: string, data: any) => {
  return db_orders.update(id, data);
});

ipcMain.handle('orders:delete', (_, id: string) => {
  return db_orders.delete(id);
});

// ==================== 文件上传 ====================
ipcMain.handle('file:upload', async (_, imageData: string) => {
  try {
    // 解析 base64 图片数据
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
    const matches = imageData.match(/^data:image\/(\w+);base64,(.+)$/);
    if (!matches) {
      throw new Error('Invalid image data');
    }
<<<<<<< HEAD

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
=======
    
    const ext = matches[1];
    const base64Data = matches[2];
    const buffer = Buffer.from(base64Data, 'base64');
    
    // 生成文件名
    const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}.${ext}`;
    
    // 确保上传目录存在 - 使用 userData 目录（应用数据目录）
    const uploadsPath = path.join(app.getPath('userData'), 'uploads');
    
    if (!fs.existsSync(uploadsPath)) {
      fs.mkdirSync(uploadsPath, { recursive: true });
    }
    
    // 保存文件
    const filePath = path.join(uploadsPath, filename);
    fs.writeFileSync(filePath, buffer);
    
    // 返回 file:// 协议的绝对路径，这样前端可以正确加载
    const fileUrl = `file://${filePath.replace(/\\/g, '/')}`;
    
    return { 
      success: true, 
      url: fileUrl,
      path: filePath
    };
  } catch (error: any) {
    console.error('File upload error:', error);
    return { 
      success: false, 
      error: error.message || 'Upload failed' 
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
    };
  }
});

<<<<<<< HEAD
ipcMain.handle('file:delete', async (_, fileUrl: string) => {
  try {
    const filePath = toLocalFilePath(fileUrl);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    return { success: true };
=======
// ==================== 文件删除 ====================
ipcMain.handle('file:delete', async (_, fileUrl: string) => {
  try {
    // 将 file:// URL 转换为本地路径
    let filePath = fileUrl;
    if (filePath.startsWith('file://')) {
      filePath = filePath.replace('file://', '');
      // Windows 路径修复：file:///C:/... -> C:/...
      if (filePath.startsWith('/') && filePath.length > 2 && filePath.charAt(2) === ':') {
        filePath = filePath.substring(1);
      }
    }
    
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return { success: true };
    }
    return { success: true }; // 文件不存在也返回成功
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
  } catch (error: any) {
    console.error('File delete error:', error);
    return { success: false, error: error.message };
  }
});

<<<<<<< HEAD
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

=======
// ==================== 文件选择对话框 ====================
ipcMain.handle('dialog:openFile', async (_, options: any) => {
  if (!mainWindow) return null;
  
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: options?.filters || [
      { name: 'Excel Files', extensions: ['xlsx', 'xls'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });
  
  return result;
});

// ==================== 数据库备份和恢复 ====================
ipcMain.handle('database:backup', async () => {
  if (!mainWindow) return null;
  
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
  const result = await dialog.showSaveDialog(mainWindow, {
    defaultPath: `billiards-backup-${Date.now()}.json`,
    filters: [
      { name: 'JSON Files', extensions: ['json'] },
<<<<<<< HEAD
      { name: 'All Files', extensions: ['*'] },
    ],
  });

=======
      { name: 'All Files', extensions: ['*'] }
    ]
  });
  
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
  if (result.filePath) {
    const userDataPath = app.getPath('userData');
    const dbFile = path.join(userDataPath, 'database', 'data.json');
    if (fs.existsSync(dbFile)) {
      fs.copyFileSync(dbFile, result.filePath);
      return { success: true, path: result.filePath };
    }
  }
<<<<<<< HEAD

=======
  
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
  return { success: false };
});

ipcMain.handle('database:restore', async () => {
  if (!mainWindow) return null;
<<<<<<< HEAD

=======
  
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: [
      { name: 'JSON Files', extensions: ['json'] },
<<<<<<< HEAD
      { name: 'All Files', extensions: ['*'] },
    ],
  });

=======
      { name: 'All Files', extensions: ['*'] }
    ]
  });
  
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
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
<<<<<<< HEAD

  return { success: false };
});

=======
  
  return { success: false };
});

// ==================== 导出所有货品 ====================
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
ipcMain.handle('data:exportAll', async () => {
  if (!mainWindow) return { success: false, error: 'No window' };

  const result = await dialog.showOpenDialog(mainWindow, {
    title: '选择导出文件夹',
<<<<<<< HEAD
    properties: ['openDirectory', 'createDirectory'],
=======
    properties: ['openDirectory', 'createDirectory']
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
  });

  if (!result.filePaths || !result.filePaths[0]) {
    return { success: false, error: '未选择文件夹' };
  }

  try {
    const exportDir = result.filePaths[0];
    const userDataPath = app.getPath('userData');
<<<<<<< HEAD
    const dbFile = path.join(userDataPath, 'database', 'data.json');

=======

    // 1. 复制数据库文件
    const dbFile = path.join(userDataPath, 'database', 'data.json');
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
    if (fs.existsSync(dbFile)) {
      fs.copyFileSync(dbFile, path.join(exportDir, 'data.json'));
    }

<<<<<<< HEAD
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
=======
    // 2. 复制 uploads 文件夹中的所有图片
    const uploadsSrc = path.join(userDataPath, 'uploads');
    const uploadsDst = path.join(exportDir, 'uploads');
    if (fs.existsSync(uploadsSrc)) {
      if (!fs.existsSync(uploadsDst)) {
        fs.mkdirSync(uploadsDst, { recursive: true });
      }
      const files = fs.readdirSync(uploadsSrc);
      for (const file of files) {
        const srcFile = path.join(uploadsSrc, file);
        if (fs.statSync(srcFile).isFile()) {
          fs.copyFileSync(srcFile, path.join(uploadsDst, file));
        }
      }
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
    }

    return { success: true, path: exportDir };
  } catch (error: any) {
    console.error('Export error:', error);
    return { success: false, error: error.message };
  }
});

<<<<<<< HEAD
=======
// ==================== 导入所有货品 ====================
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
ipcMain.handle('data:importAll', async () => {
  if (!mainWindow) return { success: false, error: 'No window' };

  const result = await dialog.showOpenDialog(mainWindow, {
    title: '选择导入文件夹（包含 data.json 和 uploads）',
<<<<<<< HEAD
    properties: ['openDirectory'],
=======
    properties: ['openDirectory']
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
  });

  if (!result.filePaths || !result.filePaths[0]) {
    return { success: false, error: '未选择文件夹' };
  }

  try {
    const importDir = result.filePaths[0];
    const userDataPath = app.getPath('userData');
<<<<<<< HEAD
    const srcDataFile = path.join(importDir, 'data.json');
    const srcUploads = path.join(importDir, 'uploads');
    const dstUploads = path.join(userDataPath, 'uploads');

=======

    // 1. 检查 data.json 是否存在
    const srcDataFile = path.join(importDir, 'data.json');
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
    if (!fs.existsSync(srcDataFile)) {
      return { success: false, error: '所选文件夹中没有找到 data.json 文件' };
    }

<<<<<<< HEAD
    const importData = JSON.parse(fs.readFileSync(srcDataFile, 'utf8'));
    const dbFile = path.join(userDataPath, 'database', 'data.json');
    let existingData: any = { brands: [], cues: [], orders: [] };

=======
    // 2. 读取导入的数据
    const importData = JSON.parse(fs.readFileSync(srcDataFile, 'utf8'));

    // 3. 读取现有数据
    const dbFile = path.join(userDataPath, 'database', 'data.json');
    let existingData: any = { brands: [], cues: [], orders: [] };
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
    if (fs.existsSync(dbFile)) {
      existingData = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
    }

<<<<<<< HEAD
=======
    // 4. 合并品类（按 name 去重）
    const existingBrandNames = new Set((existingData.brands || []).map((b: any) => b.name));
    const mergedBrands = [...(existingData.brands || [])];
    const brandIdMap: Record<string, string> = {}; // 旧ID -> 新ID 映射

    for (const brand of (importData.brands || [])) {
      if (!existingBrandNames.has(brand.name)) {
        // 新品类，生成新 ID
        const newId = `brand_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        brandIdMap[brand.id] = newId;
        brand.id = newId;
        mergedBrands.push(brand);
        existingBrandNames.add(brand.name);
      } else {
        // 已存在同名品类，记录 ID 映射
        const existingBrand = mergedBrands.find((b: any) => b.name === brand.name);
        brandIdMap[brand.id] = existingBrand.id;
      }
    }

    // 5. 合并货品（按 name+model+style 去重）
    const existingCueKeys = new Set(
      (existingData.cues || []).map((c: any) => `${c.name}_${c.model || ''}_${c.style || ''}`)
    );
    const mergedCues = [...(existingData.cues || [])];

    for (const cue of (importData.cues || [])) {
      const cueKey = `${cue.name}_${cue.model || ''}_${cue.style || ''}`;
      if (!existingCueKeys.has(cueKey)) {
        // 替换品类 ID
        if (cue.brandId && brandIdMap[cue.brandId]) {
          cue.brandId = brandIdMap[cue.brandId];
        }
        // 生成新 ID
        cue.id = `cue_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        mergedCues.push(cue);
        existingCueKeys.add(cueKey);
      }
    }

    // 6. 写入合并后的数据
    const dbDir = path.join(userDataPath, 'database');
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }
    fs.writeFileSync(dbFile, JSON.stringify({ brands: mergedBrands, cues: mergedCues, orders: existingData.orders || [] }, null, 2), 'utf8');

    // 7. 复制图片文件
    const srcUploads = path.join(importDir, 'uploads');
    const dstUploads = path.join(userDataPath, 'uploads');
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
    let importedImageCount = 0;
    if (fs.existsSync(srcUploads)) {
      if (!fs.existsSync(dstUploads)) {
        fs.mkdirSync(dstUploads, { recursive: true });
      }
<<<<<<< HEAD

=======
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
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

<<<<<<< HEAD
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
=======
    // 8. 重新加载数据库
    reloadDatabase();

    const brandCount = mergedBrands.length - (existingData.brands || []).length;
    const cueCount = mergedCues.length - (existingData.cues || []).length;
    return {
      success: true,
      importedBrands: brandCount,
      importedCues: cueCount,
      importedImages: importedImageCount
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
    };
  } catch (error: any) {
    console.error('Import error:', error);
    return { success: false, error: error.message };
  }
});

console.log('Main process initialized');
