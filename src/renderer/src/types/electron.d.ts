// Electron API 类型定义
export interface ElectronAPI {
  db: {
    reload: () => Promise<void>;
  };
  brands: {
    getAll: () => Promise<any[]>;
    getById: (id: string) => Promise<any>;
    add: (data: any) => Promise<any>;
    update: (id: string, data: any) => Promise<any>;
    delete: (id: string) => Promise<boolean>;
  };
  cues: {
    getAll: () => Promise<any[]>;
    getById: (id: string) => Promise<any>;
    add: (data: any) => Promise<any>;
    addMany: (dataArray: any[]) => Promise<any[]>;
    update: (id: string, data: any) => Promise<any>;
    delete: (id: string) => Promise<boolean>;
    deleteMany: (ids: string[]) => Promise<number>;
    query: (filter: string) => Promise<any[]>;
  };
  orders: {
    getAll: () => Promise<any[]>;
    getById: (id: string) => Promise<any>;
    add: (data: any) => Promise<any>;
    update: (id: string, data: any) => Promise<any>;
    delete: (id: string) => Promise<boolean>;
  };
  file: {
    upload: (imageData: string) => Promise<{ success: boolean; url?: string; error?: string }>;
    delete: (fileUrl: string) => Promise<{ success: boolean; error?: string }>;
  };
  dialog: {
    openFile: (options?: any) => Promise<any>;
  };
  database: {
    backup: () => Promise<{ success: boolean; path?: string; error?: string }>;
    restore: () => Promise<{ success: boolean; error?: string }>;
    exportAll: () => Promise<{ success: boolean; path?: string; error?: string }>;
<<<<<<< HEAD
    importAll: () => Promise<{ success: boolean; importedBrands?: number; importedCues?: number; importedOrders?: number; importedImages?: number; error?: string }>;
=======
    importAll: () => Promise<{ success: boolean; importedBrands?: number; importedCues?: number; importedImages?: number; error?: string }>;
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
  };
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

export {};
