import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  db: {
    reload: () => ipcRenderer.invoke('db:reload'),
  },
  brands: {
    getAll: () => ipcRenderer.invoke('brands:getAll'),
    getById: (id: string) => ipcRenderer.invoke('brands:getById', id),
    add: (data: any) => ipcRenderer.invoke('brands:add', data),
    update: (id: string, data: any) => ipcRenderer.invoke('brands:update', id, data),
    delete: (id: string) => ipcRenderer.invoke('brands:delete', id),
  },
  cues: {
    getAll: () => ipcRenderer.invoke('cues:getAll'),
    getById: (id: string) => ipcRenderer.invoke('cues:getById', id),
    add: (data: any) => ipcRenderer.invoke('cues:add', data),
    addMany: (dataArray: any[]) => ipcRenderer.invoke('cues:addMany', dataArray),
    update: (id: string, data: any) => ipcRenderer.invoke('cues:update', id, data),
    delete: (id: string) => ipcRenderer.invoke('cues:delete', id),
    deleteMany: (ids: string[]) => ipcRenderer.invoke('cues:deleteMany', ids),
    query: (filter: string) => ipcRenderer.invoke('cues:query', filter),
  },
  orders: {
    getAll: () => ipcRenderer.invoke('orders:getAll'),
    getById: (id: string) => ipcRenderer.invoke('orders:getById', id),
    add: (data: any) => ipcRenderer.invoke('orders:add', data),
    update: (id: string, data: any) => ipcRenderer.invoke('orders:update', id, data),
    delete: (id: string) => ipcRenderer.invoke('orders:delete', id),
  },
  file: {
    upload: (imageData: string) => ipcRenderer.invoke('file:upload', imageData),
    delete: (fileUrl: string) => ipcRenderer.invoke('file:delete', fileUrl),
  },
  dialog: {
    openFile: (options?: any) => ipcRenderer.invoke('dialog:openFile', options),
  },
  database: {
    backup: () => ipcRenderer.invoke('database:backup'),
    restore: () => ipcRenderer.invoke('database:restore'),
    exportAll: () => ipcRenderer.invoke('data:exportAll'),
    importAll: () => ipcRenderer.invoke('data:importAll'),
  },
});