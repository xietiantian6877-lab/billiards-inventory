import { app, BrowserWindow, ipcMain, dialog, Menu } from 'electron';
import path from 'path';
import fs from 'fs';
import { db_brands, db_cues, db_orders, reloadDatabase } from './database/json-db';

let mainWindow: BrowserWindow | null = null;

// 判断是否是开发环境
const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false, // 必须！否则 preload 的 import 无法工作，window.electronAPI 不会注入
      preload: path.join(__dirname, 'preload.js'),
      webSecurity: false, // 允许加载本地文件（图片）
    },
    title: 'TIAN MST台球器材管理系统',
    icon: path.join(__dirname, '../../public/icon.ico'),
  });

  // 隐藏菜单栏（去掉 File Edit View Window Help）
  Menu.setApplicationMenu(null);

  // 加载页面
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

// 应用就绪
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// 所有窗口关闭时退出
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// ==================== IPC 处理 ====================

// 重新加载数据库
ipcMain.handle('db:reload', () => {
  reloadDatabase();
  return { success: true };
});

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
    const matches = imageData.match(/^data:image\/(\w+);base64,(.+)$/);
    if (!matches) {
      throw new Error('Invalid image data');
    }
    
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
    };
  }
});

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
  } catch (error: any) {
    console.error('File delete error:', error);
    return { success: false, error: error.message };
  }
});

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
  
  const result = await dialog.showSaveDialog(mainWindow, {
    defaultPath: `billiards-backup-${Date.now()}.json`,
    filters: [
      { name: 'JSON Files', extensions: ['json'] },
      { name: 'All Files', extensions: ['*'] }
    ]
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
      { name: 'All Files', extensions: ['*'] }
    ]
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

// ==================== 导出所有货品 ====================
ipcMain.handle('data:exportAll', async () => {
  if (!mainWindow) return { success: false, error: 'No window' };

  const result = await dialog.showOpenDialog(mainWindow, {
    title: '选择导出文件夹',
    properties: ['openDirectory', 'createDirectory']
  });

  if (!result.filePaths || !result.filePaths[0]) {
    return { success: false, error: '未选择文件夹' };
  }

  try {
    const exportDir = result.filePaths[0];
    const userDataPath = app.getPath('userData');

    // 1. 复制数据库文件
    const dbFile = path.join(userDataPath, 'database', 'data.json');
    if (fs.existsSync(dbFile)) {
      fs.copyFileSync(dbFile, path.join(exportDir, 'data.json'));
    }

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
    }

    return { success: true, path: exportDir };
  } catch (error: any) {
    console.error('Export error:', error);
    return { success: false, error: error.message };
  }
});

// ==================== 导入所有货品 ====================
ipcMain.handle('data:importAll', async () => {
  if (!mainWindow) return { success: false, error: 'No window' };

  const result = await dialog.showOpenDialog(mainWindow, {
    title: '选择导入文件夹（包含 data.json 和 uploads）',
    properties: ['openDirectory']
  });

  if (!result.filePaths || !result.filePaths[0]) {
    return { success: false, error: '未选择文件夹' };
  }

  try {
    const importDir = result.filePaths[0];
    const userDataPath = app.getPath('userData');

    // 1. 检查 data.json 是否存在
    const srcDataFile = path.join(importDir, 'data.json');
    if (!fs.existsSync(srcDataFile)) {
      return { success: false, error: '所选文件夹中没有找到 data.json 文件' };
    }

    // 2. 读取导入的数据
    const importData = JSON.parse(fs.readFileSync(srcDataFile, 'utf8'));

    // 3. 读取现有数据
    const dbFile = path.join(userDataPath, 'database', 'data.json');
    let existingData: any = { brands: [], cues: [], orders: [] };
    if (fs.existsSync(dbFile)) {
      existingData = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
    }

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

    // 8. 重新加载数据库
    reloadDatabase();

    const brandCount = mergedBrands.length - (existingData.brands || []).length;
    const cueCount = mergedCues.length - (existingData.cues || []).length;
    return {
      success: true,
      importedBrands: brandCount,
      importedCues: cueCount,
      importedImages: importedImageCount
    };
  } catch (error: any) {
    console.error('Import error:', error);
    return { success: false, error: error.message };
  }
});

console.log('Main process initialized');
