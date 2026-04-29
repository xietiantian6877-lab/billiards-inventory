// Firebase 本地适配器 - 桌面版
// 保持与原 firebase.ts 相同的导出接口，底层使用 Electron 本地数据库

import { Brand, Cue } from '../types';

// ==================== 数据变更通知系统 ====================
// 当 addDoc/updateDoc/deleteDoc 操作后，通知所有 onSnapshot 监听器重新读取数据
type Listener = () => void;
const listeners: Record<string, Set<Listener>> = {
  brands: new Set(),
  cues: new Set(),
  orders: new Set(),
};

function notifyChange(collectionName: string) {
  const set = listeners[collectionName];
  if (set) {
    set.forEach(fn => fn());
  }
}

function subscribe(collectionName: string, fn: Listener): () => void {
  const set = listeners[collectionName];
  if (set) {
    set.add(fn);
    return () => { set.delete(fn); };
  }
  return () => {};
}

// ==================== 核心实例导出 ====================
export const db = {
  type: 'local-database',
  collection: (name: string) => new LocalCollection(name)
};

export const auth = {
  currentUser: { uid: 'local-admin', email: 'admin@local', isLocalAdmin: true },
  onAuthStateChanged: (callback: (user: any) => void) => {
    callback({ uid: 'local-admin', email: 'admin@local', isLocalAdmin: true });
    return () => {};
  }
};

// ==================== Firestore 函数 ====================

// Collection 和 Query 类
class LocalQuery {
  private collectionName: string;
  private filters: any[] = [];
  private orderings: any[] = [];

  constructor(name: string) {
    this.collectionName = name;
  }

  where(field: string, op: string, value: any) {
    this.filters.push({ field, op, value });
    return this;
  }

  orderBy(field: string, direction: 'asc' | 'desc' = 'asc') {
    this.orderings.push({ field, direction });
    return this;
  }

  async fetchData(): Promise<any[]> {
    if (this.collectionName === 'brands') {
      return await window.electronAPI.brands.getAll();
    } else if (this.collectionName === 'cues') {
      return await window.electronAPI.cues.getAll();
    } else if (this.collectionName === 'orders') {
      return await window.electronAPI.orders.getAll();
    }
    return [];
  }

  applyFiltersAndSort(data: any[]): any[] {
    // 应用过滤
    this.filters.forEach(f => {
      data = data.filter(item => {
        if (f.op === '==') return item[f.field] === f.value;
        if (f.op === '!=') return item[f.field] !== f.value;
        if (f.op === '>') return item[f.field] > f.value;
        if (f.op === '<') return item[f.field] < f.value;
        return item[f.field] === f.value;
      });
    });

    // 应用排序
    this.orderings.forEach(o => {
      data.sort((a, b) => {
        const aVal = a[o.field] ?? '';
        const bVal = b[o.field] ?? '';
        return o.direction === 'asc' ? (aVal > bVal ? 1 : -1) : (aVal < bVal ? 1 : -1);
      });
    });

    return data;
  }

  toSnapshot(data: any[]) {
    return {
      docs: data.map(item => ({
        id: item.id,
        data: () => item
      }))
    };
  }

  onSnapshot(callback: (snapshot: any) => void): () => void {
    // 首次加载数据
    this.fetchData().then(data => {
      callback(this.toSnapshot(this.applyFiltersAndSort(data)));
    });

    // 订阅数据变更通知，当数据变化时重新加载
    const unsub = subscribe(this.collectionName, () => {
      this.fetchData().then(data => {
        callback(this.toSnapshot(this.applyFiltersAndSort(data)));
      });
    });

    return unsub;
  }
}

class LocalCollection {
  public name: string;

  constructor(name: string) {
    this.name = name;
  }

  where(field: string, op: string, value: any) {
    const q = new LocalQuery(this.name);
    return q.where(field, op, value);
  }

  orderBy(field: string, direction: 'asc' | 'desc' = 'asc') {
    const q = new LocalQuery(this.name);
    return q.orderBy(field, direction);
  }

  onSnapshot(callback: (snapshot: any) => void) {
    const q = new LocalQuery(this.name);
    return q.onSnapshot(callback);
  }
}

// Doc 类
class LocalDoc {
  public collectionName: string;
  public id: string | null;

  constructor(collectionName: string, id?: string) {
    this.collectionName = collectionName;
    this.id = id || null;
  }
}

