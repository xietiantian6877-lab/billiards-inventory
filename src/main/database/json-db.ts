import fs from 'fs';
import path from 'path';
import { app } from 'electron';

// 数据存储路径
const getDataPath = (): string => {
  const userDataPath = app.getPath('userData');
  const dbPath = path.join(userDataPath, 'database');
  if (!fs.existsSync(dbPath)) {
    fs.mkdirSync(dbPath, { recursive: true });
  }
  return dbPath;
};

// 数据库表接口
interface DBTable {
  [key: string]: any[];
}

// 初始化数据库文件
const initDatabase = (): DBTable => {
  const dbPath = getDataPath();
  const dbFile = path.join(dbPath, 'data.json');
  
  const defaultData: DBTable = {
    brands: [],
    cues: [],
    orders: []
  };
  
  if (!fs.existsSync(dbFile)) {
    fs.writeFileSync(dbFile, JSON.stringify(defaultData, null, 2), 'utf8');
    return defaultData;
  }
  
  try {
    const content = fs.readFileSync(dbFile, 'utf8');
    return JSON.parse(content);
  } catch (error) {
    console.error('Failed to read database:', error);
    return defaultData;
  }
};

// 保存数据库
const saveDatabase = (data: DBTable): void => {
  const dbPath = getDataPath();
  const dbFile = path.join(dbPath, 'data.json');
  fs.writeFileSync(dbFile, JSON.stringify(data, null, 2), 'utf8');
};

// 数据库实例
let db: DBTable = initDatabase();

// 生成唯一ID
const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// 数据库操作类
export class Database {
  private collection: string;
  
  constructor(collection: string) {
    this.collection = collection;
  }
  
  // 获取所有数据
  getAll(): any[] {
    return db[this.collection] || [];
  }
  
  // 根据ID获取
  getById(id: string): any | null {
    const items = this.getAll();
    return items.find(item => item.id === id) || null;
  }
  
  // 添加数据
  add(data: any): any {
    const items = this.getAll();
    const newItem = {
      ...data,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    items.push(newItem);
    db[this.collection] = items;
    saveDatabase(db);
    return newItem;
  }
  
  // 批量添加
  addMany(dataArray: any[]): any[] {
    const items = this.getAll();
    const newItems = dataArray.map(data => ({
      ...data,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }));
    db[this.collection] = [...items, ...newItems];
    saveDatabase(db);
    return newItems;
  }
  
  // 更新数据
  update(id: string, data: any): any | null {
    const items = this.getAll();
    const index = items.findIndex(item => item.id === id);
    if (index === -1) return null;
    
    items[index] = {
      ...items[index],
      ...data,
      id, // 保持ID不变
      updatedAt: new Date().toISOString()
    };
    db[this.collection] = items;
    saveDatabase(db);
    return items[index];
  }
  
  // 删除数据
  delete(id: string): boolean {
    const items = this.getAll();
    const index = items.findIndex(item => item.id === id);
    if (index === -1) return false;
    
    items.splice(index, 1);
    db[this.collection] = items;
    saveDatabase(db);
    return true;
  }
  
  // 批量删除
  deleteMany(ids: string[]): number {
    const items = this.getAll();
    const newItems = items.filter(item => !ids.includes(item.id));
    const deletedCount = items.length - newItems.length;
    db[this.collection] = newItems;
    saveDatabase(db);
    return deletedCount;
  }
  
  // 查询数据
  query(filter: (item: any) => boolean): any[] {
    return this.getAll().filter(filter);
  }
  
  // 排序查询
  queryWithSort(filter: (item: any) => boolean, sortFn: (a: any, b: any) => number): any[] {
    return this.query(filter).sort(sortFn);
  }
}

// 导出数据库实例
export const db_brands = new Database('brands');
export const db_cues = new Database('cues');
export const db_orders = new Database('orders');

// 重新加载数据库
export const reloadDatabase = (): void => {
  db = initDatabase();
};