// 导出的 Firestore 函数
export const collection = (db: any, name: string) => new LocalCollection(name);
export const query = (ref: any, ...constraints: any[]) => ref;
export const where = (field: string, op: string, value: any) => ({ field, op, value });
export const orderBy = (field: string, direction: 'asc' | 'desc' = 'asc') => ({ field, direction });
export const serverTimestamp = () => new Date().toISOString();
export const Timestamp = { now: () => new Date() };

export const onSnapshot = (ref: any, callback: (snapshot: any) => void) => {
  return ref.onSnapshot(callback);
};

export const addDoc = async (ref: LocalCollection, data: any) => {
  const name = (ref as any).name;

  if (!window.electronAPI) {
    throw new Error('Electron API 未初始化');
  }

  let result;

  if (name === 'brands') {
    result = await window.electronAPI.brands.add(data);
  } else if (name === 'cues') {
    result = await window.electronAPI.cues.add(data);
  } else if (name === 'orders') {
    result = await window.electronAPI.orders.add(data);
  } else {
    throw new Error(`未知的集合: ${name}`);
  }

  // 通知 onSnapshot 监听器数据已变更
  notifyChange(name);

  return { id: result?.id };
};

export const updateDoc = async (ref: LocalDoc, data: any) => {
  const name = ref.collectionName;
  const id = ref.id;

  if (name === 'brands') {
    await window.electronAPI.brands.update(id!, data);
  } else if (name === 'cues') {
    await window.electronAPI.cues.update(id!, data);
  } else if (name === 'orders') {
    await window.electronAPI.orders.update(id!, data);
  }

  // 通知 onSnapshot 监听器数据已变更
  notifyChange(name);
};

export const deleteDoc = async (ref: LocalDoc) => {
  const name = ref.collectionName;
  const id = ref.id;

  // 如果是删除货品，同时删除本地图片
  if (name === 'cues' && id) {
    try {
      const allCues = await window.electronAPI.cues.getAll();
      const cue = allCues.find((c: any) => c.id === id);
      if (cue?.imageUrl && cue.imageUrl.startsWith('file://')) {
        await window.electronAPI.file.delete(cue.imageUrl);
      }
    } catch (e) {
      console.error('删除图片失败:', e);
    }
  }

  if (name === 'brands') {
    await window.electronAPI.brands.delete(id!);
  } else if (name === 'cues') {
    await window.electronAPI.cues.delete(id!);
  } else if (name === 'orders') {
    await window.electronAPI.orders.delete(id!);
  }

  // 通知 onSnapshot 监听器数据已变更
  notifyChange(name);
};

export const doc = (dbOrCollection: any, nameOrId?: string, id?: string) => {
  if (typeof dbOrCollection === 'string') {
    return new LocalDoc(dbOrCollection, nameOrId);
  }
  const collectionName = (dbOrCollection as any).name || nameOrId;
  const docId = id || nameOrId;
  return new LocalDoc(collectionName, docId);
};

// 批量操作
export const writeBatch = (db: any) => {
  const operations: any[] = [];

  return {
    delete: (ref: LocalDoc) => {
      operations.push({ type: 'delete', collection: ref.collectionName, id: ref.id });
    },
    update: (ref: LocalDoc, data: any) => {
      operations.push({ type: 'update', collection: ref.collectionName, id: ref.id, data });
    },
    set: (ref: LocalDoc, data: any) => {
      operations.push({ type: 'set', collection: ref.collectionName, id: ref.id, data });
    },
    commit: async () => {
      const affectedCollections = new Set<string>();

      for (const op of operations) {
        if (op.type === 'delete') {
          if (op.collection === 'brands') {
            await window.electronAPI.brands.delete(op.id);
          } else if (op.collection === 'cues') {
            await window.electronAPI.cues.delete(op.id);
          }
        } else if (op.type === 'update' || op.type === 'set') {
          if (op.collection === 'brands') {
            await window.electronAPI.brands.update(op.id, op.data);
          } else if (op.collection === 'cues') {
            await window.electronAPI.cues.update(op.id, op.data);
          }
        }
        affectedCollections.add(op.collection);
      }

      // 通知所有受影响的集合
      affectedCollections.forEach(name => notifyChange(name));
    }
  };
};

export const signInWithEmailAndPassword = async (_auth: any, email: string, _password: string) => {
  return { user: { uid: 'local-admin', email } };
};

export const onAuthStateChanged = (_auth: any, callback: (user: any) => void) => {
  callback({ uid: 'local-admin', email: 'admin@local', isLocalAdmin: true });
  return () => {};
};

export const signOut = async () => {
  // 本地版无需登出
};
