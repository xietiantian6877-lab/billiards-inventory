import React, { useState, useEffect, useMemo } from 'react';
import JSZip from 'jszip';
import { 
  Plus, 
  Search, 
  ShoppingCart, 
  CheckCircle, 
  Image as ImageIcon, 
  Edit2, 
  Trash2, 
  X,
  ChevronRight,
  ChevronDown,
  RotateCcw,
  Printer,
  FileText,
  Loader2,
  Package,
  Settings,
  Download,
  Upload,
  ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  db, 
  auth,
  collection, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  writeBatch,
  doc, 
  query, 
  where, 
  orderBy,
  serverTimestamp,
  Timestamp,
  onAuthStateChanged,
  signOut
} from './lib/firebase';
import { Login as AppLogin } from './components/Login';
import { LiveBoard } from './components/live-board/LiveBoard';
import { ImageEditorModal } from './components/live-board/ImageEditorModal';
import { Button } from './components/ui/Button';
import { Input } from './components/ui/Input';
import { cn } from './lib/cn';
import { Brand, Cue, OrderItem, Order } from './types';
import * as XLSX from 'xlsx';

// --- Main App ---

<<<<<<< HEAD
type OrderPrintMode = 'sale' | 'outbound';

interface PrintPreviewItem {
  id: string;
  name: string;
  model: string;
  brand: string;
  quantity: number;
  price: number;
  discount: number;
  note: string;
  imageUrl: string;
}

=======
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
export default function App() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [cues, setCues] = useState<Cue[]>([]);
  const [selectedBrandId, setSelectedBrandId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [brandSearchQuery, setBrandSearchQuery] = useState('');
  const [selectedCueIds, setSelectedCueIds] = useState<Set<string>>(new Set());
  const [printCueIds, setPrintCueIds] = useState<Set<string>>(new Set());
  const [orderItems, setOrderItems] = useState<Record<string, number>>({}); // cueId -> quantity
  const [orderNotes, setOrderNotes] = useState<Record<string, string>>({});
  const [selectionAddHistory, setSelectionAddHistory] = useState<string[]>([]);
  const [noteDraftId, setNoteDraftId] = useState<string | null>(null);
  const [noteDraftValue, setNoteDraftValue] = useState('');
  const [editingImageCueId, setEditingImageCueId] = useState<string | null>(null);
  const [isSavingEditedImage, setIsSavingEditedImage] = useState(false);
  const [printDiscountRate, setPrintDiscountRate] = useState<number>(0);
  const [showSelectionSidebarOverride, setShowSelectionSidebarOverride] = useState(false);
  const [printStampImage, setPrintStampImage] = useState<string>('');
  const [printShowStamp, setPrintShowStamp] = useState(false);
  const [inventoryView, setInventoryView] = useState(false);
  const [selectedInventoryGroupKey, setSelectedInventoryGroupKey] = useState<string | null>(null);

  // --- 持久化列宽 ---
  const COLUMN_STORAGE_KEY = 'tableColumnWidths';
  const DETAIL_DEFAULT_WIDTHS: Record<string, number> = { image: 80, name: 140, model: 140, tipDiameter: 100, stock: 100, alert: 100, price: 100, actions: 100 };
  const LIVE_BOARD_DEFAULT_WIDTHS: Record<string, number> = { select: 44, image: 60, name: 150, model: 150, tipDiameter: 100, stock: 120, alert: 100, price: 100, actions: 100 };
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem(COLUMN_STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const resizingRef = React.useRef<{ colKey: string; startX: number; startWidth: number } | null>(null);

  const getDetailColumnWidth = (colKey: string) => columnWidths[colKey] ?? DETAIL_DEFAULT_WIDTHS[colKey] ?? 100;
<<<<<<< HEAD
  const getLiveBoardColumnWidth = (colKey: string) => (
    columnWidths[colKey] ?? LIVE_BOARD_DEFAULT_WIDTHS[colKey] ?? DETAIL_DEFAULT_WIDTHS[colKey] ?? 100
  );
=======
  const getLiveBoardColumnWidth = (colKey: string) => {
    const fallback = colKey === 'image' && selectedCueIds.size > 0
      ? LIVE_BOARD_DEFAULT_WIDTHS.image * 2
      : (LIVE_BOARD_DEFAULT_WIDTHS[colKey] ?? DETAIL_DEFAULT_WIDTHS[colKey] ?? 100);
    return columnWidths[colKey] ?? fallback;
  };
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d

  const handleResizeStart = (colKey: string, e: React.MouseEvent, startFromWidth?: number) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = startFromWidth ?? columnWidths[colKey] ?? DETAIL_DEFAULT_WIDTHS[colKey] ?? 100;
    resizingRef.current = { colKey, startX, startWidth };

    const handleMove = (moveEvent: MouseEvent) => {
      if (!resizingRef.current) return;
      const diff = moveEvent.clientX - resizingRef.current.startX;
      const newWidth = Math.max(50, resizingRef.current.startWidth + diff);
      setColumnWidths(prev => {
        const updated = { ...prev, [resizingRef.current!.colKey]: newWidth };
        localStorage.setItem(COLUMN_STORAGE_KEY, JSON.stringify(updated));
        return updated;
      });
    };

    const handleUp = () => {
      resizingRef.current = null;
      document.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseup', handleUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    document.addEventListener('mousemove', handleMove);
    document.addEventListener('mouseup', handleUp);
  };
  const [stockEdits, setStockEdits] = useState<Record<string, number>>({});
  const [editingBrandId, setEditingBrandId] = useState<string | null>(null);
  const [brandRenameText, setBrandRenameText] = useState('');
  const [isOrderOpen, setIsOrderOpen] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [isCueModalOpen, setIsCueModalOpen] = useState(false);
  const [buyerName, setBuyerName] = useState('');
  const [saleOrders, setSaleOrders] = useState<Order[]>([]);
  const [activeMainTab, setActiveMainTab] = useState<'inventory' | 'orders'>('inventory');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [printItemDiscounts, setPrintItemDiscounts] = useState<Record<string, number>>({}); // cueId -> discount%
  const [printTotalDiscount, setPrintTotalDiscount] = useState<number>(0);
  const [printBuyerName, setPrintBuyerName] = useState<string>('');
<<<<<<< HEAD
  const [pendingPrintOrder, setPendingPrintOrder] = useState<Order | null>(null);
=======
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importProgress, setImportProgress] = useState(0); // 0-100 导入进度
  const [importProgressText, setImportProgressText] = useState('');
  const [isPasteModalOpen, setIsPasteModalOpen] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [importData, setImportData] = useState<{ headers: string[], rows: any[] } | null>(null);
  const [columnMapping, setColumnMapping] = useState<Record<string, string>>({});
  const [editingCue, setEditingCue] = useState<Partial<Cue> | null>(null);
  const [newBrandName, setNewBrandName] = useState('');
  const [isCreatingBrand, setIsCreatingBrand] = useState(false);
  const [editingRowId, setEditingRowId] = useState<string | null>(null);
  const [rowEdits, setRowEdits] = useState<Record<string, Partial<Cue>>>({});
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  // Excel导入增强: 多Sheet、标题行选择、内置编辑器
  const [workbookData, setWorkbookData] = useState<XLSX.WorkBook | null>(null);
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [selectedSheets, setSelectedSheets] = useState<Set<string>>(new Set());
  const [previewSheet, setPreviewSheet] = useState<string>('');
  const [headerRowIndex, setHeaderRowIndex] = useState<number>(0);
  const [rawSheetData, setRawSheetData] = useState<any[][]>([]);
  const [isExcelEditMode, setIsExcelEditMode] = useState(false);
  const [excelEditData, setExcelEditData] = useState<any[][]>([]);
<<<<<<< HEAD
  const excelImportInputRef = React.useRef<HTMLInputElement | null>(null);
  const importPreviewScrollRef = React.useRef<HTMLDivElement | null>(null);
  const importProgressResetTimerRef = React.useRef<number | null>(null);
=======
  const importPreviewScrollRef = React.useRef<HTMLDivElement | null>(null);
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
  // 主表格编辑模式（V2内置Excel编辑器）
  const [isTableEditMode, setIsTableEditMode] = useState(false);
  
  // When entering table edit mode, initialize rowEdits for all visible rows
  const [isSavingAllEdits, setIsSavingAllEdits] = useState(false);
  // 每个Sheet独立的列映射 { sheetName: { fieldKey: colIndex } }
  const [perSheetMapping, setPerSheetMapping] = useState<Record<string, Record<string, number | null>>>({});
  // 当前映射步骤中正在编辑的sheet索引
  const [mappingSheetIndex, setMappingSheetIndex] = useState<number>(0);
  // 所有Sheet的原始数据缓存 { sheetName: any[][] }
  const [allSheetsRawData, setAllSheetsRawData] = useState<Record<string, any[][]>>({});

  // 批量保存所有编辑行
  const handleSaveAllRowEdits = async () => {
    setIsSavingAllEdits(true);
    let successCount = 0;
    let failCount = 0;
    for (const [id, changes] of Object.entries(rowEdits)) {
      try {
        await updateDoc(doc(collection(db, 'cues'), id), { ...changes, updatedAt: new Date().toISOString() });
        successCount++;
      } catch (e) {
        console.error(`保存行 ${id} 失败:`, e);
        failCount++;
      }
    }
    setRowEdits({});
    setIsTableEditMode(false);
    setIsSavingAllEdits(false);
    if (failCount > 0) {
      alert(`保存完成：成功 ${successCount} 条，失败 ${failCount} 条`);
    }
  };

<<<<<<< HEAD
  const clearImportProgressResetTimer = () => {
    if (importProgressResetTimerRef.current !== null) {
      window.clearTimeout(importProgressResetTimerRef.current);
      importProgressResetTimerRef.current = null;
    }
  };

  const scheduleImportProgressReset = () => {
    clearImportProgressResetTimer();
    importProgressResetTimerRef.current = window.setTimeout(() => {
      setImportProgress(0);
      setImportProgressText('');
      importProgressResetTimerRef.current = null;
    }, 1500);
  };

  const clearExcelImportInput = () => {
    if (excelImportInputRef.current) {
      excelImportInputRef.current.value = '';
    }
  };

  const resetExcelImportSession = () => {
    setIsImportModalOpen(false);
    setImportData(null);
    setWorkbookData(null);
    setSheetNames([]);
    setSelectedSheets(new Set());
    setPreviewSheet('');
    setHeaderRowIndex(0);
    setRawSheetData([]);
    setIsExcelEditMode(false);
    setExcelEditData([]);
    setPerSheetMapping({});
    setMappingSheetIndex(0);
    setAllSheetsRawData({});
    setEmbeddedImages({});
  };

=======
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // 检测 Electron API 是否可用
  useEffect(() => {
    if (typeof window !== 'undefined' && !window.electronAPI) {
      console.error('window.electronAPI 未注入！请确保：1) 通过桌面应用窗口打开；2) preload.js 正常加载；3) sandbox 设为 false');
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
        const target = event.target as HTMLElement | null;
        if (target?.closest('input, textarea, [contenteditable="true"]')) return;
        event.preventDefault();
        handleUndoLastAddedCue();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedCueIds, selectionAddHistory]);

  useEffect(() => {
    const container = importPreviewScrollRef.current;
    if (!container) return;

    let dragState: { startX: number; startY: number; scrollLeft: number; scrollTop: number } | null = null;

    const handleMouseDown = (event: MouseEvent) => {
      if (!(event.altKey && event.button === 0)) return;
      dragState = {
        startX: event.clientX,
        startY: event.clientY,
        scrollLeft: container.scrollLeft,
        scrollTop: container.scrollTop,
      };
      event.preventDefault();
      container.style.cursor = 'grabbing';
      document.body.style.userSelect = 'none';
    };

    const handleMouseMove = (event: MouseEvent) => {
      if (!dragState) return;
      container.scrollLeft = dragState.scrollLeft - (event.clientX - dragState.startX);
      container.scrollTop = dragState.scrollTop - (event.clientY - dragState.startY);
    };

    const handleMouseUp = () => {
      dragState = null;
      container.style.cursor = '';
      document.body.style.userSelect = '';
    };

    container.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      container.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isImportModalOpen, rawSheetData, excelEditData, isExcelEditMode]);

<<<<<<< HEAD
  useEffect(() => {
    return () => {
      clearImportProgressResetTimer();
    };
  }, []);

=======
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
  // --- Handlers ---
  
  const prepareImportData = (rows: any[]) => {
    if (rows.length === 0) return;
    const headers = Object.keys(rows[0]);
    setImportData({ headers, rows });

    const initialMapping: Record<string, string> = {};
    headers.forEach(h => {
      if (h.includes('名')) initialMapping.name = h;
      if (h.includes('型')) initialMapping.model = h;
      if (h.includes('款')) initialMapping.style = h;
      if (h.includes('价') || h.includes('金')) initialMapping.price = h;
      if (h.includes('图') || h.includes('像')) initialMapping.imageUrl = h;
      if (h.includes('数') || h.includes('库')) initialMapping.stock = h;
    });
    setColumnMapping(initialMapping);
    setIsImportModalOpen(true);
  };

  // --- 导出所有货品 ---
  const [isExporting, setIsExporting] = useState(false);
  const handleExportAll = async () => {
    if (!window.electronAPI?.database?.exportAll) {
      alert('导出功能需要在桌面应用中使用');
      return;
    }
    setIsExporting(true);
    try {
      const result = await window.electronAPI.database.exportAll();
      if (result.success) {
        alert(`导出成功！\n文件已保存到：${result.path}`);
      } else {
        alert('导出失败：' + (result.error || '未知错误'));
      }
    } catch (err: any) {
      alert('导出失败：' + (err?.message || err));
    } finally {
      setIsExporting(false);
    }
  };

  // --- 填入所有货品 ---
  const [isImporting, setIsImporting] = useState(false);
  const handleImportAll = async () => {
    if (!window.electronAPI?.database?.importAll) {
      alert('导入功能需要在桌面应用中使用');
      return;
    }
    setIsImporting(true);
    try {
      const result = await window.electronAPI.database.importAll();
      if (result.success) {
<<<<<<< HEAD
        if (window.electronAPI?.brands?.getAll && window.electronAPI?.cues?.getAll && window.electronAPI?.orders?.getAll) {
          const [nextBrands, nextCues, nextOrders] = await Promise.all([
            window.electronAPI.brands.getAll(),
            window.electronAPI.cues.getAll(),
            window.electronAPI.orders.getAll(),
          ]);
          setBrands(nextBrands as Brand[]);
          setCues(nextCues as Cue[]);
          setSaleOrders(nextOrders as Order[]);
        }

        const importedBrands = result.importedBrands ?? 0;
        const importedCues = result.importedCues ?? 0;
        const importedOrders = result.importedOrders ?? 0;
        const importedImages = result.importedImages ?? 0;

        if (importedBrands === 0 && importedCues === 0 && importedOrders === 0 && importedImages === 0) {
          alert('导入完成，但没有新增数据。\n如果你导入的是同一份已经存在的数据，系统会自动去重，所以界面看起来会像“没反应”。');
        } else {
          alert(`导入成功！\n新增品类：${importedBrands} 个\n新增货品：${importedCues} 个\n新增售卖单：${importedOrders} 张\n导入图片：${importedImages} 张`);
        }
=======
        alert(`导入成功！\n新增品类：${result.importedBrands} 个\n新增货品：${result.importedCues} 个\n导入图片：${result.importedImages} 张`);
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
      } else {
        alert('导入失败：' + (result.error || '未知错误'));
      }
    } catch (err: any) {
      alert('导入失败：' + (err?.message || err));
    } finally {
      setIsImporting(false);
    }
  };

  const handleExcelUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
<<<<<<< HEAD
    if (!file) {
      clearExcelImportInput();
      return;
    }

    if (file.size > 500 * 1024 * 1024) {
      alert(`文件太大啦 (${(file.size / 1024 / 1024).toFixed(1)}MB)！上限500MB。`);
      clearExcelImportInput();
      return;
    }

    clearImportProgressResetTimer();
    resetExcelImportSession();
    setImportProgress(0);
    setImportProgressText('');

    const reader = new FileReader();
    reader.onerror = () => {
      console.error('读取表格文件失败');
      alert('读取表格失败，请重试');
      clearExcelImportInput();
      setImportProgress(0);
      setImportProgressText('');
    };
    reader.onload = async (event) => {
      try {
        setImportProgress(5);
        setImportProgressText('读取文件...');
        // 让React先渲染进度条
        await new Promise(r => setTimeout(r, 50));
        const data = new Uint8Array(event.target?.result as ArrayBuffer);
        setImportProgress(15);
        setImportProgressText('解析表格...');
        await new Promise(r => setTimeout(r, 50));
        const wb = XLSX.read(data, { type: 'array' });
        const names = wb.SheetNames;
        setWorkbookData(wb);
        setSheetNames(names);
        // 默认选中第一个sheet，预览第一个
        setSelectedSheets(new Set([names[0]]));
        setPreviewSheet(names[0]);
        setIsExcelEditMode(false);
        // 缓存所有sheet的原始数据
        setImportProgress(30);
        setImportProgressText('加载数据...');
        await new Promise(r => setTimeout(r, 50));
        const allRaw: Record<string, any[][]> = {};
        names.forEach(name => {
          const ws = wb.Sheets[name];
          allRaw[name] = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
        });
        setAllSheetsRawData(allRaw);
        // 提取嵌入图片
        setImportProgress(50);
        setImportProgressText('提取嵌入图片...');
        await new Promise(r => setTimeout(r, 50));
        await extractEmbeddedImages(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength), wb);
        setImportProgress(90);
        setImportProgressText('准备界面...');
        await new Promise(r => setTimeout(r, 50));
        // 图片提取完成后再加载sheet数据和打开模态框
        loadSheetData(wb, names[0]);
        setImportProgress(100);
        setImportProgressText('加载完成！');
        scheduleImportProgressReset();
      } catch (error) {
        console.error('导入表格失败:', error);
        alert('导入表格失败，请检查文件内容后重试');
        setImportProgress(0);
        setImportProgressText('');
      } finally {
        clearExcelImportInput();
      }
=======
    if (!file) return;

    if (file.size > 500 * 1024 * 1024) {
      alert(`文件太大啦 (${(file.size / 1024 / 1024).toFixed(1)}MB)！上限500MB。`);
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      setImportProgress(5);
      setImportProgressText('读取文件...');
      // 让React先渲染进度条
      await new Promise(r => setTimeout(r, 50));
      const data = new Uint8Array(event.target?.result as ArrayBuffer);
      setImportProgress(15);
      setImportProgressText('解析表格...');
      await new Promise(r => setTimeout(r, 50));
      const wb = XLSX.read(data, { type: 'array' });
      const names = wb.SheetNames;
      setWorkbookData(wb);
      setSheetNames(names);
      // 默认选中第一个sheet，预览第一个
      setSelectedSheets(new Set([names[0]]));
      setPreviewSheet(names[0]);
      setIsExcelEditMode(false);
      // 缓存所有sheet的原始数据
      setImportProgress(30);
      setImportProgressText('加载数据...');
      await new Promise(r => setTimeout(r, 50));
      const allRaw: Record<string, any[][]> = {};
      names.forEach(name => {
        const ws = wb.Sheets[name];
        allRaw[name] = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
      });
      setAllSheetsRawData(allRaw);
      // 提取嵌入图片
      setImportProgress(50);
      setImportProgressText('提取嵌入图片...');
      await new Promise(r => setTimeout(r, 50));
      await extractEmbeddedImages(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength), wb);
      setImportProgress(90);
      setImportProgressText('准备界面...');
      await new Promise(r => setTimeout(r, 50));
      // 图片提取完成后再加载sheet数据和打开模态框
      loadSheetData(wb, names[0]);
      setImportProgress(100);
      setImportProgressText('加载完成！');
      // 短暂展示完成后自动隐藏
      setTimeout(() => { setImportProgress(0); setImportProgressText(''); }, 1500);
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
    };
    reader.readAsArrayBuffer(file);
  };

  const loadSheetData = (wb: XLSX.WorkBook, sheetName: string) => {
<<<<<<< HEAD
    const cachedRawData = allSheetsRawData[sheetName];
    const rawData: any[][] = cachedRawData
      ? cachedRawData.map(row => [...row])
      : XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { header: 1, defval: '' });
    setRawSheetData(rawData.map(row => [...row]));
=======
    const ws = wb.Sheets[sheetName];
    // 获取原始二维数组数据（包含合并单元格信息）
    const rawData: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
    setRawSheetData(rawData);
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
    setHeaderRowIndex(0);
    setExcelEditData(rawData.map(row => [...row]));
    setIsImportModalOpen(true);
  };

  const handleSheetToggle = (sheetName: string) => {
    setSelectedSheets(prev => {
      const next = new Set(prev);
      if (next.has(sheetName)) {
        // 至少保留一个选中的sheet
        if (next.size > 1) {
          next.delete(sheetName);
        }
      } else {
        next.add(sheetName);
      }
      return next;
    });
    // 同时切换预览到点击的sheet
    setPreviewSheet(sheetName);
    setIsExcelEditMode(false);
    if (workbookData) {
      loadSheetData(workbookData, sheetName);
    }
  };

  const handleSelectAllSheets = () => {
    setSelectedSheets(new Set(sheetNames));
  };

  const handleDeselectAllSheets = () => {
    // 至少保留当前预览的sheet
    setSelectedSheets(new Set([previewSheet]));
  };

  const handleHeaderRowChange = (rowIndex: number) => {
    setHeaderRowIndex(rowIndex);
  };

  const getFilteredImportRowsFromRaw = (rawData: any[][], hri: number) => {
    if (rawData.length <= hri) return { headers: [], rows: [], headerLabels: {} };
    
    const headerRow = rawData[hri].map((cell: any) => String(cell || '').trim());
    
    // 只保留指定的列: 货品名称、型号、款式、价格、库存量、图片链接
    const targetFields = [
      { key: 'name', keywords: ['名称', '名字', '货品名', '品名', '产品名'] },
      { key: 'model', keywords: ['型号', '模型', '规格'] },
      { key: 'style', keywords: ['款式', '风格', '样式', '颜色'] },
      { key: 'price', keywords: ['价格', '金额', '单价', '售价'] },
      { key: 'stock', keywords: ['库存', '数量', '库存量', '存量'] },
      { key: 'imageUrl', keywords: ['图片', '图像', '照片', '链接', '图链'] },
    ];

    // 找到每个目标字段对应的列索引
    const colMapping: Record<string, number> = {};
    const headerLabels: Record<string, string> = {};
    headerRow.forEach((header: string, idx: number) => {
      const h = header.replace(/[\s()（）必填]/g, '');
      for (const field of targetFields) {
        if (colMapping[field.key] !== undefined) continue;
        if (field.keywords.some(kw => h.includes(kw))) {
          colMapping[field.key] = idx;
          headerLabels[field.key] = header;
        }
      }
    });

    const headers = Object.keys(colMapping);
    const rows: any[] = [];

    for (let i = hri + 1; i < rawData.length; i++) {
      const row = rawData[i];
      
      // 跳过空行
      if (!row || row.every((cell: any) => !cell && cell !== 0)) continue;
      
      // 跳过合并单元格的行（该行数据与标题行完全相同）
      const rowText = row.map((cell: any) => String(cell || '').trim().replace(/[\s()（）必填]/g, ''));
      const headerText = headerRow.map((h: string) => h.replace(/[\s()（）必填]/g, ''));
      const isDuplicateHeader = headerText.every((h, idx) => h === (rowText[idx] || ''));
      if (isDuplicateHeader) continue;
      
      // 跳过合并单元格（某个单元格内容横跨多列，通常是类别名称）
      const nonEmptyCells = row.filter((cell: any) => String(cell || '').trim() !== '');
      if (nonEmptyCells.length === 1 && headers.length > 1) continue;

      const rowData: Record<string, any> = {};
      for (const [field, colIdx] of Object.entries(colMapping)) {
        rowData[field] = row[colIdx] ?? '';
      }
      rows.push(rowData);
    }

    return { headers, rows, headerLabels };
  };

  // 当前预览sheet的过滤结果（用于显示预览信息）
  const getFilteredImportRows = () => {
    return getFilteredImportRowsFromRaw(rawSheetData, headerRowIndex);
  };

  const handleConfirmImportConfig = async () => {
    if (!workbookData) return;
<<<<<<< HEAD

    const editedPreviewSheetData = excelEditData.map(row => [...row]);
    const effectiveAllSheetsRawData =
      isExcelEditMode && previewSheet
        ? {
            ...allSheetsRawData,
            [previewSheet]: editedPreviewSheetData,
          }
        : allSheetsRawData;

    if (isExcelEditMode && previewSheet) {
      setRawSheetData(editedPreviewSheetData.map(row => [...row]));
      setExcelEditData(editedPreviewSheetData.map(row => [...row]));
      setAllSheetsRawData(effectiveAllSheetsRawData);
      setIsExcelEditMode(false);
    }
=======
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
    
    // 为每个选中Sheet自动检测列映射
    const targetFields = [
      { key: 'name', keywords: ['名称', '名字', '货品名', '品名', '产品名'] },
      { key: 'model', keywords: ['型号', '模型', '规格'] },
      { key: 'style', keywords: ['款式', '风格', '样式', '颜色'] },
      { key: 'price', keywords: ['价格', '金额', '单价', '售价'] },
      { key: 'stock', keywords: ['库存', '数量', '库存量', '存量'] },
      { key: 'imageUrl', keywords: ['图片', '图像', '照片', '链接', '图链'] },
    ];

    const autoMapping: Record<string, Record<string, number | null>> = {};
    for (const sheetName of selectedSheets) {
<<<<<<< HEAD
      const rawData = effectiveAllSheetsRawData[sheetName];
=======
      const rawData = allSheetsRawData[sheetName];
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
      if (!rawData || rawData.length <= headerRowIndex) {
        autoMapping[sheetName] = {};
        continue;
      }
      const headerRow = rawData[headerRowIndex].map((cell: any) => String(cell || '').trim());
      const mapping: Record<string, number | null> = {};
      
      headerRow.forEach((header: string, idx: number) => {
        const h = header.replace(/[\s()（）必填]/g, '');
        for (const field of targetFields) {
          if (mapping[field.key] !== undefined) continue;
          if (field.keywords.some(kw => h.includes(kw))) {
            mapping[field.key] = idx;
          }
        }
      });
      
      // 未匹配的字段设为null
      targetFields.forEach(f => {
        if (mapping[f.key] === undefined) mapping[f.key] = null;
      });
      
      autoMapping[sheetName] = mapping;
    }

    // 保留已有映射，只为未映射的sheet生成自动映射
    setPerSheetMapping(prev => {
      const merged = { ...prev };
      for (const sheetName of selectedSheets) {
        if (merged[sheetName] && Object.values(merged[sheetName]).some(v => v !== null && v !== undefined)) {
          // 已有映射，保留
          continue;
        }
        merged[sheetName] = autoMapping[sheetName] || {};
      }
      return merged;
    });
    setMappingSheetIndex(0);
    // 进入映射模式：设置importData为一个标记，让映射模态框显示
    setImportData({ headers: [], rows: [] });
  };

  // 获取当前映射sheet的标题行列文字
<<<<<<< HEAD
  const getCurrentMappingSheetHeaders = (): Array<{ index: number; label: string }> => {
=======
  const getCurrentMappingSheetHeaders = (): string[] => {
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
    const sheetArr = Array.from(selectedSheets);
    if (mappingSheetIndex >= sheetArr.length) return [];
    const sheetName = sheetArr[mappingSheetIndex];
    const rawData = allSheetsRawData[sheetName];
    if (!rawData || rawData.length <= headerRowIndex) return [];
<<<<<<< HEAD
    return rawData[headerRowIndex]
      .map((cell: any, index: number) => ({ index, label: String(cell || '').trim() }))
      .filter(({ label }) => label !== '');
=======
    return rawData[headerRowIndex].map((cell: any) => String(cell || '').trim()).filter((h: string) => h !== '');
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
  };

  // 执行最终导入（所有sheet映射完成后）
  const executeFinalImport = async () => {
    if (!selectedBrandId) return;
    setLoading(true);
    const brandId = selectedBrandId;
    const now = new Date().toISOString();
    let successCount = 0;
    let failCount = 0;
    const totalSheets = selectedSheets.size;
    let processedSheets = 0;

    try {
      for (const sheetName of selectedSheets) {
        setImportProgress(Math.round((processedSheets / totalSheets) * 80));
        setImportProgressText(`导入 ${sheetName}...`);
        const mapping = perSheetMapping[sheetName];
        if (!mapping) continue;
        const rawData = allSheetsRawData[sheetName];
        if (!rawData || rawData.length <= headerRowIndex) continue;

        for (let i = headerRowIndex + 1; i < rawData.length; i++) {
          const row = rawData[i];
          if (!row || row.every((cell: any) => !cell && cell !== 0)) continue;

          // 跳过合并单元格的行
          const headerRow = rawData[headerRowIndex].map((cell: any) => String(cell || '').trim());
          const rowText = row.map((cell: any) => String(cell || '').trim().replace(/[\s()（）必填]/g, ''));
          const headerText = headerRow.map((h: string) => h.replace(/[\s()（）必填]/g, ''));
          const isDuplicateHeader = headerText.every((h, idx) => h === (rowText[idx] || ''));
          if (isDuplicateHeader) continue;

          const nonEmptyCells = row.filter((cell: any) => String(cell || '').trim() !== '');
          if (nonEmptyCells.length === 1 && Object.values(mapping).filter(v => v !== null).length > 1) continue;

          try {
            // 检查嵌入图片：如果imageUrl列为空，查找该行各列是否有嵌入图片
            let imageUrl = String(mapping.imageUrl !== null ? (row[mapping.imageUrl] ?? '') : '');
            
            // 清理DISPIMG公式：如果是=DISPIMG("ID_xxx",1)格式，说明图片在嵌入图片中
            const dispImgMatch = imageUrl.match(/^=DISPIMG\("([^"]+)"(?:\s*,\s*\d+)?\)$/i);
            if (dispImgMatch) {
              imageUrl = ''; // 清除DISPIMG公式文本，从嵌入图片中查找
            }
            
            // 同样检查name列是否有DISPIMG（有些表格图片不在imageUrl列）
            let nameVal = String(mapping.name !== null ? (row[mapping.name] ?? '') : '');
            const nameDispMatch = nameVal.match(/^=DISPIMG\("([^"]+)"(?:\s*,\s*\d+)?\)$/i);
            if (nameDispMatch) {
              nameVal = ''; // 清除DISPIMG公式文本
            }
            
            if (!imageUrl) {
              // 查找嵌入图片：遍历该行各列，看是否有对应的嵌入图片
              for (let colIdx = 0; colIdx < row.length; colIdx++) {
                const cellRef = XLSX.utils.encode_cell({ r: i, c: colIdx });
                const imgKey = `${sheetName}!${cellRef}`;
                if (embeddedImages[imgKey]) {
                  // 通过Electron IPC保存嵌入图片
                  if (window.electronAPI?.file?.upload) {
                    try {
                      const dataUrl = embeddedImages[imgKey];
                      const result = await window.electronAPI.file.upload(dataUrl);
                      if (result.success && result.url) {
                        imageUrl = result.url;
                      } else {
                        throw new Error(result.error || '保存嵌入图片失败');
                      }
                    } catch (e) {
                      console.warn('保存嵌入图片失败:', e);
                      imageUrl = embeddedImages[imgKey]; // 回退到base64
                    }
                  } else {
                    imageUrl = embeddedImages[imgKey]; // 浏览器模式使用base64
                  }
                  break;
                }
              }
            }

            const cueData = {
              brandId,
              name: String(mapping.name !== null ? (row[mapping.name] ?? '') : '').slice(0, 100) || '未命名',
              model: String(mapping.model !== null ? (row[mapping.model] ?? '') : '').slice(0, 100),
              style: String(mapping.style !== null ? (row[mapping.style] ?? '') : '').slice(0, 100),
              price: Number(mapping.price !== null ? row[mapping.price] : 0) || 0,
              imageUrl,
              stock: Number(mapping.stock !== null ? row[mapping.stock] : 0) || 0,
              createdAt: now,
              updatedAt: now
            };

            if (cueData.name === '未命名' && !cueData.model && !cueData.price) continue;

            await addDoc(collection(db, 'cues'), cueData);
            successCount++;
          } catch (e) {
            console.error('导入行失败:', e);
            failCount++;
          }
        }
        processedSheets++;
      }

      setImportProgress(100);
      setImportProgressText('导入完成！');
      alert(`导入完成！成功: ${successCount}, 失败: ${failCount}`);
      setIsImportModalOpen(false);
      setImportData(null);
      setWorkbookData(null);
      setRawSheetData([]);
      setSheetNames([]);
      setSelectedSheets(new Set());
      setPreviewSheet('');
      setPerSheetMapping({});
      setAllSheetsRawData({});
      setEmbeddedImages({});
    } catch (error) {
      console.error('导入失败:', error);
      alert('导入过程中出现错误，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleExcelCellEdit = (rowIdx: number, colIdx: number, value: string) => {
    setExcelEditData(prev => {
      const newData = prev.map(row => [...row]);
      if (!newData[rowIdx]) newData[rowIdx] = [];
      newData[rowIdx][colIdx] = value;
      return newData;
    });
  };

  const handleApplyExcelEdits = () => {
<<<<<<< HEAD
    const nextRawData = excelEditData.map(row => [...row]);
    setRawSheetData(nextRawData.map(row => [...row]));
    setExcelEditData(nextRawData.map(row => [...row]));
    if (previewSheet) {
      setAllSheetsRawData(prev => ({
        ...prev,
        [previewSheet]: nextRawData.map(row => [...row]),
      }));
    }
=======
    setRawSheetData(excelEditData.map(row => [...row]));
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
    setIsExcelEditMode(false);
  };

  const handlePasteImport = () => {
    const content = pasteText.trim();
    if (!content) {
      alert('请先粘贴表格内容');
      return;
    }

    const lines = content.split(/\r?\n/).map(line => line.trim()).filter(line => line.length > 0);
    if (lines.length < 2) {
      alert('请粘贴至少包含表头和一行数据的表格内容');
      return;
    }

    const parseLine = (line: string) => {
      if (line.includes('\t')) return line.split('\t');
      if (line.includes(',')) return line.split(',');
      return line.split(/\s+/);
    };

    const rawRows = lines.map(parseLine);
    const headers = rawRows[0].map(cell => cell.trim());
    const rows = rawRows.slice(1).map(cells => {
      const row: Record<string, string> = {};
      headers.forEach((header, idx) => {
        row[header] = (cells[idx] || '').trim();
      });
      return row;
    });

    setPasteText('');
    setIsPasteModalOpen(false);
    prepareImportData(rows);
  };

  // 从Excel文件中提取嵌入图片
  // XLSX是ZIP格式，图片存储在xl/media/目录
  // 统一通过解析drawing XML锚点定位图片位置
  const [embeddedImages, setEmbeddedImages] = useState<Record<string, string>>({});

  const extractEmbeddedImages = async (arrayBuffer: ArrayBuffer, wbParam?: XLSX.WorkBook) => {
    try {
      const zip = await JSZip.loadAsync(arrayBuffer);
      const imageMap: Record<string, string> = {};
      const normalizeZipPath = (value: string) => value.replace(/\\/g, '/').replace(/\/+/g, '/');
      const resolveRelationshipTarget = (relsPath: string, target: string) => {
        const normalizedTarget = normalizeZipPath(target);
        if (normalizedTarget.startsWith('xl/')) return normalizedTarget;

        const ownerPath = normalizeZipPath(relsPath)
          .replace('/_rels/', '/')
          .replace(/\.rels$/, '');
        const ownerDir = ownerPath.includes('/') ? ownerPath.substring(0, ownerPath.lastIndexOf('/')) : '';
        const parts = ownerDir ? ownerDir.split('/') : [];

        for (const part of normalizedTarget.split('/')) {
          if (!part || part === '.') continue;
          if (part === '..') {
            parts.pop();
            continue;
          }
          parts.push(part);
        }

        return parts.join('/');
      };

      // 1. 加载所有 xl/media/ 下的图片文件 → base64 dataURL
      const mediaFiles: Record<string, string> = {};
      const mediaEntries: string[] = [];
      zip.forEach((relativePath, file) => {
        if (relativePath.startsWith('xl/media/') && !file.dir) {
          mediaEntries.push(relativePath);
        }
      });
      for (const mediaPath of mediaEntries) {
        const f = zip.file(mediaPath);
        if (f) {
          const ext = mediaPath.split('.').pop()?.toLowerCase() || 'png';
          const mimeMap: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', bmp: 'image/bmp', svg: 'image/svg+xml', webp: 'image/webp', tiff: 'image/tiff', tif: 'image/tiff', emf: 'image/x-emf', wmf: 'image/x-wmf' };
          const mime = mimeMap[ext] || 'image/png';
          const blob = await f.async('blob');
          const dataUrl = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.readAsDataURL(new Blob([blob], { type: mime }));
          });
          mediaFiles[mediaPath] = dataUrl;
        }
      }
      console.log('[extractEmbeddedImages] Loaded', Object.keys(mediaFiles).length, 'media files:', Object.keys(mediaFiles));

      if (Object.keys(mediaFiles).length === 0) {
        console.log('[extractEmbeddedImages] No media files found');
        setEmbeddedImages({});
        return;
      }

      // 2. 解析 sheet 关系文件 xl/worksheets/_rels/sheetN.xml.rels
      //    找到 sheet → drawing 的关系
      const sheetDrawingRels: Record<string, string> = {}; // sheetName → drawingPath
      const sheetRelsEntries: string[] = [];
      zip.forEach((p) => { if (p.startsWith('xl/worksheets/_rels/') && p.endsWith('.rels')) sheetRelsEntries.push(p); });
      
      for (const relsPath of sheetRelsEntries) {
        const relsFile = zip.file(relsPath);
        if (!relsFile) continue;
        const relsXml = await relsFile.async('text');
        // 从relsPath推断sheet名: xl/worksheets/_rels/sheet1.xml.rels → sheet1
        const sheetMatch = relsPath.match(/_rels\/(sheet\d+\.xml)\.rels/);
        if (!sheetMatch) continue;
        const sheetXmlName = sheetMatch[1]; // e.g. "sheet1.xml"
        // 找drawing关系
        const drawingMatch = relsXml.match(/Target="([^"]*drawing[^"]*)"/g);
        if (drawingMatch) {
          for (const dm of drawingMatch) {
            const target = dm.match(/Target="([^"]*)"/)?.[1];
            if (target) {
              // target可能是 "../drawings/drawing1.xml" 或 "drawings/drawing1.xml"
              let drawingPath = target;
              if (drawingPath.startsWith('../')) {
                drawingPath = 'xl/' + drawingPath.substring(3);
              } else if (!drawingPath.startsWith('xl/')) {
                drawingPath = 'xl/worksheets/' + drawingPath;
              }
              sheetDrawingRels[sheetXmlName] = drawingPath;
            }
          }
        }
      }
      console.log('[extractEmbeddedImages] Sheet→Drawing rels:', sheetDrawingRels);

      // 3. 构建sheetXmlName → sheetName映射
      //    从xl/workbook.xml获取sheet名
      const sheetNameMap: Record<string, string> = {}; // "sheet1.xml" → "Sheet1"
      const workbookFile = zip.file('xl/workbook.xml');
      if (workbookFile) {
        const wbXml = await workbookFile.async('text');
        // 解析 <sheet name="xxx" r:id="rId1"/>
        const sheetRegex = /<sheet\s[^>]*name="([^"]*)"[^>]*r:id="([^"]*)"[^>]*\/?>/g;
        // 也需要从xl/workbook.xml.rels获取rId → sheet文件路径
        const wbRelsFile = zip.file('xl/_rels/workbook.xml.rels');
        const wbRelsXml = wbRelsFile ? await wbRelsFile.async('text') : '';
        const rIdToPath: Record<string, string> = {};
        const rIdRegex = /Id="([^"]*)"[^>]*Target="([^"]*)"/g;
        let rIdMatch;
        while ((rIdMatch = rIdRegex.exec(wbRelsXml)) !== null) {
          rIdToPath[rIdMatch[1]] = rIdMatch[2]; // e.g. "rId1" → "worksheets/sheet1.xml"
        }
        
        let sheetMatch;
        while ((sheetMatch = sheetRegex.exec(wbXml)) !== null) {
          const name = sheetMatch[1];
          const rId = sheetMatch[2];
          const target = rIdToPath[rId];
          if (target) {
            // target: "worksheets/sheet1.xml" → "sheet1.xml"
            const fileName = target.split('/').pop() || '';
            sheetNameMap[fileName] = name;
          }
        }
      }
      // Fallback: 如果workbook解析失败，用sheet1→Sheet1等
      if (Object.keys(sheetNameMap).length === 0) {
        for (const sheetXmlName of Object.keys(sheetDrawingRels)) {
          const num = sheetXmlName.match(/sheet(\d+)/)?.[1] || '1';
          sheetNameMap[sheetXmlName] = `Sheet${num}`;
        }
      }
      console.log('[extractEmbeddedImages] Sheet name map:', sheetNameMap);

      // 4. 解析每个 drawing XML，提取图片锚点和rId
      for (const [sheetXmlName, drawingPath] of Object.entries(sheetDrawingRels)) {
        const sheetName = sheetNameMap[sheetXmlName] || sheetXmlName.replace('.xml', '');
        
        const drawingFile = zip.file(drawingPath);
        if (!drawingFile) continue;
        const drawingXml = await drawingFile.async('text');
        
        // 解析 drawing XML.rels 获取 rId → 图片路径
        const drawingRelsPath = drawingPath.replace('drawings/', 'drawings/_rels/') + '.rels';
        const drawingRelsFile = zip.file(drawingRelsPath);
        const drawingRels: Record<string, string> = {}; // rId → xl/media/xxx
        if (drawingRelsFile) {
          const drXml = await drawingRelsFile.async('text');
          const drRegex = /Id="([^"]*)"[^>]*Target="([^"]*)"/g;
          let m;
          while ((m = drRegex.exec(drXml)) !== null) {
            let target = m[2];
            if (target.startsWith('../')) {
              target = 'xl/' + target.substring(3);
            } else if (!target.startsWith('xl/')) {
              target = 'xl/drawings/' + target;
            }
            drawingRels[m[1]] = target;
          }
        }
        console.log(`[extractEmbeddedImages] Drawing rels for ${sheetName}:`, drawingRels);

        // 5. 从drawing XML中提取所有图片及其锚点
        // 两种锚点格式:
        //   TwoCellAnchor: <xdr:twoCellAnchor><xdr:from>...<xdr:to>...
        //   OneCellAnchor: <xdr:oneCellAnchor><xdr:from>...
        //   WPS cellImage: <etc:cellImage><xdr:pic>... (无锚点,用DISPIMG关联)
        
        // 先处理有锚点的标准图片
        // TwoCellAnchor
        const twoCellRegex = /<xdr:twoCellAnchor[^>]*>([\s\S]*?)<\/xdr:twoCellAnchor>/g;
        let anchorMatch;
        while ((anchorMatch = twoCellRegex.exec(drawingXml)) !== null) {
          const anchorContent = anchorMatch[1];
          // 提取 from 行列
          const fromMatch = anchorContent.match(/<xdr:from>([\s\S]*?)<\/xdr:from>/);
          if (!fromMatch) continue;
          const fromContent = fromMatch[1];
          const fromRow = fromContent.match(/<xdr:row>(\d+)<\/xdr:row>/)?.[1];
          const fromCol = fromContent.match(/<xdr:col>(\d+)<\/xdr:col>/)?.[1];
          if (fromRow === undefined || fromCol === undefined) continue;
          
          // 提取 r:embed (图片rId)
          const embedMatch = anchorContent.match(/r:embed="([^"]*)"/);
          if (!embedMatch) continue;
          const rId = embedMatch[1];
          const imagePath = drawingRels[rId];
          
          if (imagePath && mediaFiles[imagePath]) {
            const row = parseInt(fromRow);
            const col = parseInt(fromCol);
            const addr = XLSX.utils.encode_cell({ r: row, c: col });
            const key = `${sheetName}!${addr}`;
            imageMap[key] = mediaFiles[imagePath];
            console.log(`[extractEmbeddedImages] TwoCellAnchor: ${key} → ${imagePath}`);
          }
        }
        
        // OneCellAnchor
        const oneCellRegex = /<xdr:oneCellAnchor[^>]*>([\s\S]*?)<\/xdr:oneCellAnchor>/g;
        while ((anchorMatch = oneCellRegex.exec(drawingXml)) !== null) {
          const anchorContent = anchorMatch[1];
          const fromMatch = anchorContent.match(/<xdr:from>([\s\S]*?)<\/xdr:from>/);
          if (!fromMatch) continue;
          const fromContent = fromMatch[1];
          const fromRow = fromContent.match(/<xdr:row>(\d+)<\/xdr:row>/)?.[1];
          const fromCol = fromContent.match(/<xdr:col>(\d+)<\/xdr:col>/)?.[1];
          if (fromRow === undefined || fromCol === undefined) continue;
          
          const embedMatch = anchorContent.match(/r:embed="([^"]*)"/);
          if (!embedMatch) continue;
          const rId = embedMatch[1];
          const imagePath = drawingRels[rId];
          
          if (imagePath && mediaFiles[imagePath]) {
            const row = parseInt(fromRow);
            const col = parseInt(fromCol);
            const addr = XLSX.utils.encode_cell({ r: row, c: col });
            const key = `${sheetName}!${addr}`;
            imageMap[key] = mediaFiles[imagePath];
            console.log(`[extractEmbeddedImages] OneCellAnchor: ${key} → ${imagePath}`);
          }
        }

        // WPS cellImage (无锚点,用DISPIMG关联)
        const cellImageRegex = /<etc:cellImage>([\s\S]*?)<\/etc:cellImage>/g;
        let ciMatch;
        while ((ciMatch = cellImageRegex.exec(drawingXml)) !== null) {
          const ciContent = ciMatch[1];
          // 提取 cNvPr name
          const cnvPrMatch = ciContent.match(/cNvPr[^>]*name="([^"]*)"/);
          // 提取 r:embed
          const embedMatch = ciContent.match(/r:embed="([^"]*)"/);
          if (cnvPrMatch && embedMatch) {
            const imgName = cnvPrMatch[1];
            const rId = embedMatch[1];
            const imagePath = drawingRels[rId];
            
            if (imagePath && mediaFiles[imagePath]) {
              // 暂存到 wpsCellImages，稍后通过DISPIMG关联到单元格
              if (!(imageMap as any)._wpsCellImages) (imageMap as any)._wpsCellImages = [];
              (imageMap as any)._wpsCellImages.push({ imgName, imagePath, dataUrl: mediaFiles[imagePath], sheetName });
              console.log(`[extractEmbeddedImages] WPS cellImage: name=${imgName}, rId=${rId} → ${imagePath}`);
            }
          }
        }
      }

      // 6. 处理WPS DISPIMG关联
      //    单元格公式 =DISPIMG("ID_xxx",1) → 匹配cNvPr name → 图片
      const wpsImages: Array<{imgName: string, dataUrl: string, sheetName: string}> = (imageMap as any)._wpsCellImages || [];
      delete (imageMap as any)._wpsCellImages;
      
      if (wpsImages.length > 0) {
        console.log(`[extractEmbeddedImages] Found ${wpsImages.length} WPS cellImages, searching for DISPIMG formulas...`);
        
        // 方法1: 通过XLSX库的cell对象查找
        for (const { imgName, dataUrl, sheetName } of wpsImages) {
          const ws = (wbParam || workbookData)?.Sheets[sheetName];
          if (!ws) continue;
          const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
          let found = false;
          for (let r = range.s.r; r <= range.e.r && !found; r++) {
            for (let c = range.s.c; c <= range.e.c && !found; c++) {
              const addr = XLSX.utils.encode_cell({ r, c });
              const cell = ws[addr];
              if (!cell) continue;
              const cellStr = String(cell.f || cell.v || '');
              if (cellStr.includes(imgName) || cellStr.match(/DISPIMG\s*\(\s*["']([^"']+)["']/)?.[1] === imgName) {
                imageMap[`${sheetName}!${addr}`] = dataUrl;
                found = true;
                console.log(`[extractEmbeddedImages] WPS DISPIMG matched: ${sheetName}!${addr} → ${imgName}`);
              }
            }
          }
        }
        
        // 方法2: 直接从sheet XML查找DISPIMG
        for (const { imgName, dataUrl, sheetName } of wpsImages) {
          // 如果已经匹配了就跳过
          if (Object.entries(imageMap).some(([key]) => key.startsWith(`${sheetName}!`) && imageMap[key] === dataUrl)) continue;
          
          // 找到sheet文件
          let sheetPath = '';
          for (const [xmlName, sName] of Object.entries(sheetNameMap)) {
            if (sName === sheetName) {
              sheetPath = `xl/worksheets/${xmlName}`;
              break;
            }
          }
          if (!sheetPath) continue;
          const sheetFile = zip.file(sheetPath);
          if (!sheetFile) continue;
          const sheetXml = await sheetFile.async('text');
          
          const cellRegex = /<c\s[^>]*r="([A-Z]+\d+)"[^>]*>([\s\S]*?)<\/c>/g;
          let cellMatch;
          while ((cellMatch = cellRegex.exec(sheetXml)) !== null) {
            const cellRef = cellMatch[1];
            const cellContent = cellMatch[2];
            const fMatch = cellContent.match(/<f[^>]*>([\s\S]*?)<\/f>/);
            const vMatch = cellContent.match(/<v[^>]*>([\s\S]*?)<\/v>/);
            const formulaText = fMatch ? fMatch[1] : (vMatch ? vMatch[1] : '');
            if (formulaText.includes(imgName)) {
              imageMap[`${sheetName}!${cellRef}`] = dataUrl;
              console.log(`[extractEmbeddedImages] WPS XML match: ${sheetName}!${cellRef} → ${imgName}`);
              break;
            }
          }
        }
      }

      // 7. 如果drawing方式未找到图片，尝试WPS专用路径
      {
        console.log('[extractEmbeddedImages] Trying WPS cellimages.xml path...');
        
        const cellImagesRelsPath = zip.file('xl/_rels/cellimages.xml.rels')
          ? 'xl/_rels/cellimages.xml.rels'
          : (zip.file('xl/cellimages.xml.rels') ? 'xl/cellimages.xml.rels' : '');
        const cellImagesRelsFile = cellImagesRelsPath ? zip.file(cellImagesRelsPath) : null;
        if (cellImagesRelsFile) {
          const relsXml = await cellImagesRelsFile.async('text');
          const cellImagesRels: Record<string, string> = {};
          const relsMatches = relsXml.matchAll(/Id="([^"]+)"[^>]*Target="([^"]+)"/g);
          for (const m of relsMatches) {
            cellImagesRels[m[1]] = resolveRelationshipTarget(cellImagesRelsPath, m[2]);
          }
          
          const cellImagesFile = zip.file('xl/cellimages.xml');
          if (cellImagesFile && Object.keys(cellImagesRels).length > 0) {
            const ciXml = await cellImagesFile.async('text');
            
            // 解析 cellimages.xml: name → rId
            const wpsNameToRId: Record<string, string> = {};
            const picRegex = /<xdr:pic[^>]*>([\s\S]*?)<\/xdr:pic>/g;
            let picMatch;
            while ((picMatch = picRegex.exec(ciXml)) !== null) {
              const picContent = picMatch[1];
              const nameMatch = picContent.match(/cNvPr[^>]*name="([^"]*)"/);
              const embedMatch = picContent.match(/r:embed="([^"]*)"/);
              if (nameMatch && embedMatch) {
                wpsNameToRId[nameMatch[1]] = embedMatch[1];
              }
            }
            
            console.log('[extractEmbeddedImages] WPS cellimages: nameToRId', wpsNameToRId, 'rels', cellImagesRels);
            
            // 通过DISPIMG公式匹配
            for (const sheetName of (wbParam || workbookData)?.SheetNames || []) {
              // 先用XLSX库
              const ws = (wbParam || workbookData)?.Sheets[sheetName];
              if (!ws) continue;
              const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
              for (let r = range.s.r; r <= range.e.r; r++) {
                for (let c = range.s.c; c <= range.e.c; c++) {
                  const addr = XLSX.utils.encode_cell({ r, c });
                  const cell = ws[addr];
                  if (!cell) continue;
                  const cellStr = String(cell.f || cell.v || '');
                  const dispMatch = cellStr.match(/DISPIMG\("([^"]+)"(?:\s*,\s*\d+)?\)/i);
                  if (dispMatch) {
                    const imgId = dispMatch[1];
                    const rId = wpsNameToRId[imgId];
                    if (rId) {
                      const imagePath = cellImagesRels[rId];
                      if (imagePath && mediaFiles[imagePath]) {
                        imageMap[`${sheetName}!${addr}`] = mediaFiles[imagePath];
                        console.log(`[extractEmbeddedImages] WPS fallback: ${sheetName}!${addr} → ${imgId}`);
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }

      // 8. Ultimate fallback: aggressive DISPIMG scanning
      //    If we still have no images but have media files and DISPIMG formulas,
      //    try to build connections from ALL relationship files in the ZIP
      if (Object.keys(imageMap).length === 0 && Object.keys(mediaFiles).length > 0) {
        console.log('[extractEmbeddedImages] All standard methods failed, trying aggressive DISPIMG scan...');
        
        // 8a. Build a comprehensive rId -> imagePath map from ALL .rels files
        const allRels: Record<string, string> = {}; // rId -> full path
        const allRelsEntries: string[] = [];
        zip.forEach((p) => { if (p.endsWith('.rels')) allRelsEntries.push(p); });
        
        for (const relsPath of allRelsEntries) {
          const relsFile = zip.file(relsPath);
          if (!relsFile) continue;
          const relsXml = await relsFile.async('text');
          const rIdRegex2 = /Id="([^"]+)"[^>]*Target="([^"]+)"/g;
          let m;
          while ((m = rIdRegex2.exec(relsXml)) !== null) {
            allRels[m[1]] = resolveRelationshipTarget(relsPath, m[2]);
          }
        }
        console.log('[extractEmbeddedImages] All rels map:', allRels);
        
        // 8b. Build name/ID -> rId map from ALL XML files that might contain cNvPr or pic elements
        const idToRId: Record<string, string> = {}; // name/ID -> rId
        const xmlEntries: string[] = [];
        zip.forEach((p) => { if (p.endsWith('.xml') && p.startsWith('xl/')) xmlEntries.push(p); });
        
        for (const xmlPath of xmlEntries) {
          const xmlFile = zip.file(xmlPath);
          if (!xmlFile) continue;
          const xmlContent = await xmlFile.async('text');
          
          // Match xdr:pic elements containing cNvPr name and r:embed
          const picRegex2 = /<xdr:pic[^>]*>([\s\S]*?)<\/xdr:pic>/g;
          let picMatch2;
          while ((picMatch2 = picRegex2.exec(xmlContent)) !== null) {
            const picContent = picMatch2[1];
            const nameM = picContent.match(/cNvPr[^>]*name="([^"]*)"/);
            const embedM = picContent.match(/r:embed="([^"]*)"/);
            if (nameM && embedM) {
              idToRId[nameM[1]] = embedM[1];
            }
          }
          
          // Also check for etc:cellImage wrapping
          const cellImgRegex2 = /<etc:cellImage[^>]*>([\s\S]*?)<\/etc:cellImage>/g;
          let ciMatch2;
          while ((ciMatch2 = cellImgRegex2.exec(xmlContent)) !== null) {
            const ciContent = ciMatch2[1];
            const nameM = ciContent.match(/cNvPr[^>]*name="([^"]*)"/);
            const embedM = ciContent.match(/r:embed="([^"]*)"/);
            if (nameM && embedM) {
              idToRId[nameM[1]] = embedM[1];
            }
          }
        }
        console.log('[extractEmbeddedImages] ID to rId map:', idToRId);
        
        // 8c. Build a direct ID -> image dataUrl map
        const idToImage: Record<string, string> = {}; // DISPIMG ID -> dataUrl
        for (const [id, rId] of Object.entries(idToRId)) {
          const imagePath = allRels[rId];
          if (imagePath && mediaFiles[imagePath]) {
            idToImage[id] = mediaFiles[imagePath];
            console.log('[extractEmbeddedImages] ID to Image:', id, '->', imagePath);
          } else if (imagePath) {
            // Try to find the file with case-insensitive or partial match
            const fileName = imagePath.split('/').pop() || '';
            for (const [mediaPath, dataUrl2] of Object.entries(mediaFiles)) {
              if (mediaPath.toLowerCase().endsWith(fileName.toLowerCase())) {
                idToImage[id] = dataUrl2;
                console.log('[extractEmbeddedImages] ID to Image (fuzzy):', id, '->', mediaPath);
                break;
              }
            }
          }
        }
        console.log('[extractEmbeddedImages] ID to Image map:', Object.keys(idToImage));
        
        // 8d. Scan ALL cells for DISPIMG formulas and connect them to images
        const wb = wbParam || workbookData;
        if (wb) {
          for (const sheetName of wb.SheetNames) {
            const ws = wb.Sheets[sheetName];
            if (!ws || !ws['!ref']) continue;
            const range = XLSX.utils.decode_range(ws['!ref']);
            for (let r = range.s.r; r <= range.e.r; r++) {
              for (let c = range.s.c; c <= range.e.c; c++) {
                const addr = XLSX.utils.encode_cell({ r, c });
                const cell = ws[addr];
                if (!cell) continue;
                // Check both formula (cell.f) and value (cell.v)
                const cellStr = String(cell.f || cell.v || '');
                const dispMatch = cellStr.match(/DISPIMG\s*\(\s*["']([^"']+)["']/i);
                if (dispMatch) {
                  const imgId = dispMatch[1];
                  const dataUrl3 = idToImage[imgId];
                  if (dataUrl3) {
                    const key = sheetName + '!' + addr;
                    imageMap[key] = dataUrl3;
                    console.log('[extractEmbeddedImages] Aggressive DISPIMG match:', key, '->', imgId);
                  }
                }
              }
            }
          }
        }
        
        // 8e. If XLSX library didn't find DISPIMG, try direct XML parsing
        if (Object.keys(imageMap).length === 0 && Object.keys(idToImage).length > 0) {
          console.log('[extractEmbeddedImages] XLSX DISPIMG scan found nothing, trying direct XML...');
          for (const [xmlName, sName] of Object.entries(sheetNameMap)) {
            const sheetPath = 'xl/worksheets/' + xmlName;
            const sheetFile = zip.file(sheetPath);
            if (!sheetFile) continue;
            const sheetXml = await sheetFile.async('text');
            
            // Parse all cells with formulas
            const cellRegex2 = /<c\s[^>]*r="([A-Z]+\d+)"[^>]*>([\s\S]*?)<\/c>/g;
            let cellMatch2;
            while ((cellMatch2 = cellRegex2.exec(sheetXml)) !== null) {
              const cellRef = cellMatch2[1];
              const cellContent = cellMatch2[2];
              const fMatch = cellContent.match(/<f[^>]*>([\s\S]*?)<\/f>/);
              if (fMatch) {
                const formula = fMatch[1];
                const dispMatch2 = formula.match(/DISPIMG\s*\(\s*["']([^"']+)["']/i);
                if (dispMatch2) {
                  const imgId = dispMatch2[1];
                  const dataUrl4 = idToImage[imgId];
                  if (dataUrl4) {
                    const key = sName + '!' + cellRef;
                    imageMap[key] = dataUrl4;
                    console.log('[extractEmbeddedImages] XML DISPIMG match:', key, '->', imgId);
                  }
                }
              }
            }
          }
        }
        
        // 8f. Last resort: positional image assignment
        if (Object.keys(imageMap).length === 0 && Object.keys(mediaFiles).length > 0) {
          console.log('[extractEmbeddedImages] Last resort: positional image assignment');
          const mediaList = Object.entries(mediaFiles);
          const wb2 = wbParam || workbookData;
          if (wb2) {
            for (const sheetName of wb2.SheetNames) {
              const ws = wb2.Sheets[sheetName];
              if (!ws || !ws['!ref']) continue;
              const range = XLSX.utils.decode_range(ws['!ref']);
              // Check which rows have DISPIMG formulas
              const dispImgRows: number[] = [];
              for (let r = range.s.r; r <= range.e.r; r++) {
                for (let c = range.s.c; c <= range.e.c; c++) {
                  const addr = XLSX.utils.encode_cell({ r, c });
                  const cell = ws[addr];
                  if (cell) {
                    const cellStr = String(cell.f || cell.v || '');
                    if (/DISPIMG/i.test(cellStr)) {
                      dispImgRows.push(r);
                      break;
                    }
                  }
                }
              }
              // Assign images to DISPIMG rows in order
              for (let idx = 0; idx < dispImgRows.length && idx < mediaList.length; idx++) {
                const r = dispImgRows[idx];
                const [mediaPath, dataUrl5] = mediaList[idx];
                // Find the first column with DISPIMG in this row
                for (let c = range.s.c; c <= range.e.c; c++) {
                  const addr = XLSX.utils.encode_cell({ r, c });
                  const cell = ws[addr];
                  if (cell) {
                    const cellStr = String(cell.f || cell.v || '');
                    if (/DISPIMG/i.test(cellStr)) {
                      imageMap[sheetName + '!' + addr] = dataUrl5;
                      console.log('[extractEmbeddedImages] Positional match:', sheetName + '!' + addr, '->', mediaPath);
                      break;
                    }
                  }
                }
              }
            }
          }
        }
      }

      setEmbeddedImages(imageMap);
      console.log('[extractEmbeddedImages] Total images mapped:', Object.keys(imageMap).length, 'Keys:', Object.keys(imageMap));
    } catch (err) {
      console.warn('提取嵌入图片失败（不影响导入）:', err);
    }
  };

  const handleBatchImport = async () => {
    if (!importData || !selectedBrandId) return;
    
    setLoading(true);
    const brandId = selectedBrandId;
    const now = new Date().toISOString();
    let successCount = 0;
    let failCount = 0;
    
    try {
      for (const row of importData.rows) {
        try {
          const cueData = {
            brandId,
            name: String(row.name || row[columnMapping.name] || '未命名').slice(0, 100),
            model: String(row.model || row[columnMapping.model] || '').slice(0, 100),
            style: String(row.style || row[columnMapping.style] || '').slice(0, 100),
            price: Number(row.price || row[columnMapping.price]) || 0,
            imageUrl: String(row.imageUrl || row[columnMapping.imageUrl] || ''),
            stock: Number(row.stock || row[columnMapping.stock]) || 0,
            createdAt: now,
            updatedAt: now
          };
          await addDoc(collection(db, 'cues'), cueData);
          successCount++;
        } catch (e) {
          console.error("Row import failed:", e);
          failCount++;
        }
      }
      
      alert(`导入完成！成功: ${successCount}, 失败: ${failCount}`);
      setIsImportModalOpen(false);
      setImportData(null);
      setWorkbookData(null);
      setRawSheetData([]);
      setSheetNames([]);
      setSelectedSheets(new Set());
      setPreviewSheet('');
    } catch (err) {
      console.error("Batch import context error:", err);
      alert('导入发生严重错误，请检查网络或数据');
    } finally {
      setLoading(false);
    }
  };

  // Fetch Brands
  useEffect(() => {
    const q = query(collection(db, 'brands'), orderBy('order', 'asc'));
    return onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Brand));
      setBrands(data);
      if (data.length > 0 && !selectedBrandId) {
        setSelectedBrandId(data[0].id);
      }
      setLoading(false);
    });
  }, []);

  // Fetch Cues
  useEffect(() => {
    const q = query(collection(db, 'cues'));
    return onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Cue));
      setCues(data);
    });
  }, []);

  // Fetch Sale Orders
  useEffect(() => {
    const q = query(collection(db, 'orders'));
    return onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
      setSaleOrders(data);
    });
  }, []);

  // 表格编辑模式激活时，初始化所有行的编辑数据
  useEffect(() => {
    if (isTableEditMode) {
      setRowEdits(prev => {
        const next = { ...prev };
        filteredCues.forEach(cue => {
          if (!next[cue.id]) {
            next[cue.id] = { ...cue };
          }
        });
        return next;
      });
    }
  }, [isTableEditMode]);

  const filteredCues = useMemo(() => {
    const queryLower = searchQuery.toLowerCase().trim();
    return cues.filter(c => {
      const matchesQuery = !queryLower || [c.name, c.model, c.style].some(field => String(field || '').toLowerCase().includes(queryLower));
      const matchesCategory = !searchQuery && selectedBrandId ? c.brandId === selectedBrandId : true;
      return matchesQuery && matchesCategory;
    });
  }, [cues, searchQuery, selectedBrandId]);

  // 进入表格编辑模式时，初始化所有可见行的rowEdits
  useEffect(() => {
    if (isTableEditMode) {
      setRowEdits(prev => {
        const next = { ...prev };
        filteredCues.forEach(cue => {
          if (!next[cue.id]) {
            next[cue.id] = { ...cue };
          }
        });
        return next;
      });
    }
  }, [isTableEditMode, filteredCues]);

  const inventoryGroups = useMemo(() => {
    type Group = { key: string; model: string; style: string; items: Cue[] };
    const groups = new Map<string, Group>();
    cues.forEach(cue => {
      const model = cue.model || '未设置型号';
      const style = cue.style || '未设置款式';
      const key = `${model}｜${style}`;
      const existing = groups.get(key);
      if (existing) {
        existing.items.push(cue);
      } else {
        groups.set(key, { key, model, style, items: [cue] });
      }
    });
    return Array.from(groups.values()).sort((a, b) => {
      if (a.model !== b.model) return a.model.localeCompare(b.model, 'zh-CN');
      return a.style.localeCompare(b.style, 'zh-CN');
    });
  }, [cues]);

  const selectedInventoryGroup = useMemo(() => {
    return inventoryGroups.find(group => group.key === selectedInventoryGroupKey) || null;
  }, [inventoryGroups, selectedInventoryGroupKey]);

  const liveBoardRows = selectedInventoryGroup ? selectedInventoryGroup.items : filteredCues;
  const showSelectionSidebar = !selectedInventoryGroup && showSelectionSidebarOverride && selectedCueIds.size > 0;
  const cueMap = useMemo(() => new Map(cues.map((cue) => [cue.id, cue])), [cues]);
  const editingImageCue = editingImageCueId ? cueMap.get(editingImageCueId) || null : null;

  const syncSelectionState = (next: Set<string>, options?: { appendedIds?: string[] }) => {
    setSelectedCueIds(next);
    setOrderItems((prev) => {
      const nextOrder = { ...prev };
      Object.keys(nextOrder).forEach((id) => {
        if (!next.has(id)) delete nextOrder[id];
      });
      next.forEach((id) => {
        if (!nextOrder[id]) nextOrder[id] = 1;
      });
      return nextOrder;
    });
    setOrderNotes((prev) => {
      const nextNotes = { ...prev };
      Object.keys(nextNotes).forEach((id) => {
        if (!next.has(id)) delete nextNotes[id];
      });
      return nextNotes;
    });
    if (noteDraftId && !next.has(noteDraftId)) {
      setNoteDraftId(null);
      setNoteDraftValue('');
    }
    if (options?.appendedIds?.length) {
      setSelectionAddHistory((prev) => [...prev, ...options.appendedIds]);
    }
    setShowSelectionSidebarOverride(next.size > 0);
  };

  const handleCreateBrand = async () => {
    const name = newBrandName.trim();
    if (!name) return;
    try {
      await addDoc(collection(db, 'brands'), { name, order: brands.length });
      setNewBrandName('');
      setIsCreatingBrand(false);
    } catch (err: any) {
      console.error(err);
      alert('新增品类失败: ' + (err?.message || err));
    }
  };

  const handleEditRow = (cue: Cue) => {
    setEditingRowId(cue.id);
    setRowEdits(prev => ({ ...prev, [cue.id]: { ...cue } }));
  };

  const handleRowClick = (id: string, e: React.MouseEvent<HTMLTableRowElement>) => {
    const target = e.target as HTMLElement;
    if (editingRowId === id || isTableEditMode) return;
    if (target.closest('input,button,select,textarea,label')) return;
    handleToggleCue(id);
  };

  const handleRowFieldChange = (id: string, key: keyof Cue, value: any) => {
    setRowEdits(prev => ({ ...prev, [id]: { ...prev[id], [key]: value } }));
  }; 

  // 当编辑某行时，初始化该行的rowEdits
  const startEditingRow = (id: string) => {
    const cue = cues.find(c => c.id === id);
    if (cue && !rowEdits[id]) {
      setRowEdits(prev => ({ ...prev, [id]: { ...cue } }));
    }
    setEditingRowId(id);
  };

  const handleRowEditCancel = () => {
    if (editingRowId) {
      setRowEdits(prev => {
        const next = { ...prev };
        delete next[editingRowId];
        return next;
      });
    }
    setEditingRowId(null);
  };

  const handleSaveRowEdits = async (id: string) => {
    const changes = rowEdits[id];
    if (!changes) {
      // 如果没有修改过任何字段，直接退出编辑状态
      setEditingRowId(null);
      return;
    }

    try {
      await updateDoc(doc(collection(db, 'cues'), id), { ...changes, updatedAt: new Date().toISOString() });
      setEditingRowId(null);
      setRowEdits(prev => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    } catch (err) {
      console.error(err);
      alert('保存失败，请稍后重试');
    }
  };

  const handleRowImageUpload = async (id: string, file: File) => {
    // 检查文件大小
    if (file.size > 10 * 1024 * 1024) {
      alert('图片太大啦！上传图片请控制在 10MB 以内。');
      return;
    }

    // 检查是否是桌面版（Electron）
    if (window.electronAPI?.file?.upload) {
      try {
        // 将文件转换为 base64
        const base64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.onerror = () => reject(new Error('读取文件失败'));
          reader.readAsDataURL(file);
        });
        
        const result = await window.electronAPI.file.upload(base64);
        if (result.success && result.url) {
          handleRowFieldChange(id, 'imageUrl', result.url);
        } else {
          alert(result.error || '上传图片失败');
        }
      } catch (err) {
        console.error(err);
        alert('上传图片时出错，请稍后重试');
      }
      return;
    }

    // Web 版本
    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new Error('上传失败');
      const data = await response.json();
      handleRowFieldChange(id, 'imageUrl', data.url);
    } catch (err) {
      console.error(err);
      alert('上传图片到服务器时出错，请稍后重试');
    }
  };

  const handleCancelTableEdit = () => {
    setIsTableEditMode(false);
    setEditingRowId(null);
    setRowEdits({});
  };

  const handleSelectAll = () => {
    const next = new Set(filteredCues.map(c => c.id));
    const appendedIds = filteredCues
      .map((cue) => cue.id)
      .filter((id) => !selectedCueIds.has(id));
    syncSelectionState(next, { appendedIds });
  };

  const handleInvertSelection = () => {
    const next = new Set<string>();
    const appendedIds: string[] = [];
    filteredCues.forEach(cue => {
      if (!selectedCueIds.has(cue.id)) {
        next.add(cue.id);
        appendedIds.push(cue.id);
      }
    });
    syncSelectionState(next, { appendedIds });
  };

  const handleBulkDelete = async () => {
    if (selectedCueIds.size === 0) return;
    if (!confirm(`确定删除 ${selectedCueIds.size} 个选中货品吗？`)) return;
    setLoading(true);
    try {
      const ids = Array.from(selectedCueIds) as string[];
      const batchSize = 200;
      for (let i = 0; i < ids.length; i += batchSize) {
        const batch = writeBatch(db);
        ids.slice(i, i + batchSize).forEach((id: string) => {
          batch.delete(doc(db as any, 'cues', id));
        });
        await batch.commit();
      }
      setSelectedCueIds(new Set());
      setOrderItems({});
      setOrderNotes({});
      setShowSelectionSidebarOverride(false);
      setSelectionAddHistory([]);
      setNoteDraftId(null);
      setNoteDraftValue('');
    } catch (err) {
      console.error(err);
      alert('批量删除失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleCue = (id: string) => {
    const next = new Set(selectedCueIds);
    if (next.has(id)) {
      next.delete(id);
      syncSelectionState(next);
    } else {
      next.add(id);
      syncSelectionState(next, { appendedIds: [id] });
    }
  };

  const handleUndoLastAddedCue = () => {
    const lastAddedId = [...selectionAddHistory].reverse().find((id) => selectedCueIds.has(id));
    if (!lastAddedId) return;

    const next = new Set(selectedCueIds);
    next.delete(lastAddedId);
    syncSelectionState(next);
    setSelectionAddHistory((prev) => {
      const nextHistory = [...prev];
      const index = nextHistory.lastIndexOf(lastAddedId);
      if (index >= 0) nextHistory.splice(index, 1);
      return nextHistory;
    });
  };

  const handleStartNoteEdit = (cueId: string) => {
    setNoteDraftId(cueId);
    setNoteDraftValue(orderNotes[cueId] || '');
  };

  const handleConfirmNote = (cueId: string) => {
    const value = noteDraftValue.trim();
    setOrderNotes((prev) => {
      if (!value) {
        const next = { ...prev };
        delete next[cueId];
        return next;
      }
      return { ...prev, [cueId]: value };
    });
    setNoteDraftId(null);
    setNoteDraftValue('');
  };

  const handleTogglePrintCue = (id: string) => {
    setPrintCueIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleBrandRename = async (brandId: string) => {
    const brand = brands.find(b => b.id === brandId);
    if (!brand) return;
    const name = brandRenameText.trim();
    if (!name) {
      alert('请输入新的品类名称');
      return;
    }
    try {
      await updateDoc(doc(collection(db, 'brands'), brandId), { name, updatedAt: new Date().toISOString() });
      setEditingBrandId(null);
      setBrandRenameText('');
    } catch (err) {
      console.error(err);
      alert('修改品类名称失败，请稍后重试');
    }
  };

  const handleDeleteBrand = async (brandId: string) => {
    const brand = brands.find((b) => b.id === brandId);
    if (!brand) return;

    const brandCount = cues.filter((c) => c.brandId === brandId).length;
    if (brandCount > 0) {
      alert(`请先清空“${brand.name}”品类下的 ${brandCount} 件货品，再执行删除。`);
      return;
    }

    if (!confirm(`确定删除品类「${brand.name}」吗？`)) return;

    try {
      await deleteDoc(doc(collection(db, 'brands'), brandId));
      if (selectedBrandId === brandId) {
        setSelectedBrandId(null);
      }
    } catch (err) {
      console.error(err);
      alert('删除品类失败，请稍后重试');
    }
  };

  const handlePrintDiscountChange = (discount: number) => {
    setPrintDiscountRate(Math.max(0, Math.min(discount, 100)));
  };

  const handleUpdateCueStock = async (id: string, stock: number) => {
    if (stock < 0) return;
    setStockEdits(prev => ({ ...prev, [id]: stock }));
    try {
      await updateDoc(doc(collection(db, 'cues'), id), { stock, updatedAt: new Date().toISOString() });
    } catch (err) {
      console.error('库存更新失败：', err);
      alert('库存保存失败，请稍后重试');
    }
  };

  const [isPrintPreview, setIsPrintPreview] = useState(false);
  const [printPageSize, setPrintPageSize] = useState<'A4' | 'A3' | 'Letter'>('A4');
  const [printCurrentPage, setPrintCurrentPage] = useState(1);
  const [printShowImages, setPrintShowImages] = useState(true);
  const [printImageWidth, setPrintImageWidth] = useState(60);
  const [printSelectedItemId, setPrintSelectedItemId] = useState<string | null>(null);
<<<<<<< HEAD
  const [printPreviewVariant, setPrintPreviewVariant] = useState<OrderPrintMode>('sale');
  const [printPreviewOrder, setPrintPreviewOrder] = useState<Order | null>(null);

  const getPrintItemsPerPage = (pageSize: 'A4' | 'A3' | 'Letter', withImages: boolean) => {
    if (withImages) {
      if (pageSize === 'A3') return 16;
      if (pageSize === 'Letter') return 10;
      return 9;
    }
    if (pageSize === 'A3') return 28;
    if (pageSize === 'Letter') return 18;
    return 16;
  };

  const getPrintBottomTolerance = (withImages: boolean) => (withImages ? 98 : 70);

  const calculateOrderFinalTotal = (order: Order) => {
    const itemTotal = order.items.reduce((sum, item) => {
      const unitPrice = Number(item.price) || 0;
      const quantity = Number(item.quantity) || 0;
      const discount = Math.max(0, Math.min(Number(item.discount) || 0, 100));
      return sum + unitPrice * quantity * (1 - discount / 100);
    }, 0);

    const totalDiscount = Math.max(0, Math.min(Number(order.totalDiscount) || 0, 100));
    return itemTotal * (1 - totalDiscount / 100);
  };

  const totalAmount = useMemo(() => {
    return Object.entries(orderItems).reduce<number>((sum, [id, qty]) => {
      const cue = cues.find(c => c.id === id);
      return sum + (Number(cue?.price) || 0) * (Number(qty) || 0);
    }, 0);
  }, [orderItems, cues]);

  const printTotalAmount = useMemo(() => {
    return Array.from(printCueIds).reduce<number>((sum, id) => {
      const cue = cues.find(c => c.id === id);
      const qty = Number(orderItems[id]) || 1;
      const price = Number(cue?.price) || 0;
      const itemDiscount = printItemDiscounts[id] || 0;
      return sum + price * (1 - (printDiscountRate + itemDiscount) / 100) * qty;
    }, 0) * (1 - printTotalDiscount / 100);
  }, [printCueIds, orderItems, cues, printDiscountRate, printItemDiscounts, printTotalDiscount]);

  const totalQuantity = useMemo(() => {
    return Object.values(orderItems).reduce((sum: number, qty: number) => sum + (Number(qty) || 0), 0);
  }, [orderItems]);

  const printPreviewItems = useMemo<PrintPreviewItem[]>(() => {
    if (printPreviewOrder) {
      return printPreviewOrder.items.map((item, index) => ({
        id: `${item.cueId || 'order-item'}-${index}`,
        name: item.name || '未命名',
        model: item.model || '',
        brand: item.brandName || '未分类',
        quantity: Number(item.quantity) || 0,
        price: Number(item.price) || 0,
        discount: Math.max(0, Math.min(Number(item.discount) || 0, 100)),
        note: item.note || '',
        imageUrl: item.imageUrl || '',
      }));
    }

    return Array.from(printCueIds).map((id) => {
      const cue = cues.find((item) => item.id === id);
      if (!cue) return null;
      const itemDiscount = printItemDiscounts[id] || 0;
      return {
        id,
        name: cue.name || cue.model || '未命名',
        model: cue.model || '',
        brand: cue.brandId ? brands.find((brand) => brand.id === cue.brandId)?.name || '未分类' : '未分类',
        quantity: Number(orderItems[id]) || 1,
        price: Number(cue.price) || 0,
        discount: Math.max(0, Math.min(printDiscountRate + itemDiscount, 100)),
        note: orderNotes[id] || '',
        imageUrl: cue.imageUrl || '',
      } satisfies PrintPreviewItem;
    }).filter(Boolean) as PrintPreviewItem[];
  }, [brands, cues, orderItems, orderNotes, printCueIds, printDiscountRate, printItemDiscounts, printPreviewOrder]);

  const printPreviewTitle = `${printBuyerName || '客户'}${printPreviewVariant === 'outbound' ? '出库单' : '订货单'}`;
  const printPreviewDate = printPreviewOrder ? printPreviewOrder.createdAt : new Date().toISOString();
  const printPreviewTotalDiscount = printPreviewOrder ? Math.max(0, Math.min(Number(printPreviewOrder.totalDiscount) || 0, 100)) : printTotalDiscount;
  const printPreviewTotalQuantity = printPreviewOrder
    ? (Number(printPreviewOrder.totalQuantity) || printPreviewItems.reduce((sum, item) => sum + item.quantity, 0))
    : totalQuantity;
  const printPreviewFinalTotal = printPreviewOrder ? calculateOrderFinalTotal(printPreviewOrder) : printTotalAmount;
=======
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d

  const handlePrintSelected = () => {
    if (printCueIds.size === 0) {
      alert('请先勾选要打印的货品');
      return;
    }
<<<<<<< HEAD
    setPrintPreviewOrder(null);
    setPrintPreviewVariant('sale');
    setPrintCurrentPage(1);
    setPrintSelectedItemId(null);
=======
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
    setIsPrintPreview(true);
  };

  const uploadImageDataUrl = async (dataUrl: string) => {
    if (window.electronAPI?.file?.upload) {
      const result = await window.electronAPI.file.upload(dataUrl);
      if (!result.success || !result.url) {
        throw new Error(result.error || '上传图片失败');
      }
      return result.url;
    }

    return dataUrl;
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert('图片太大了，请控制在 10MB 以内。');
      return;
    }

    if (window.electronAPI?.file?.upload) {
      try {
        const base64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (event) => resolve(event.target?.result as string);
          reader.onerror = () => reject(new Error('读取文件失败'));
          reader.readAsDataURL(file);
        });

        const imageUrl = await uploadImageDataUrl(base64);
        setEditingCue((prev) => ({ ...(prev || {}), imageUrl }));
        return;
      } catch (err) {
        console.error('上传图片失败:', err);
        alert('上传图片失败，请稍后重试');
        return;
      }
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setEditingCue((prev) => ({ ...(prev || {}), imageUrl: String(event.target?.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveEditedImage = async (dataUrl: string) => {
    if (!editingImageCue) return;

    setIsSavingEditedImage(true);
    try {
      const imageUrl = await uploadImageDataUrl(dataUrl);
      await updateDoc(doc(collection(db, 'cues'), editingImageCue.id), {
        imageUrl,
        updatedAt: new Date().toISOString(),
      });

      setRowEdits((prev) => (
        prev[editingImageCue.id]
          ? { ...prev, [editingImageCue.id]: { ...prev[editingImageCue.id], imageUrl } }
          : prev
      ));
      setEditingImageCueId(null);
    } catch (err) {
      console.error('保存编辑图片失败:', err);
      alert('保存图片失败，请稍后重试');
    } finally {
      setIsSavingEditedImage(false);
    }
  };

  const handleStampUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => resolve(String(event.target?.result || ''));
        reader.onerror = () => reject(new Error('读取公章失败'));
        reader.readAsDataURL(file);
      });

      const imageUrl = await uploadImageDataUrl(dataUrl);
      setPrintStampImage(imageUrl);
      setPrintShowStamp(true);
    } catch (err) {
      console.error('上传公章失败:', err);
      alert('上传公章失败，请稍后重试');
    }
  };

  const handleSaveCue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCue || !selectedBrandId) {
      alert('请先选择品类后再保存货品。');
      return;
    }

    const payload = {
      ...editingCue,
      brandId: selectedBrandId,
      updatedAt: new Date().toISOString(),
    };

    try {
      if (editingCue.id) {
        await updateDoc(doc(collection(db, 'cues'), editingCue.id), payload);
      } else {
        await addDoc(collection(db, 'cues'), {
          ...payload,
          createdAt: new Date().toISOString(),
        });
      }

      setIsCueModalOpen(false);
      setEditingCue(null);
    } catch (err) {
      console.error('保存货品失败:', err);
      alert('保存失败，请稍后重试');
    }
  };

  const handleConfirmSaleFromPanel = async () => {
    if (selectedCueIds.size === 0) {
      alert('请先选择要出库的货品');
      return;
    }
    const buyer = printBuyerName.trim() || prompt('请输入购买方名称：') || '未填写';
    if (!confirm(`确认出库给「${buyer}」？将减少对应库存数量。`)) return;

    setLoading(true);
    try {
      // 减少库存
      for (const [cueId, qty] of Object.entries(orderItems)) {
        const cue = cues.find(c => c.id === cueId);
        if (cue) {
          const newStock = Math.max(0, (cue.stock || 0) - (Number(qty) || 1));
          await updateDoc(doc(collection(db, 'cues'), cueId), { stock: newStock, updatedAt: new Date().toISOString() });
        }
      }

      // 创建售卖单（含折扣信息）
      const orderData = {
        buyer,
        items: Object.entries(orderItems).map(([id, qty]) => {
          const cue = cues.find(c => c.id === id);
          const itemDiscount = printItemDiscounts[id] || 0;
          return {
            cueId: id,
            name: cue?.name || '未命名',
            model: cue?.model || '',
            quantity: qty,
            price: cue?.price || 0,
            discount: printDiscountRate + itemDiscount,
            brandId: cue?.brandId,
            brandName: cue?.brandId ? brands.find(b => b.id === cue.brandId)?.name : undefined,
            imageUrl: cue?.imageUrl,
            note: orderNotes[id] || undefined,
          };
        }),
<<<<<<< HEAD
        totalAmount: printTotalAmount,
=======
        totalAmount,
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
        totalQuantity,
        totalDiscount: printTotalDiscount,
        createdAt: new Date().toISOString(),
        status: 'completed'
      };

      await addDoc(collection(db, 'orders'), orderData);
      
      // 清空选择
      setSelectedCueIds(new Set());
      setOrderItems({});
      setOrderNotes({});
      setShowSelectionSidebarOverride(false);
      setSelectionAddHistory([]);
      setPrintItemDiscounts({});
      setPrintTotalDiscount(0);
      setPrintBuyerName('');
      setNoteDraftId(null);
      setNoteDraftValue('');
      setIsOrderOpen(false);
      alert('出库成功！库存已减少，售卖单已生成。');
    } catch (err) {
      console.error('出库失败:', err);
      alert('出库失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSaleOrder = async (orderId: string) => {
    if (!confirm('确定删除此售卖单吗？删除后库存不会恢复。')) return;

    try {
      await deleteDoc(doc(collection(db, 'orders'), orderId));
    } catch (err) {
      console.error('删除售卖单失败:', err);
      alert('删除失败，请重试');
    }
  };

  const handleReverseSaleOrder = async (order: Order) => {
    if (!confirm(`确定撤销售卖单（购买方：${order.buyer}）？库存将自动恢复。`)) return;

    setLoading(true);
    try {
      for (const item of order.items) {
        const cue = cues.find((c) => c.id === item.cueId);
        if (!cue) continue;

        const newStock = (cue.stock || 0) + (item.quantity || 1);
        await updateDoc(doc(collection(db, 'cues'), item.cueId), {
          stock: newStock,
          updatedAt: new Date().toISOString(),
        });
      }

      await deleteDoc(doc(collection(db, 'orders'), order.id));
      alert('撤销售卖成功，库存已恢复。');
    } catch (err) {
      console.error('撤销售卖失败:', err);
      alert('撤销失败，请重试');
    } finally {
      setLoading(false);
    }
  };

<<<<<<< HEAD
  const handlePrintSaleOrder = (order: Order, mode: OrderPrintMode) => {
    setPrintPreviewOrder(order);
    setPrintPreviewVariant(mode);
    setPrintBuyerName(order.buyer || '');
    setPrintCurrentPage(1);
    setPrintSelectedItemId(null);
    setIsPrintPreview(true);
  };

  const handleOpenOrderPrintChooser = (order: Order) => {
    setPendingPrintOrder(order);
  };

  const handleConfirmOrderPrint = (mode: OrderPrintMode) => {
    if (!pendingPrintOrder) return;
    handlePrintSaleOrder(pendingPrintOrder, mode);
    setPendingPrintOrder(null);
  };

  const handleClosePrintPreview = () => {
    setIsPrintPreview(false);
    setPrintPreviewOrder(null);
    setPrintPreviewVariant('sale');
    setPrintSelectedItemId(null);
=======
  const handlePrintSaleOrder = (order: Order) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('无法打开打印窗口');
      return;
    }

    const rowsHtml = order.items.map((item) => `
      <tr>
        <td>${item.name || ''}</td>
        <td>${item.model || ''}</td>
        <td>${item.quantity || 0}</td>
        <td>￥${Number(item.price || 0).toFixed(2)}</td>
        <td>${item.note || ''}</td>
      </tr>
    `).join('');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>售卖单</title>
          <style>
            body { font-family: "Microsoft YaHei", sans-serif; padding: 32px; color: #222; }
            h1 { margin: 0 0 12px; font-size: 24px; }
            .meta { margin-bottom: 20px; color: #666; font-size: 14px; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #d4d4d4; padding: 10px; text-align: left; font-size: 13px; }
            th { background: #f5f5f5; }
          </style>
        </head>
        <body>
          <h1>售卖单</h1>
          <div class="meta">购买方：${order.buyer || '未填写'} ｜ 时间：${new Date(order.createdAt).toLocaleString('zh-CN')}</div>
          <table>
            <thead>
              <tr>
                <th>货品名称</th>
                <th>型号/款式</th>
                <th>数量</th>
                <th>单价</th>
                <th>备注</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
          <div class="meta" style="margin-top: 20px;">总数量：${order.totalQuantity} ｜ 总金额：￥${Number(order.totalAmount || 0).toFixed(2)}</div>
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
  };

  const handleUpdateQuantity = (id: string, qty: number) => {
    if (qty < 1) return;
    setOrderItems(prev => ({ ...prev, [id]: qty }));
  };

<<<<<<< HEAD
=======
  const totalAmount = useMemo(() => {
    return Object.entries(orderItems).reduce<number>((sum, [id, qty]) => {
      const cue = cues.find(c => c.id === id);
      return sum + (Number(cue?.price) || 0) * (Number(qty) || 0);
    }, 0);
  }, [orderItems, cues]);

  const printTotalAmount = useMemo(() => {
    return Array.from(printCueIds).reduce<number>((sum, id) => {
      const cue = cues.find(c => c.id === id);
      const qty = Number(orderItems[id]) || 1;
      const price = Number(cue?.price) || 0;
      const itemDiscount = printItemDiscounts[id] || 0;
      return sum + price * (1 - (printDiscountRate + itemDiscount) / 100) * qty;
    }, 0) * (1 - printTotalDiscount / 100);
  }, [printCueIds, orderItems, cues, printDiscountRate, printItemDiscounts, printTotalDiscount]);

  const totalQuantity = useMemo(() => {
    return Object.values(orderItems).reduce((sum: number, qty: number) => sum + (Number(qty) || 0), 0);
  }, [orderItems]);

>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-bg-app">
        <Loader2 className="animate-spin text-primary w-8 h-8" />
      </div>
    );
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!user) return <AppLogin onLocalAdmin={() => setUser({ uid: 'local-admin', email: 'admin@local', isLocalAdmin: true })} />;

  return (
    <div className="h-screen flex overflow-hidden bg-bg-app">
      {/* Sidebar - High Density Aside */}
      <aside className="w-[220px] bg-sidebar-bg border-r border-border-main flex flex-col shrink-0">
        <div className="p-6 font-bold text-lg text-primary border-b border-border-main">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            TIAN MST
          </div>
          {importProgress > 0 && importProgress < 100 && (
            <div className="mt-2 flex items-center gap-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
              <span className="text-[11px] text-primary font-normal">{importProgressText || '加载中...'}</span>
            </div>
          )}
        </div>
        
        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted w-3.5 h-3.5" />
            <input 
              type="text" 
              placeholder="搜索分类..." 
              className="w-full pl-9 pr-3 py-2 border border-border-main rounded-lg text-[12px] focus:outline-none focus:ring-1 focus:ring-primary outline-none"
              value={brandSearchQuery}
              onChange={(e) => setBrandSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <nav className="flex-1 px-3 overflow-y-auto overflow-hidden">
          <div 
            className={cn("category-item", !selectedBrandId && "active")}
            onClick={() => setSelectedBrandId(null)}
          >
            <span>全部品类</span>
            <span className="bg-[#e2e8f0] px-1.5 py-0.5 rounded-full text-[10px] text-text-muted">{cues.length}</span>
          </div>
          {brands.filter(b => !brandSearchQuery.trim() || b.name.toLowerCase().includes(brandSearchQuery.toLowerCase().trim())).map(brand => {
            const brandCount = cues.filter(c => c.brandId === brand.id).length;
            if (editingBrandId === brand.id) {
              return (
                <div key={brand.id} className="category-item active">
                  <input
                    className="flex-1 px-2 py-1 border border-border-main rounded-lg bg-white text-[12px]"
                    value={brandRenameText}
                    onChange={(e) => setBrandRenameText(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                  />
                  <div className="flex items-center gap-2">
                    <Button
                      className="px-2 py-1 text-[11px]"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleBrandRename(brand.id);
                      }}
                    >
                      保存
                    </Button>
                    <Button
                      variant="ghost"
                      className="px-2 py-1 text-[11px]"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingBrandId(null);
                        setBrandRenameText('');
                      }}
                    >
                      取消
                    </Button>
                  </div>
                </div>
              );
            }
            return (
              <div 
                key={brand.id}
                className={cn("category-item", selectedBrandId === brand.id && "active")}
                onClick={() => setSelectedBrandId(brand.id)}
              >
                <span className="truncate">{brand.name}</span>
                <div className="flex items-center gap-2">
                  <span className="bg-[#e2e8f0] px-1.5 py-0.5 rounded-full text-[10px] text-text-muted">{brandCount}</span>
                  {isAdminMode && (
                    <>
                      <button
                        className="text-text-muted hover:text-primary"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingBrandId(brand.id);
                          setBrandRenameText(brand.name);
                        }}
                        aria-label={`重命名品类 ${brand.name}`}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        className="text-text-muted hover:text-danger"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteBrand(brand.id);
                        }}
                        aria-label={`删除品类 ${brand.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
          <div className="mt-3 px-1">
            {isCreatingBrand ? (
              <div className="space-y-2">
                <Input
                  placeholder="新建品类名称"
                  value={newBrandName}
                  onChange={(e) => setNewBrandName(e.target.value)}
                />
                <div className="flex gap-2">
                  <Button className="flex-1" onClick={handleCreateBrand}>保存</Button>
                  <Button variant="ghost" className="flex-1" onClick={() => { setIsCreatingBrand(false); setNewBrandName(''); }}>取消</Button>
                </div>
              </div>
            ) : (
              <Button variant="secondary" className="w-full justify-center text-[12px]" onClick={() => setIsCreatingBrand(true)}>
                + 新建品类
              </Button>
            )}
          </div>
        </nav>

        <div className="p-4 border-t border-border-main">
          <Button variant="ghost" onClick={() => {
            if (user?.isLocalAdmin) {
              setUser(null);
            } else {
              signOut();
            }
          }} className="w-full justify-start text-[12px] mt-2">
            登出
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col bg-[#fdfdfd] min-w-0">
<<<<<<< HEAD
        <header className="h-[58px] px-6 border-b border-border-main flex items-center justify-between bg-white shrink-0">
          <div className="title-area flex flex-col justify-center gap-0.5">
=======
        <header className="h-[64px] px-6 border-b border-border-main flex items-center justify-between bg-white shrink-0">
          <div className="title-area flex flex-col justify-center gap-2">
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-bold text-text-main leading-tight">
                {activeMainTab === 'orders' ? '售卖单' : (selectedInventoryGroupKey ? `${selectedInventoryGroup?.model || ''} / ${selectedInventoryGroup?.style || ''}` : (inventoryView ? '库存总览' : '商品实时看板'))}
              </h2>
              <div className="flex items-center border border-border-main rounded-lg overflow-hidden">
                <button 
                  className={cn("px-3 py-1 text-[12px] font-medium transition-colors", activeMainTab === 'inventory' ? 'bg-primary text-white' : 'bg-white text-text-muted hover:bg-gray-50')}
                  onClick={() => setActiveMainTab('inventory')}
                >库存总览</button>
                <button 
                  className={cn("px-3 py-1 text-[12px] font-medium transition-colors", activeMainTab === 'orders' ? 'bg-primary text-white' : 'bg-white text-text-muted hover:bg-gray-50')}
                  onClick={() => setActiveMainTab('orders')}
                >售卖单</button>
              </div>
            </div>
<<<<<<< HEAD
            <p className="text-[11px] leading-none text-text-muted">
=======
            <p className="text-[12px] text-text-muted">
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
              {activeMainTab === 'orders' 
                ? `共 ${saleOrders.length} 张售卖单` 
                : (inventoryView ? '按型号 / 款式分类，点击进入查看具体名称与库存，库存编辑会自动同步。' : `当前品类: ${selectedBrandId ? brands.find(b => b.id === selectedBrandId)?.name : '全部品类'} | 总计 ${filteredCues.length} 个货品`)}
            </p>
          </div>
          <div className="flex items-center gap-3 justify-end min-w-0">
            {activeMainTab === 'inventory' && !inventoryView && (
              <Button variant="ghost" onClick={() => setIsAdminMode(!isAdminMode)} className="bg-white border border-border-main hover:bg-gray-50 flex items-center gap-2 px-3 py-2 text-[12px]">
                <Settings className={cn("w-4 h-4", isAdminMode && "text-primary animate-pulse")} />
                {isAdminMode ? '退出管理模式' : '后台管理'}
              </Button>
            )}
            {activeMainTab === 'inventory' && (
              <Button variant="secondary" onClick={() => {
                if (selectedInventoryGroupKey) {
                  setSelectedInventoryGroupKey(null);
                } else {
                  setInventoryView(!inventoryView);
                  setSelectedInventoryGroupKey(null);
                }
              }} className="bg-white border border-border-main hover:bg-gray-50 flex items-center gap-2">
                <Package className="w-4 h-4" /> {selectedInventoryGroupKey ? '返回' : (inventoryView ? '返回看板' : '库存总览')}
              </Button>
            )}

          </div>
        </header>

        {/* 售卖单 Tab */}
        {activeMainTab === 'orders' && (
          <section className="flex-1 overflow-auto p-6">
            {saleOrders.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-text-muted gap-4">
                <ShoppingCart className="w-16 h-16 opacity-20" />
                <p>暂无售卖单</p>
                <p className="text-[12px]">在库存看板中选择货品并确认售卖后，售卖单将显示在此处</p>
              </div>
            ) : (
              <div className="space-y-3">
                {saleOrders.map(order => {
                  const isExpanded = expandedOrderId === order.id;
                  // 按品类分组
                  const itemsByBrand = new Map<string, OrderItem[]>();
                  order.items.forEach(item => {
                    const brand = item.brandName || '未分类';
                    const existing = itemsByBrand.get(brand) || [];
                    existing.push(item);
                    itemsByBrand.set(brand, existing);
                  });
                  
                  return (
                    <div key={order.id} className="bg-white rounded-xl border border-border-main shadow-sm overflow-hidden">
                      <div 
                        className="px-5 py-4 flex items-center justify-between cursor-pointer hover:bg-gray-50 transition-colors"
                        onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                      >
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            {isExpanded ? <ChevronDown className="w-4 h-4 text-text-muted" /> : <ChevronRight className="w-4 h-4 text-text-muted" />}
                            <span className="font-semibold text-text-main text-[14px]">购买方：{order.buyer}</span>
                          </div>
                          <span className="text-[12px] text-text-muted">{new Date(order.createdAt).toLocaleString('zh-CN')}</span>
                          <span className="text-[12px] text-primary font-medium">{order.totalQuantity} 件</span>
                          <span className="text-[12px] text-text-muted">￥{order.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
<<<<<<< HEAD
                          <Button variant="secondary" className="text-[12px] px-3 py-1" onClick={() => handleOpenOrderPrintChooser(order)}>
=======
                          <Button variant="secondary" className="text-[12px] px-3 py-1" onClick={() => handlePrintSaleOrder(order)}>
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
                            <Printer className="w-3.5 h-3.5" /> 打印
                          </Button>
                          <Button variant="secondary" className="text-[12px] px-3 py-1 text-orange-600 border-orange-300 hover:bg-orange-50" onClick={() => handleReverseSaleOrder(order)}>
                            <RotateCcw className="w-3.5 h-3.5" /> 撤销
                          </Button>
                          <Button variant="danger" className="text-[12px] px-3 py-1" onClick={() => handleDeleteSaleOrder(order.id)}>
                            <Trash2 className="w-3.5 h-3.5" /> 删除
                          </Button>
                        </div>
                      </div>
                      {isExpanded && (
                        <div className="border-t border-border-main px-5 py-4 bg-gray-50/50">
                          {Array.from(itemsByBrand.entries()).map(([brand, items]) => (
                            <div key={brand} className="mb-4 last:mb-0">
                              <div className="text-[13px] font-semibold text-text-main mb-2 flex items-center gap-2">
                                <span className="w-1 h-4 bg-primary rounded-full"></span>
                                {brand}
                                <span className="text-[11px] text-text-muted font-normal">{items.length} 件货品</span>
                              </div>
                              <div className="pl-3 space-y-1">
                                {items.map((item, idx) => (
                                  <div key={idx} className="flex items-start justify-between py-1.5 text-[12px]">
                                    <div className="flex items-start gap-3">
                                      {item.imageUrl && <img src={item.imageUrl} className="h-14 w-20 object-contain" />}
                                      <div>
                                        <div className="text-text-main">{item.name}</div>
                                        <div className="text-text-muted">{item.model}</div>
                                        {item.note && <div className="mt-1 break-words text-[11px] text-text-muted">备注：{item.note}</div>}
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                      <span>数量: {item.quantity}</span>
                                      <span>单价: ￥{(item.price || 0).toFixed(2)}</span>
                                      {item.discount ? <span className="text-orange-500">折扣: {item.discount}%</span> : null}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {activeMainTab === 'inventory' && !inventoryView && (
          <div className="px-6 py-4 border-b border-border-main bg-white">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="relative flex-1 min-w-0 max-w-xl">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
                  <input 
                    type="text" 
                    placeholder="搜索货品名称、型号或款式..." 
                    className="w-full pl-10 pr-3 py-2 border border-border-main rounded-lg text-[13px] focus:outline-none focus:ring-1 focus:ring-primary"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Button variant="secondary" className="px-4 py-2 shrink-0">
                  <Search className="w-4 h-4" /> 搜索
                </Button>
              </div>
              {isAdminMode && (
                <div className="flex flex-wrap items-center gap-2 justify-end">
                  <Button
                    variant="secondary"
                    onClick={handleExportAll}
                    disabled={isExporting}
                    className="bg-white border border-border-main hover:bg-gray-50 flex items-center gap-2 px-3 py-2 text-[13px]"
                  >
                    {isExporting ? <Loader2 className="w-4 h-4 text-primary animate-spin" /> : <Download className="w-4 h-4 text-primary" />} 导出所有货品
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={handleImportAll}
                    disabled={isImporting}
                    className="bg-white border border-border-main hover:bg-gray-50 flex items-center gap-2 px-3 py-2 text-[13px]"
                  >
                    {isImporting ? <Loader2 className="w-4 h-4 text-primary animate-spin" /> : <Upload className="w-4 h-4 text-primary" />} 填入所有货品
                  </Button>
                  <label className="shrink-0">
<<<<<<< HEAD
                    <input
                      ref={excelImportInputRef}
                      type="file"
                      className="hidden"
                      accept=".xlsx, .xls"
                      onClick={(event) => {
                        event.currentTarget.value = '';
                      }}
                      onChange={handleExcelUpload}
                    />
=======
                    <input type="file" className="hidden" accept=".xlsx, .xls" onChange={handleExcelUpload} />
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
                    <div className="btn-theme bg-white border border-border-main hover:bg-gray-50 flex items-center gap-2 px-3 py-2 rounded-lg text-[13px]">
                      <FileText className="w-4 h-4 text-primary" /> 导入表格
                    </div>
                  </label>
                  <Button variant="secondary" onClick={() => setIsPasteModalOpen(true)} className="bg-white border border-border-main hover:bg-gray-50 flex items-center gap-2 px-3 py-2 text-[13px]">
                    <FileText className="w-4 h-4 text-primary" /> 粘贴表格
                  </Button>
                  <Button onClick={() => { setEditingCue({}); setIsCueModalOpen(true); }} variant="primary" className="bg-success border-success hover:bg-emerald-600 px-3 py-2 text-[13px]">
                    <Plus className="w-4 h-4" /> 上传新货品
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Data Table Container */}
        {activeMainTab === 'inventory' && inventoryView ? (
          <section className="flex-1 overflow-auto p-5 scroll-thin">
            {selectedInventoryGroup ? (
              <div className="space-y-4">
                <div className="rounded-2xl border border-border-main bg-white p-5 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <div className="text-sm text-text-muted">当前分组</div>
                      <div className="mt-1 text-lg font-bold text-text-main">{selectedInventoryGroup.model} / {selectedInventoryGroup.style}</div>
                    </div>
                    <div className="text-right text-sm text-text-muted">{selectedInventoryGroup.items.length} 个货品</div>
                  </div>
                </div>
                <div className="overflow-auto rounded-3xl border border-border-main bg-white shadow-sm">
                  <table className="excel-grid min-w-full" style={{ tableLayout: 'fixed' }}>
                    <thead>
                      <tr>
                        <th style={{ width: getDetailColumnWidth('image'), minWidth: 50 }}>
                          图片
                          <div className="resize-handle" onMouseDown={(e) => handleResizeStart('image', e)} />
                        </th>
                        <th style={{ width: getDetailColumnWidth('name'), minWidth: 50 }}>
                          货品名称
                          <div className="resize-handle" onMouseDown={(e) => handleResizeStart('name', e)} />
                        </th>
                        <th style={{ width: getDetailColumnWidth('model'), minWidth: 50 }}>
                          型号 / 款式
                          <div className="resize-handle" onMouseDown={(e) => handleResizeStart('model', e)} />
                        </th>
                        <th style={{ width: getDetailColumnWidth('tipDiameter'), minWidth: 50 }}>
                          杆头直径
                          <div className="resize-handle" onMouseDown={(e) => handleResizeStart('tipDiameter', e)} />
                        </th>
                        <th style={{ width: getDetailColumnWidth('stock'), minWidth: 50 }}>
                          当前库存
                          <div className="resize-handle" onMouseDown={(e) => handleResizeStart('stock', e)} />
                        </th>
                        <th style={{ width: getDetailColumnWidth('alert'), minWidth: 50 }}>
                          预警状态
                          <div className="resize-handle" onMouseDown={(e) => handleResizeStart('alert', e)} />
                        </th>
                        <th style={{ width: getDetailColumnWidth('price'), minWidth: 50 }}>
                          单价 (元)
                          <div className="resize-handle" onMouseDown={(e) => handleResizeStart('price', e)} />
                        </th>
                        {isAdminMode && <th style={{ width: getDetailColumnWidth('actions'), minWidth: 50 }}>
                          操作
                          <div className="resize-handle" onMouseDown={(e) => handleResizeStart('actions', e)} />
                        </th>}
                      </tr>
                    </thead>
                    <tbody>
                      {selectedInventoryGroup.items.map((cue) => (
                        <tr
                          key={cue.id}
                          className="hover:bg-blue-50/40 transition-colors cursor-pointer"
                          onClick={(e) => handleRowClick(cue.id, e)}
                        >
                          <td className="py-3" onClick={(e) => e.stopPropagation()}>
                            <div className="rounded-2xl overflow-hidden bg-gray-50 border border-border-main flex items-center justify-center" style={{ height: Math.min(getDetailColumnWidth('image') - 16, 80), width: Math.min(getDetailColumnWidth('image') - 16, 80) }}>
                              <img src={editingRowId === cue.id ? (rowEdits[cue.id]?.imageUrl || cue.imageUrl) : (cue.imageUrl || 'https://picsum.photos/seed/cue/200')} alt={cue.name || cue.model} className="h-full w-full object-contain" referrerPolicy="no-referrer" />
                            </div>
                            {editingRowId === cue.id && (
                              <label className="mt-2 inline-flex cursor-pointer items-center gap-1 text-[11px] text-primary underline">
                                <input
                                  type="file"
                                  className="hidden"
                                  accept="image/*"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) handleRowImageUpload(cue.id, file);
                                  }}
                                />
                                上传图片
                              </label>
                            )}
                          </td>
                          <td className="py-3" onClick={(e) => e.stopPropagation()} onMouseDown={(e) => { if (editingRowId === cue.id) e.stopPropagation(); }}>
                            {editingRowId === cue.id ? (
                              <Input value={rowEdits[cue.id]?.name || cue.name || ''} onChange={(e) => handleRowFieldChange(cue.id, 'name', e.target.value)} onMouseDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()} />
                            ) : (
                              <div className="text-text-main font-semibold">{cue.name || '未命名'}</div>
                            )}
                          </td>
                          <td className="py-3" onClick={(e) => e.stopPropagation()} onMouseDown={(e) => { if (editingRowId === cue.id) e.stopPropagation(); }}>
                            {editingRowId === cue.id ? (
                              <Input value={rowEdits[cue.id]?.model || cue.model || ''} onChange={(e) => handleRowFieldChange(cue.id, 'model', e.target.value)} onMouseDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()} />
                            ) : (
                              <div className="text-[13px] text-text-main">{cue.model || '-'}</div>
                            )}
                            <div className="text-[12px] text-text-muted mt-1">{cue.style || '-'}</div>
                          </td>
                          <td className="py-3" onClick={(e) => e.stopPropagation()}>{cue.tipDiameter || '-'}</td>
                          <td className="py-3" onClick={(e) => e.stopPropagation()} onMouseDown={(e) => { if (editingRowId === cue.id) e.stopPropagation(); }}>
                            {editingRowId === cue.id ? (
                              <Input type="number" min={0} value={rowEdits[cue.id]?.stock ?? cue.stock ?? ''} onChange={(e) => handleRowFieldChange(cue.id, 'stock', Number(e.target.value))} onMouseDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()} />
                            ) : (
                              <div className="flex items-center gap-2">
                                <div className="h-2 w-28 bg-[#e2e8f0] rounded-full overflow-hidden">
                                  <div 
                                    className="h-full rounded-full transition-all" 
                                    style={{ 
                                      width: `${Math.max(Math.min((cue.stock || 0) * 5, 100), 2)}%`, 
                                      backgroundColor: (cue.stock || 0) > 10 ? '#14b8a6' : (cue.stock || 0) > 3 ? '#f59e0b' : '#ef4444'
                                    }} 
                                  />
                                </div>
                                <span className="font-mono text-[11px]">{cue.stock ?? 0}</span>
                              </div>
                            )}
                          </td>
                          <td className="py-3">
                            { (cue.stock || 0) > 10 ? (
                              <span className="text-success">充足</span>
                            ) : (cue.stock || 0) > 0 ? (
                              <span className="text-warning bg-amber-50 px-1.5 py-0.5 rounded text-[11px]">低库存</span>
                            ) : (
                              <span className="text-danger bg-red-50 px-1.5 py-0.5 rounded text-[11px]">无货</span>
                            )}
                          </td>
                          <td className="py-3">{cue.price.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</td>
                          {isAdminMode && (
                            <td className="py-3" onClick={(e) => e.stopPropagation()}>
                              {editingRowId === cue.id ? (
                                <div className="flex flex-col gap-2">
                                  <Button type="button" variant="primary" className="text-[12px] px-3 py-1" onClick={() => handleSaveRowEdits(cue.id)}>保存</Button>
                                  <Button type="button" variant="ghost" className="text-[12px] px-3 py-1" onClick={handleRowEditCancel}>取消</Button>
                                </div>
                              ) : (
                                <button className="text-primary hover:underline font-medium" onClick={() => handleEditRow(cue)}>编辑</button>
                              )}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
                {inventoryGroups.map(group => (
                  <button
                    key={group.key}
                    onClick={() => setSelectedInventoryGroupKey(group.key)}
                    className="text-left rounded-2xl border border-border-main bg-white p-4 shadow-sm transition hover:border-primary hover:shadow-md"
                  >
                    <div className="text-sm text-text-muted">型号 / 款式</div>
                    <div className="mt-2 text-lg font-semibold text-text-main">{group.model} / {group.style}</div>
                    <div className="mt-3 text-[12px] text-text-muted">包含 {group.items.length} 件货品</div>
                  </button>
                ))}
              </div>
            )}
          </section>
        ) : (
                    <section className="flex-1 overflow-hidden p-5">
            <LiveBoard
              rows={liveBoardRows}
              visibleCount={filteredCues.length}
              totalCount={filteredCues.length}
              cueMap={cueMap}
              selectedCueIds={selectedCueIds}
              orderItems={orderItems}
              orderNotes={orderNotes}
              rowEdits={rowEdits}
              editingRowId={editingRowId}
              isTableEditMode={isTableEditMode}
              isSavingAllEdits={isSavingAllEdits}
              isAdminMode={isAdminMode}
              showSelectionSidebar={showSelectionSidebar}
              noteDraftId={noteDraftId}
              noteDraftValue={noteDraftValue}
              getColumnWidth={getLiveBoardColumnWidth}
              onResizeStart={handleResizeStart}
              onApplySelection={(next) => {
                const appendedIds = Array.from(next).filter((id) => !selectedCueIds.has(id));
                syncSelectionState(next, { appendedIds });
              }}
              onToggleCue={handleToggleCue}
              onClearSelection={() => {
                setSelectedCueIds(new Set());
                setOrderItems({});
                setOrderNotes({});
                setShowSelectionSidebarOverride(false);
                setSelectionAddHistory([]);
                setNoteDraftId(null);
                setNoteDraftValue('');
              }}
              onUpdateQuantity={handleUpdateQuantity}
              onSelectAll={handleSelectAll}
              onInvertSelection={handleInvertSelection}
              onBulkDelete={handleBulkDelete}
              onStartTableEdit={() => {
                setEditingRowId(null);
                setIsTableEditMode(true);
              }}
              onSaveAllRowEdits={handleSaveAllRowEdits}
              onCancelTableEdit={handleCancelTableEdit}
              onEditRow={handleEditRow}
              onSaveRowEdits={handleSaveRowEdits}
              onCancelRowEdit={handleRowEditCancel}
              onRowFieldChange={handleRowFieldChange}
              onRowImageUpload={handleRowImageUpload}
              onImageOpen={(cue) => setEditingImageCueId(cue.id)}
              onUndoLastAdd={handleUndoLastAddedCue}
              onStartNoteEdit={handleStartNoteEdit}
              onNoteDraftChange={setNoteDraftValue}
              onConfirmNote={handleConfirmNote}
            />
          </section>
        )}

        {/* Order Bar - High Density Bar */}
        {activeMainTab === 'inventory' && (
        <div className="order-bar-theme shrink-0">
          <div className="flex gap-8 text-[14px] items-center">
            <div><span className="text-[#94a3b8] mr-2">已选货品:</span> <span className="text-[#38bdf8] font-semibold">{totalQuantity} 件</span></div>
            <div><span className="text-[#94a3b8] mr-2">预计订货总额:</span> <span className="text-[#38bdf8] font-semibold">¥{totalAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</span></div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              disabled={totalQuantity === 0}
              onClick={() => { setPrintCueIds(new Set(selectedCueIds)); setShowSelectionSidebarOverride(true); setIsOrderOpen(true); }}
              className="bg-primary text-white border-primary hover:bg-blue-600 px-5 py-2.5 rounded-lg font-medium text-[14px] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              出库打印
            </button>
          </div>
        </div>
        )}
      </main>

      {/* Keep existing side panel for detail editing if necessary, or simplify as requested */}
      <AnimatePresence>
        {isOrderOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOrderOpen(false)}
              className="fixed inset-0 bg-black/40 z-40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 h-full w-[500px] bg-white shadow-2xl z-50 flex flex-col print-panel"
            >
              <div className="p-6 border-b border-border-main flex items-center justify-between bg-white no-print">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="text-primary w-6 h-6" />
                  <h2 className="text-lg font-bold">出库打印</h2>
                </div>
                <button onClick={() => setIsOrderOpen(false)} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                  <X className="w-5 h-5 text-text-muted" />
                </button>
              </div>

              <div className="p-6 text-[12px] text-text-muted bg-slate-50 rounded-xl border border-border-main mb-4 no-print">
                请选择要打印的货品，再点击“打印”。可为每个商品设置单独折扣。
              </div>

              <div className="px-6 rounded-2xl border border-border-main bg-white mb-4 no-print shadow-sm">
                <div className="py-4 space-y-3 text-[13px]">
                  <div className="text-sm font-semibold text-text-main">打印选项</div>
                  <div className="flex items-center gap-2">
                    <span className="text-text-muted">购买方:</span>
                    <input
                      type="text"
                      value={printBuyerName}
                      onChange={(e) => setPrintBuyerName(e.target.value)}
                      onMouseDown={(e) => e.stopPropagation()}
                      onClick={(e) => e.stopPropagation()}
                      placeholder="输入购买方名称"
                      className="flex-1 px-2 py-1 border border-border-main rounded-lg bg-white text-[13px] focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-text-muted">统一折扣:</span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={printDiscountRate}
                      onChange={(e) => handlePrintDiscountChange(Number(e.target.value))}
                      onMouseDown={(e) => e.stopPropagation()}
                      onClick={(e) => e.stopPropagation()}
                      className="w-20 px-2 py-1 border border-border-main rounded-lg bg-white text-[13px]"
                    />
                    <span className="text-text-muted">%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-text-muted">总折扣:</span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={printTotalDiscount}
                      onChange={(e) => setPrintTotalDiscount(Math.max(0, Math.min(Number(e.target.value), 100)))}
                      onMouseDown={(e) => e.stopPropagation()}
                      onClick={(e) => e.stopPropagation()}
                      className="w-20 px-2 py-1 border border-border-main rounded-lg bg-white text-[13px]"
                    />
                    <span className="text-text-muted">%</span>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-3">
                {selectedCueIds.size === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-text-muted gap-4">
                    <Package className="w-16 h-16 opacity-20" />
                    <p>尚未选择任何货品</p>
                  </div>
                ) : (
                  (Array.from(selectedCueIds) as string[]).map((id: string) => {
                    const cue = cues.find(c => c.id === id);
                    if (!cue) return null;
                    const currentQty = Number(orderItems[id]) || 1;
                    const itemDiscount = printItemDiscounts[id] || 0;
                    const totalItemDiscount = printDiscountRate + itemDiscount;
                    const discountedPrice = ((Number(cue.price) || 0) * (1 - totalItemDiscount / 100)) || 0;
                    return (
                      <div key={id} className={cn("rounded-xl border border-border-main p-3 bg-white", !printCueIds.has(id) && 'print-hidden')}>
                        <div className="flex items-center gap-3">
                          <input 
                            type="checkbox" 
                            className="w-3.5 h-3.5 accent-primary cursor-pointer shrink-0"
                            checked={printCueIds.has(id)}
                            onChange={() => handleTogglePrintCue(id)}
                          />
                          <div className={`overflow-hidden flex-shrink-0 ${printSelectedItemId === id ? 'w-32 h-28' : 'w-16 h-14'}`} onClick={() => setPrintSelectedItemId(printSelectedItemId === id ? null : id)} style={{ cursor: 'pointer' }}>
                            <img src={cue.imageUrl || 'https://picsum.photos/seed/cue/200'} className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <h3 className="font-semibold text-text-main text-[13px] truncate">{cue.name || cue.model}</h3>
                                <p className="text-[11px] text-text-muted truncate">{cue.model} / {cue.style}</p>
                                {orderNotes[id] && <p className="mt-1 break-words text-[11px] text-text-muted">备注：{orderNotes[id]}</p>}
                              </div>
                              <div className="text-right text-[12px] text-text-muted shrink-0">
                                <div>数量：{currentQty}</div>
                                <div>单价：￥{cue.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 mt-2 ml-7">
                          <span className="text-[11px] text-text-muted">单品折扣:</span>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={itemDiscount}
                            onChange={(e) => setPrintItemDiscounts(prev => ({ ...prev, [id]: Math.max(0, Math.min(Number(e.target.value), 100)) }))}
                            onMouseDown={(e) => e.stopPropagation()}
                            onClick={(e) => e.stopPropagation()}
                            className="w-16 px-2 py-0.5 border border-border-main rounded bg-white text-[11px] text-center"
                          />
                          <span className="text-[11px] text-text-muted">%</span>
                          {totalItemDiscount > 0 && (
                            <span className="text-[11px] text-orange-500">
                              折后: ￥{(discountedPrice * currentQty).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="p-6 border-t border-border-main bg-bg-app space-y-3">
                {printBuyerName && (
                  <div className="flex items-center justify-between text-sm text-text-muted">
                    <span>购买方:</span>
                    <span className="font-medium text-text-main">{printBuyerName}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-sm text-text-muted">
                  <span>总计数量:</span>
                  <span className="font-bold text-text-main">{totalQuantity} 件</span>
                </div>
                {printTotalDiscount > 0 && (
                  <div className="flex items-center justify-between text-sm text-text-muted">
                    <span>总折扣:</span>
                    <span className="font-medium text-orange-500">{printTotalDiscount}%</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-sm text-text-muted">
                  <span>折后总价:</span>
                  <span className="font-bold text-text-main">￥{printTotalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div className="flex items-center justify-between text-xl font-bold text-text-main border-t border-border-main pt-3">
                  <span>应付金额:</span>
                  <span className="text-primary">￥{printTotalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <Button variant="secondary" onClick={handleConfirmSaleFromPanel} disabled={totalQuantity === 0} className="justify-center no-print border-2 border-emerald-500 text-gray-900 hover:bg-emerald-50 disabled:text-gray-800 disabled:bg-gray-100 disabled:border-gray-200 disabled:opacity-100 font-medium">
                    <ShoppingCart className="w-4 h-4" /> 出库
                  </Button>
                  <Button variant="secondary" onClick={handlePrintSelected} className="justify-center no-print border-2 border-emerald-500 text-gray-900 hover:bg-emerald-50 font-medium">
                    <Printer className="w-4 h-4" /> 打印
                  </Button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Modal is kept same but with updated styles */}
      <AnimatePresence>
        {isCueModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
              onClick={() => setIsCueModalOpen(false)}
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden border border-border-main"
            >
              <div className="px-6 py-4 border-b border-border-main flex items-center justify-between bg-bg-app">
                <h2 className="font-bold text-text-main">
                  {editingCue?.id ? '编辑货品信息' : '添加新货品'}
                </h2>
                <button onClick={() => setIsCueModalOpen(false)} className="p-2 hover:bg-gray-200 rounded-full">
                  <X className="w-5 h-5 text-text-muted" />
                </button>
              </div>

              <form onSubmit={handleSaveCue} className="p-6 space-y-5">
                <div className="grid grid-cols-2 gap-x-5 gap-y-4">
                  <div className="space-y-1 col-span-2">
                    <label className="text-[11px] font-semibold text-text-muted uppercase">货品名称</label>
                    <Input 
                      required 
                      placeholder="例如：美洲豹限定系列"
                      value={editingCue?.name || ''} 
                      onChange={e => setEditingCue({ ...editingCue, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-text-muted uppercase">货品型号</label>
                    <Input 
                      required 
                      value={editingCue?.model || ''} 
                      onChange={e => setEditingCue({ ...editingCue, model: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-text-muted uppercase">货品款式</label>
                    <Input 
                      value={editingCue?.style || ''} 
                      onChange={e => setEditingCue({ ...editingCue, style: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1 col-span-2">
                    <label className="text-[11px] font-semibold text-text-muted uppercase flex justify-between">
                      货品图片
                      <span className="text-[9px] lowercase font-normal">本地服务器存储 (限10MB)</span>
                    </label>
                    <div className="flex gap-2">
                      <Input 
                        placeholder="输入图片下载链接或点击上传" 
                        value={editingCue?.imageUrl || ''} 
                        onChange={e => setEditingCue({ ...editingCue, imageUrl: e.target.value })}
                      />
                      <label className="shrink-0">
                        <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                        <div className="btn-theme bg-gray-50 border-gray-200 cursor-pointer flex items-center gap-2">
                          <ImageIcon className="w-4 h-4" /> 上传
                        </div>
                      </label>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-text-muted uppercase">杆头直径</label>
                    <Input 
                      value={editingCue?.tipDiameter || ''} 
                      onChange={e => setEditingCue({ ...editingCue, tipDiameter: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-text-muted uppercase">标配皮头</label>
                    <Input 
                      value={editingCue?.standardTip || ''} 
                      onChange={e => setEditingCue({ ...editingCue, standardTip: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-text-muted uppercase">单价 (￥)</label>
                    <Input 
                      type="number" 
                      required 
                      value={editingCue?.price || ''} 
                      onChange={e => setEditingCue({ ...editingCue, price: Number(e.target.value) })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-text-muted uppercase">库存基数</label>
                    <Input 
                      type="number" 
                      value={editingCue?.stock || ''} 
                      onChange={e => setEditingCue({ ...editingCue, stock: Number(e.target.value) })}
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-6 border-t border-border-main">
                  <Button type="button" variant="ghost" className="text-text-muted" onClick={() => setIsCueModalOpen(false)}>取消</Button>
                  <Button type="submit" variant="primary">保存信息</Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Import Loading Overlay */}
      {isImportModalOpen && importProgress > 0 && importProgress < 100 && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-8 flex flex-col items-center gap-4 border border-border-main">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
            <p className="text-text-main font-medium">{importProgressText || '加载中...'}</p>
            <div className="w-full bg-gray-100 rounded-full h-2.5">
              <div 
                className="bg-primary h-2.5 rounded-full transition-all duration-300"
                style={{ width: `${importProgress}%` }}
              />
            </div>
            <p className="text-[12px] text-text-muted">{importProgress}%</p>
          </div>
        </div>
      )}

      {/* Batch Import Modal - Enhanced with Sheet selector, header row picker, and built-in Excel editor */}
      <AnimatePresence>
        {isImportModalOpen && rawSheetData.length > 0 && !importData && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
              onClick={() => { setIsImportModalOpen(false); setWorkbookData(null); setRawSheetData([]); setSelectedSheets(new Set()); setPreviewSheet(''); }}
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative bg-white rounded-2xl shadow-xl w-full max-w-[95vw] max-h-[90vh] overflow-hidden border border-border-main flex flex-col"
            >
              <div className="px-6 py-4 border-b border-border-main flex items-center justify-between bg-bg-app shrink-0">
                <h2 className="font-bold text-text-main flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" /> 导入表格
                </h2>
                <button onClick={() => { setIsImportModalOpen(false); setWorkbookData(null); setRawSheetData([]); setSelectedSheets(new Set()); setPreviewSheet(''); }} className="p-2 hover:bg-gray-200 rounded-full">
                  <X className="w-5 h-5 text-text-muted" />
                </button>
              </div>

              <div className="p-6 space-y-4 overflow-auto flex-1">
                {/* Sheet 选择器（多选） */}
                {sheetNames.length > 1 && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[12px] font-semibold text-text-muted">选择工作表 (已选 {selectedSheets.size}/{sheetNames.length}):</span>
                      <button
                        className="text-[11px] text-primary underline hover:no-underline"
                        onClick={handleSelectAllSheets}
                      >
                        全选
                      </button>
                      <span className="text-[11px] text-text-muted">/</span>
                      <button
                        className="text-[11px] text-primary underline hover:no-underline"
                        onClick={handleDeselectAllSheets}
                      >
                        取消其他
                      </button>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {sheetNames.map(name => (
                        <button
                          key={name}
                          className={cn(
                            "px-3 py-1.5 rounded-lg text-[12px] border transition-colors",
                            selectedSheets.has(name)
                              ? previewSheet === name
                                ? "bg-blue-50 text-primary border-blue-200 shadow-sm"
                                : "bg-blue-50 text-primary border-blue-200"
                              : "bg-white text-text-muted border-border-main hover:bg-gray-50"
                          )}
                          onClick={() => handleSheetToggle(name)}
                        >
                          {selectedSheets.has(name) && '✓ '}{name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {sheetNames.length === 1 && (
                  <div className="text-[12px] text-text-muted">
                    工作表: <span className="font-medium text-text-main">{sheetNames[0]}</span>
                  </div>
                )}

                {/* 标题行选择 + 编辑按钮 */}
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-semibold text-text-muted">标题行:</span>
                    <select
                      className="px-3 py-1.5 border border-border-main rounded-lg bg-white text-[13px]"
                      value={headerRowIndex}
                      onChange={(e) => handleHeaderRowChange(Number(e.target.value))}
                    >
                      {rawSheetData.slice(0, Math.min(rawSheetData.length, 20)).map((_, idx) => (
                        <option key={idx} value={idx}>第 {idx + 1} 行</option>
                      ))}
                    </select>
                    <span className="text-[11px] text-text-muted">
                      (当前标题: {rawSheetData[headerRowIndex]?.slice(0, 4).map((c: any) => String(c || '').trim()).filter(Boolean).join(', ')}{rawSheetData[headerRowIndex]?.length > 4 ? '...' : ''})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {!isExcelEditMode ? (
                      <Button
                        variant="secondary"
                        className="text-[12px] bg-white border border-border-main hover:bg-gray-50 flex items-center gap-1"
                        onClick={() => { setExcelEditData(rawSheetData.map(row => [...row])); setIsExcelEditMode(true); }}
                      >
                        <Edit2 className="w-3.5 h-3.5" /> 编辑表格
                      </Button>
                    ) : (
                      <>
                        <Button
                          variant="primary"
                          className="text-[12px] flex items-center gap-1"
                          onClick={handleApplyExcelEdits}
                        >
                          保存编辑
                        </Button>
                        <Button
                          variant="ghost"
                          className="text-[12px] flex items-center gap-1"
                          onClick={() => setIsExcelEditMode(false)}
                        >
                          取消编辑
                        </Button>
                      </>
                    )}
                  </div>
                </div>

                {/* 内置 Excel 表格 */}
                <div className="text-[11px] text-text-muted">按住 `Alt + 鼠标左键` 可拖动查看表格。</div>
                <div
                  ref={importPreviewScrollRef}
                  className="border border-border-main rounded-xl overflow-auto max-h-[400px] bg-white scroll-thin"
                  style={{ overflowX: 'auto', overflowY: 'auto' }}
                >
                  <table className="w-full text-[12px] border-collapse">
                    <thead className="sticky top-0 z-10">
                      <tr className="bg-gray-50">
                        <th className="border border-border-main px-2 py-1.5 text-text-muted font-medium bg-gray-100 w-10 text-center">#</th>
                        {(isExcelEditMode ? excelEditData[0] || [] : rawSheetData[0] || []).map((_: any, colIdx: number) => (
                          <th key={colIdx} className="border border-border-main px-2 py-1.5 text-text-muted font-medium bg-gray-100 min-w-[80px]">
                            {String.fromCharCode(65 + (colIdx % 26))}{colIdx >= 26 ? Math.floor(colIdx / 26) : ''}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {(isExcelEditMode ? excelEditData : rawSheetData).map((row: any[], rowIdx: number) => (
                        <tr key={rowIdx} className={cn(
                          rowIdx === headerRowIndex && "bg-blue-50",
                          rowIdx % 2 === 0 && rowIdx !== headerRowIndex && "bg-white",
                          rowIdx % 2 !== 0 && rowIdx !== headerRowIndex && "bg-gray-50/50"
                        )}>
                          <td className={cn(
                            "border border-border-main px-2 py-1 text-center text-[10px] text-text-muted",
                            rowIdx === headerRowIndex && "bg-blue-100 font-bold text-primary"
                          )}>
                            {rowIdx + 1}
                          </td>
                          {(isExcelEditMode ? excelEditData[rowIdx] || [] : row || []).map((cell: any, colIdx: number) => (
                            <td key={colIdx} className={cn(
                              "border border-border-main px-2 py-1",
                              rowIdx === headerRowIndex && "bg-blue-50 font-semibold text-primary"
                            )}>
                              {isExcelEditMode ? (
                                <input
                                  className="w-full bg-transparent outline-none text-[12px] px-0.5"
                                  value={String(excelEditData[rowIdx]?.[colIdx] ?? '')}
                                  onChange={(e) => handleExcelCellEdit(rowIdx, colIdx, e.target.value)}
                                />
                              ) : (
                                <span className="truncate block max-w-[200px]" title={String(cell || '')}>
                                  {String(cell || '')}
                                </span>
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <p className="text-[12px] text-text-muted bg-blue-50 p-3 rounded-lg border border-blue-100">
                  蓝色高亮行为当前选中的标题行（第 {headerRowIndex + 1} 行），系统将自动跳过合并单元格和与标题重复的行，仅导入以下字段：货品名称、型号、款式、价格、库存量、图片链接。
                  已选中 <strong>{selectedSheets.size}</strong> 个工作表{selectedSheets.size > 1 ? `（${Array.from(selectedSheets).join('、')}）` : ''}，点击"下一步"将合并所有选中工作表的数据。
                </p>

                <div className="pt-4 border-t border-border-main flex justify-end gap-3">
                  <Button variant="ghost" onClick={() => { setIsImportModalOpen(false); setWorkbookData(null); setRawSheetData([]); setSelectedSheets(new Set()); setPreviewSheet(''); }} disabled={loading}>取消</Button>
                  <Button variant="primary" onClick={handleConfirmImportConfig} disabled={loading || selectedSheets.size === 0}>
                    下一步：字段映射（{selectedSheets.size} 个工作表）
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Column Mapping Modal - Per Sheet */}
      <AnimatePresence>
        {isImportModalOpen && importData && perSheetMapping && Object.keys(perSheetMapping).length > 0 && (() => {
          const sheetArr = Array.from(selectedSheets);
          const currentSheetName = sheetArr[mappingSheetIndex] || '';
          const currentHeaders = getCurrentMappingSheetHeaders();
          const currentMapping = perSheetMapping[currentSheetName] || {};
          const targetFields = [
            { key: 'name', label: '货品名称 (必填)' },
            { key: 'model', label: '型号 (必填)' },
            { key: 'style', label: '款式' },
            { key: 'price', label: '价格 (必填)' },
            { key: 'stock', label: '库存量' },
            { key: 'imageUrl', label: '图片链接' },
          ];
          const isLastSheet = mappingSheetIndex === sheetArr.length - 1;
          return (
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
                onClick={() => { setIsImportModalOpen(false); setImportData(null); setPerSheetMapping({}); }}
              />
              <motion.div 
                initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }}
                className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden border border-border-main"
              >
                <div className="px-6 py-4 border-b border-border-main flex items-center justify-between bg-bg-app">
                  <h2 className="font-bold text-text-main flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary" /> 字段映射
                  </h2>
                  <button onClick={() => { setIsImportModalOpen(false); setImportData(null); setPerSheetMapping({}); }} className="p-2 hover:bg-gray-200 rounded-full">
                    <X className="w-5 h-5 text-text-muted" />
                  </button>
                </div>

                <div className="p-6 space-y-4">
                  {/* Sheet进度指示器 */}
                  <div className="flex items-center gap-2 flex-wrap">
                    {sheetArr.map((name, idx) => (
                      <div
                        key={name}
                        className={cn(
                          "px-2.5 py-1 rounded-md text-[11px] border",
                          idx === mappingSheetIndex
                            ? "bg-primary text-white border-primary"
                            : idx < mappingSheetIndex
                            ? "bg-green-50 text-green-700 border-green-200"
                            : "bg-gray-50 text-text-muted border-gray-200"
                        )}
                      >
                        {idx < mappingSheetIndex ? '✓ ' : ''}{name}
                      </div>
                    ))}
                  </div>

                  <p className="text-[13px] text-text-muted bg-blue-50 p-3 rounded-lg border border-blue-100">
                    工作表 <strong>{currentSheetName}</strong>（第 {mappingSheetIndex + 1}/{sheetArr.length} 个）
                    — 请将该表的列映射到货品字段：
                  </p>
                  
                  <div className="space-y-3">
                    {targetFields.map(field => {
                      const mappedColIdx = currentMapping[field.key];
                      const isMapped = mappedColIdx !== null && mappedColIdx !== undefined;
<<<<<<< HEAD
                      const mappedHeader = currentHeaders.find(header => header.index === mappedColIdx);
=======
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
                      return (
                        <div key={field.key} className="flex items-center justify-between gap-4">
                          <label className="text-[12px] font-semibold text-text-muted w-1/3 shrink-0">{field.label}</label>
                          <div className="flex-1">
                            {isMapped ? (
                              <div className="px-3 py-1.5 bg-green-50 border border-green-200 rounded-lg text-[13px] text-green-700 flex items-center justify-between">
<<<<<<< HEAD
                                <span>✓ {mappedHeader?.label || `第${(mappedColIdx as number) + 1}列`}</span>
=======
                                <span>✓ {currentHeaders[mappedColIdx] || `第${(mappedColIdx as number) + 1}列`}</span>
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
                                <button 
                                  className="text-[11px] text-green-600 underline"
                                  onClick={() => {
                                    setPerSheetMapping(prev => ({
                                      ...prev,
                                      [currentSheetName]: { ...prev[currentSheetName], [field.key]: null }
                                    }));
                                  }}
                                >
                                  重新选择
                                </button>
                              </div>
                            ) : (
                              <select 
                                className="w-full px-3 py-1.5 border border-border-main rounded-lg bg-white text-[13px]"
                                value=""
                                onChange={(e) => {
                                  const colIdx = Number(e.target.value);
                                  setPerSheetMapping(prev => ({
                                    ...prev,
                                    [currentSheetName]: { ...prev[currentSheetName], [field.key]: colIdx }
                                  }));
                                }}
                              >
                                <option value="">-- 选择列 --</option>
<<<<<<< HEAD
                                {currentHeaders.map(header => (
                                  <option key={header.index} value={header.index}>{header.label}</option>
=======
                                {currentHeaders.map((h, idx) => (
                                  <option key={idx} value={idx}>{h}</option>
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
                                ))}
                              </select>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-6 border-t border-border-main flex justify-end gap-3 text-xs">
                    <span className="text-text-muted py-2 mr-auto italic">* 价格列必须为数字</span>
                    <Button variant="ghost" onClick={() => { setIsImportModalOpen(false); setImportData(null); setPerSheetMapping({}); }} disabled={loading}>取消</Button>
                    <Button variant="ghost" onClick={() => { setImportData(null); }} disabled={loading}>返回上一步</Button>
                    {mappingSheetIndex > 0 && (
                      <Button variant="ghost" onClick={() => setMappingSheetIndex(prev => prev - 1)} disabled={loading}>
                        上一表
                      </Button>
                    )}
                    {isLastSheet ? (
                      <Button variant="primary" onClick={executeFinalImport} disabled={loading}>
                        {loading ? '正在导入...' : '开始导入全部'}
                      </Button>
                    ) : (
                      <Button variant="primary" onClick={() => setMappingSheetIndex(prev => prev + 1)} disabled={loading}>
                        下一表 →
                      </Button>
                    )}
                  </div>
                </div>
              </motion.div>
            </div>
          );
        })()}
      </AnimatePresence>

      <AnimatePresence>
        {isPasteModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
              onClick={() => setIsPasteModalOpen(false)}
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden border border-border-main"
            >
              <div className="px-6 py-4 border-b border-border-main flex items-center justify-between bg-bg-app">
                <h2 className="font-bold text-text-main flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" /> 粘贴 Excel 表格内容
                </h2>
                <button onClick={() => setIsPasteModalOpen(false)} className="p-2 hover:bg-gray-200 rounded-full">
                  <X className="w-5 h-5 text-text-muted" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <p className="text-[13px] text-text-muted bg-blue-50 p-3 rounded-lg border border-blue-100">
                  请直接从 Excel 中复制表格内容，然后粘贴到下面区域。第一行必须是列名，后续行为数据。
                </p>
                <textarea
                  className="w-full min-h-[220px] p-3 border border-border-main rounded-lg text-[13px] font-mono"
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder="例如：\n名称\t型号\t价格\t库存\n黑檀球杆\tX100\t3800\t12"
                />

                <div className="flex justify-end gap-3">
                  <Button variant="ghost" onClick={() => setIsPasteModalOpen(false)}>取消</Button>
                  <Button variant="primary" onClick={handlePasteImport}>解析并导入</Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 全屏打印预览 */}
      {isPrintPreview && (
        <div className="fixed inset-0 z-[100] bg-gray-100 flex">
          {/* 左侧操作面板 */}
          <div className="w-80 shrink-0 bg-white border-r border-border-main flex flex-col h-full overflow-hidden">
            <div className="p-4 border-b border-border-main">
              <h2 className="text-base font-bold text-text-main">打印预览</h2>
<<<<<<< HEAD
              <p className="text-[12px] text-text-muted mt-1">{printPreviewTitle}</p>
=======
              <p className="text-[12px] text-text-muted mt-1">{printBuyerName || '未指定'}订货单</p>
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* 纸张大小 */}
              <div>
                <label className="text-[12px] font-medium text-text-muted">纸张大小</label>
                <div className="flex gap-2 mt-1">
                  {(['A4', 'A3', 'Letter'] as const).map(size => (
                    <button key={size} onClick={() => { setPrintPageSize(size); setPrintCurrentPage(1); }}
                      className={`px-3 py-1.5 text-[12px] rounded-md border cursor-pointer transition-colors ${printPageSize === size ? 'bg-primary text-white border-primary' : 'bg-white text-text-main border-border-main hover:bg-gray-50'}`}>
                      {size}
                    </button>
                  ))}
                </div>
              </div>
              {/* 显示图片开关 */}
              <div className="flex items-center justify-between">
                <label className="text-[12px] font-medium text-text-muted">显示图片</label>
                <button onClick={() => setPrintShowImages(!printShowImages)}
                  className={`relative w-10 h-5 rounded-full transition-colors cursor-pointer ${printShowImages ? 'bg-primary' : 'bg-gray-300'}`}>
                  <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${printShowImages ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </button>
              </div>
              {/* 图片宽度 */}
              {printShowImages && (
                <div>
                  <label className="text-[12px] font-medium text-text-muted">图片宽度: {printImageWidth}px</label>
                  <input type="range" min={60} max={220} value={printImageWidth} onChange={e => setPrintImageWidth(Number(e.target.value))}
                    className="w-full mt-1 accent-primary" />
                </div>
              )}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[12px] font-medium text-text-muted">显示公章</label>
                  <button onClick={() => setPrintShowStamp(!printShowStamp)}
                    className={`relative w-10 h-5 rounded-full transition-colors cursor-pointer ${printShowStamp ? 'bg-primary' : 'bg-gray-300'}`}>
                    <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${printShowStamp ? 'translate-x-5' : 'translate-x-0.5'}`} />
                  </button>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 text-[12px] text-primary underline">
                  <input type="file" className="hidden" accept="image/*" onChange={handleStampUpload} />
                  导入公章
                </label>
                {printStampImage && <div className="text-[11px] text-text-muted">已导入公章，可关闭显示。</div>}
              </div>
              {/* 购买方（可编辑） */}
              <div>
                <label className="text-[12px] font-medium text-text-muted">购买方</label>
                <input
                  type="text"
                  value={printBuyerName}
                  onChange={e => setPrintBuyerName(e.target.value)}
                  className="mt-1 w-full px-3 py-2 bg-white border border-border-main rounded-lg text-[13px] text-text-main focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                  placeholder="输入购买方名称"
                  onMouseDown={e => e.stopPropagation()}
                  onClick={e => e.stopPropagation()}
                />
              </div>
              {/* 货品列表（只读） */}
              <div>
<<<<<<< HEAD
                <label className="text-[12px] font-medium text-text-muted">货品清单 ({printPreviewItems.length} 件)</label>
                <div className="mt-1 space-y-1 max-h-[35vh] overflow-y-auto">
                  {printPreviewItems.map((item) => {
                    const subTotal = item.price * item.quantity * (1 - item.discount / 100);
                    const isSelected = printSelectedItemId === item.id;
                    return (
                      <div key={item.id} className={`p-2 rounded-lg text-[12px] cursor-pointer transition-colors ${isSelected ? 'bg-blue-50 border border-primary/30' : 'bg-gray-50 hover:bg-gray-100'}`}
                        onClick={() => setPrintSelectedItemId(isSelected ? null : item.id)}>
                        <div className="flex items-center gap-2">
                          {item.imageUrl && <img src={item.imageUrl} className="w-6 h-6 object-contain rounded" />}
                          <span className="font-medium text-text-main flex-1 truncate">{item.name || item.model}</span>
                        </div>
                        {item.note && <div className="mt-1 break-words text-[11px] text-text-muted">备注：{item.note}</div>}
                        <div className="flex justify-between mt-1 text-text-muted">
                          <span>数量: {item.quantity}</span>
                          <span>折扣: {item.discount > 0 ? `${item.discount}%` : '-'}</span>
=======
                <label className="text-[12px] font-medium text-text-muted">货品清单 ({printCueIds.size} 件)</label>
                <div className="mt-1 space-y-1 max-h-[35vh] overflow-y-auto">
                  {Array.from(printCueIds).map(id => {
                    const cue = cues.find(c => c.id === id);
                    if (!cue) return null;
                    const qty = Number(orderItems[id]) || 1;
                    const itemDiscount = printItemDiscounts[id] || 0;
                    const totalDiscount = printDiscountRate + itemDiscount;
                    const subTotal = (Number(cue.price) || 0) * qty * (1 - totalDiscount / 100);
                    const isSelected = printSelectedItemId === id;
                    return (
                      <div key={id} className={`p-2 rounded-lg text-[12px] cursor-pointer transition-colors ${isSelected ? 'bg-blue-50 border border-primary/30' : 'bg-gray-50 hover:bg-gray-100'}`}
                        onClick={() => setPrintSelectedItemId(isSelected ? null : id)}>
                        <div className="flex items-center gap-2">
                          {cue.imageUrl && <img src={cue.imageUrl} className="w-6 h-6 object-contain rounded" />}
                          <span className="font-medium text-text-main flex-1 truncate">{cue.name || cue.model}</span>
                        </div>
                        {orderNotes[id] && <div className="mt-1 break-words text-[11px] text-text-muted">备注：{orderNotes[id]}</div>}
                        <div className="flex justify-between mt-1 text-text-muted">
                          <span>数量: {qty}</span>
                          <span>折扣: {totalDiscount > 0 ? `${totalDiscount}%` : '-'}</span>
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
                          <span>￥{subTotal.toFixed(2)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              {/* 总计（只读） */}
              <div className="border-t border-border-main pt-3">
                <div className="flex justify-between text-[13px]">
                  <span className="text-text-muted">总折扣</span>
<<<<<<< HEAD
                  <span className="text-text-main">{printPreviewTotalDiscount > 0 ? `${printPreviewTotalDiscount}%` : '-'}</span>
                </div>
                <div className="flex justify-between text-base font-bold mt-1">
                  <span>应付金额</span>
                  <span className="text-primary">￥{printPreviewFinalTotal.toFixed(2)}</span>
=======
                  <span className="text-text-main">{printTotalDiscount > 0 ? `${printTotalDiscount}%` : '-'}</span>
                </div>
                <div className="flex justify-between text-base font-bold mt-1">
                  <span>应付金额</span>
                  <span className="text-primary">￥{(Array.from(printCueIds).reduce((sum, id) => {
                    const cue = cues.find(c => c.id === id);
                    const qty = Number(orderItems[id]) || 1;
                    const itemDiscount = printItemDiscounts[id] || 0;
                    return sum + (Number(cue?.price) || 0) * qty * (1 - (printDiscountRate + itemDiscount) / 100);
                  }, 0) * (1 - printTotalDiscount / 100)).toFixed(2)}</span>
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
                </div>
              </div>
            </div>
            {/* 底部操作 */}
            <div className="p-4 border-t border-border-main space-y-2">
              <button onClick={() => { setBuyerName(printBuyerName); window.print(); }} className="w-full px-4 py-2.5 bg-primary text-white rounded-lg hover:bg-blue-600 text-[13px] font-medium flex items-center justify-center gap-2 cursor-pointer">
                <Printer className="w-4 h-4" /> 打印
              </button>
<<<<<<< HEAD
              <button onClick={handleClosePrintPreview} className="w-full px-4 py-2.5 bg-gray-100 text-text-main rounded-lg hover:bg-gray-200 text-[13px] font-medium cursor-pointer">
=======
              <button onClick={() => setIsPrintPreview(false)} className="w-full px-4 py-2.5 bg-gray-100 text-text-main rounded-lg hover:bg-gray-200 text-[13px] font-medium cursor-pointer">
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
                关闭
              </button>
            </div>
          </div>
          
          {/* 右侧A4预览区 */}
          <div className="flex-1 overflow-y-auto p-8 flex flex-col items-center" style={{ backgroundColor: '#e5e7eb' }}>
            {/* 分页导航 */}
            <div className="flex items-center gap-4 mb-4 no-print">
              <button onClick={() => setPrintCurrentPage(Math.max(1, printCurrentPage - 1))} disabled={printCurrentPage <= 1}
                className="px-3 py-1.5 bg-white border border-border-main rounded-lg text-[12px] hover:bg-gray-50 disabled:opacity-30 cursor-pointer">
                上一页
              </button>
              <span className="text-[13px] text-text-main" id="print-page-info">
                第 {printCurrentPage} 页 / 共 {(() => {
<<<<<<< HEAD
                  const totalItems = printPreviewItems.length;
                  const itemsPerPage = getPrintItemsPerPage(printPageSize, printShowImages);
=======
                  const totalItems = printCueIds.size;
                  const itemsPerPage = printPageSize === 'A3' ? 24 : printPageSize === 'Letter' ? 16 : 14;
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
                  return Math.max(1, Math.ceil(totalItems / itemsPerPage));
                })()} 页
              </span>
              <button onClick={() => setPrintCurrentPage(printCurrentPage + 1)} 
                disabled={printCurrentPage >= (() => {
<<<<<<< HEAD
                  const totalItems = printPreviewItems.length;
                  const itemsPerPage = getPrintItemsPerPage(printPageSize, printShowImages);
=======
                  const totalItems = printCueIds.size;
                  const itemsPerPage = printPageSize === 'A3' ? 24 : printPageSize === 'Letter' ? 16 : 14;
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
                  return Math.max(1, Math.ceil(totalItems / itemsPerPage));
                })()}
                className="px-3 py-1.5 bg-white border border-border-main rounded-lg text-[12px] hover:bg-gray-50 disabled:opacity-30 cursor-pointer">
                下一页
              </button>
            </div>
            
            {/* A4纸预览 */}
            {(() => {
              const pageSizes = { A4: { w: 595, h: 842 }, A3: { w: 842, h: 1191 }, Letter: { w: 612, h: 792 } };
              const ps = pageSizes[printPageSize];
              const scale = 0.75;
              const displayW = ps.w * scale;
              const displayH = ps.h * scale;
<<<<<<< HEAD
              const showDiscountColumn = printPreviewTotalDiscount > 0 || printPreviewItems.some((item) => item.discount > 0);
              
              const itemsPerPage = getPrintItemsPerPage(printPageSize, printShowImages);
              const bottomTolerance = getPrintBottomTolerance(printShowImages);
              const allItems = printPreviewItems;
              
              const flatItems: Array<PrintPreviewItem> = [];
              const itemsByBrand = new Map<string, PrintPreviewItem[]>();
              allItems.forEach((item) => {
                const existing = itemsByBrand.get(item.brand) || [];
                existing.push(item);
                itemsByBrand.set(item.brand, existing);
              });
              itemsByBrand.forEach((items, brand) => {
                items.forEach((item) => flatItems.push({ ...item, brand }));
=======
              const showDiscountColumn = printTotalDiscount > 0 || Array.from(printCueIds).some((id) => (printDiscountRate + (printItemDiscounts[id] || 0)) > 0);
              
              const itemsPerPage = printPageSize === 'A3' ? 24 : printPageSize === 'Letter' ? 16 : 14;
              const allItems = Array.from(printCueIds).map(id => {
                const cue = cues.find(c => c.id === id);
                return cue ? {
                  id,
                  cue,
                  qty: Number(orderItems[id]) || 1,
                  itemDiscount: printItemDiscounts[id] || 0,
                  note: orderNotes[id] || '',
                } : null;
              }).filter(Boolean) as Array<{id: string; cue: Cue; qty: number; itemDiscount: number; note: string}>;
              
              const flatItems: Array<{id: string; cue: Cue; qty: number; itemDiscount: number; brand: string; note: string}> = [];
              const itemsByBrand = new Map<string, Array<{id: string; cue: Cue; qty: number; itemDiscount: number; note: string}>>();
              allItems.forEach(item => {
                const brand = item.cue.brandId ? brands.find(b => b.id === item.cue.brandId)?.name || '未分类' : '未分类';
                const existing = itemsByBrand.get(brand) || [];
                existing.push(item);
                itemsByBrand.set(brand, existing);
              });
              itemsByBrand.forEach((items, brand) => {
                items.forEach(item => flatItems.push({ ...item, brand }));
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
              });
              
              const pages: Array<{ items: typeof flatItems, isLast: boolean }> = [];
              for (let i = 0; i < flatItems.length; i += itemsPerPage) {
                const pageItems = flatItems.slice(i, i + itemsPerPage);
                pages.push({ items: pageItems, isLast: i + itemsPerPage >= flatItems.length });
              }
              if (pages.length === 0) pages.push({ items: [], isLast: true });
              
              const totalPages = pages.length;
              const currentPage = Math.min(printCurrentPage, totalPages);
              const pageData = pages[currentPage - 1];
<<<<<<< HEAD
              const finalTotal = printPreviewFinalTotal;
              const printableImageWidth = Math.min(printImageWidth * 2, 168);
              const gridTemplateColumns = printShowImages
                ? `${printableImageWidth}px minmax(0, 1fr) 58px 68px ${showDiscountColumn ? '52px ' : ''}82px`
                : `minmax(0, 1fr) 58px 68px ${showDiscountColumn ? '52px ' : ''}82px`;
              
              return (
                <div className="bg-white shadow-2xl relative" style={{ width: displayW, minHeight: displayH, padding: '22px 24px 24px', paddingBottom: `${bottomTolerance}px`, fontSize: '10px', fontFamily: 'SimSun, serif' }}>
                  {/* 页面标题 */}
                  <div className="text-center" style={{ marginBottom: '8px', borderBottom: '1px solid #bbb', paddingBottom: '6px' }}>
                    <div style={{ fontSize: '16px', fontWeight: 'bold' }}>{printPreviewTitle}</div>
                    <div style={{ fontSize: '9px', color: '#888', marginTop: '3px' }}>
                      日期：{new Date(printPreviewDate).toLocaleDateString('zh-CN')}
                    </div>
                  </div>
                  {/* 表格 - 卡片式布局 */}
                  <div style={{ display: 'flex', width: '100%', flexDirection: 'column', gap: '2px' }}>
                    {/* 表头 */}
                    <div style={{ display: 'grid', gridTemplateColumns, borderBottom: '1px solid #999', paddingBottom: '3px', fontWeight: 'bold', fontSize: '9px', color: '#333', alignItems: 'end' }}>
=======
              
              const grandTotal = allItems.reduce((sum, { cue, qty, itemDiscount }) => {
                return sum + (Number(cue.price) || 0) * qty * (1 - (printDiscountRate + itemDiscount) / 100);
              }, 0);
              const finalTotal = grandTotal * (1 - printTotalDiscount / 100);
              const gridTemplateColumns = printShowImages
                ? `${printImageWidth * 2}px 92px 58px 68px ${showDiscountColumn ? '52px ' : ''}82px`
                : `92px 58px 68px ${showDiscountColumn ? '52px ' : ''}82px`;
              
              return (
                <div className="bg-white shadow-2xl relative" style={{ width: displayW, minHeight: displayH, padding: '30px', fontSize: '10px', fontFamily: 'SimSun, serif' }}>
                  {/* 页面标题 */}
                  <div className="text-center" style={{ marginBottom: '12px', borderBottom: '1px solid #bbb', paddingBottom: '8px' }}>
                    <div style={{ fontSize: '16px', fontWeight: 'bold' }}>{printBuyerName || '客户'}订货单</div>
                    <div style={{ fontSize: '9px', color: '#888', marginTop: '3px' }}>
                      日期：{new Date().toLocaleDateString('zh-CN')}
                    </div>
                  </div>
                  {/* 表格 - 卡片式布局 */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {/* 表头 */}
                    <div style={{ display: 'grid', gridTemplateColumns, borderBottom: '1px solid #999', paddingBottom: '4px', fontWeight: 'bold', fontSize: '9px', color: '#333', alignItems: 'end' }}>
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
                      {printShowImages && <div style={{ textAlign: 'center' }}>图片</div>}
                      <div style={{ textAlign: 'center' }}>型号</div>
                      <div style={{ textAlign: 'center' }}>数量</div>
                      <div style={{ textAlign: 'right' }}>单价</div>
                      {showDiscountColumn && <div style={{ textAlign: 'center' }}>折扣</div>}
                      <div style={{ textAlign: 'right' }}>小计</div>
                    </div>
                    {/* 数据行 */}
<<<<<<< HEAD
                    {pageData?.items.map((item) => {
                      const subTotal = item.price * item.quantity * (1 - item.discount / 100);
                      const isSelected = printSelectedItemId === item.id;
                      const imgW = printableImageWidth;
                      return (
                        <div key={item.id} style={{ 
                          display: 'grid', 
                          gridTemplateColumns,
                          borderBottom: '1px solid #eee', 
                          padding: '4px 0',
=======
                    {pageData?.items.map(({ id, cue, qty, itemDiscount, brand, note }) => {
                      const totalDiscount = printDiscountRate + itemDiscount;
                      const subTotal = (Number(cue.price) || 0) * qty * (1 - totalDiscount / 100);
                      const isSelected = printSelectedItemId === id;
                      const imgW = printImageWidth * 2;
                      return (
                        <div key={id} style={{ 
                          display: 'grid', 
                          gridTemplateColumns,
                          borderBottom: '1px solid #eee', 
                          padding: '6px 0',
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
                          alignItems: 'start',
                          background: isSelected ? '#f0f7ff' : 'transparent'
                        }}>
                          {printShowImages && (
<<<<<<< HEAD
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
                              {item.imageUrl ? (
                                <img src={item.imageUrl} style={{ width: imgW, maxHeight: imgW * 0.68, objectFit: 'contain' }} />
=======
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                              {cue.imageUrl ? (
                                <img src={cue.imageUrl} style={{ width: imgW, maxHeight: imgW * 0.68, objectFit: 'contain' }} />
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
                              ) : (
                                <div style={{ width: imgW, height: imgW * 0.48, background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ccc', fontSize: '8px' }}>无图</div>
                              )}
                              <div style={{ width: '100%', textAlign: 'left' }}>
<<<<<<< HEAD
                                <div style={{ fontSize: '8px', color: '#888' }}>{item.brand}</div>
                                <div style={{ fontWeight: 500 }}>{item.name || item.model}</div>
                                {item.note && <div style={{ fontSize: '8px', color: '#666', marginTop: '1px' }}>备注：{item.note}</div>}
                              </div>
                            </div>
                          )}
                          <div style={{ textAlign: 'center', color: '#555' }}>{item.model}</div>
                          <div style={{ textAlign: 'center' }}>{item.quantity}</div>
                          <div style={{ textAlign: 'right' }}>￥{item.price.toFixed(2)}</div>
                          {showDiscountColumn && <div style={{ textAlign: 'center' }}>{item.discount > 0 ? `${item.discount}%` : '-'}</div>}
=======
                                <div style={{ fontSize: '8px', color: '#888' }}>{brand}</div>
                                <div style={{ fontWeight: 500 }}>{cue.name || cue.model}</div>
                                {note && <div style={{ fontSize: '8px', color: '#666', marginTop: '2px' }}>备注：{note}</div>}
                              </div>
                            </div>
                          )}
                          <div style={{ textAlign: 'center', color: '#555' }}>{cue.model}</div>
                          <div style={{ textAlign: 'center' }}>{qty}</div>
                          <div style={{ textAlign: 'right' }}>￥{(Number(cue.price) || 0).toFixed(2)}</div>
                          {showDiscountColumn && <div style={{ textAlign: 'center' }}>{totalDiscount > 0 ? `${totalDiscount}%` : '-'}</div>}
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
                          <div style={{ textAlign: 'right', fontWeight: 500 }}>￥{subTotal.toFixed(2)}</div>
                        </div>
                      );
                    })}
                    {/* 合计行 */}
                    {pageData?.isLast && (
<<<<<<< HEAD
                      <div style={{ display: 'grid', gridTemplateColumns, borderTop: '1px solid #999', paddingTop: '4px', fontWeight: 'bold', fontSize: '11px' }}>
                        {printShowImages && <div></div>}
                        <div style={{ textAlign: 'right' }}>合计</div>
                        <div style={{ textAlign: 'center' }}>{printPreviewTotalQuantity}</div>
                        <div></div>
                        {showDiscountColumn && <div style={{ textAlign: 'center' }}>{printPreviewTotalDiscount > 0 ? `${printPreviewTotalDiscount}%` : ''}</div>}
=======
                      <div style={{ display: 'grid', gridTemplateColumns, borderTop: '1px solid #999', paddingTop: '6px', fontWeight: 'bold', fontSize: '11px' }}>
                        {printShowImages && <div></div>}
                        <div style={{ textAlign: 'right' }}>合计</div>
                        <div style={{ textAlign: 'center' }}>{totalQuantity}</div>
                        <div></div>
                        {showDiscountColumn && <div style={{ textAlign: 'center' }}>{printTotalDiscount > 0 ? `${printTotalDiscount}%` : ''}</div>}
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
                        <div style={{ textAlign: 'right', color: '#2563eb' }}>￥{finalTotal.toFixed(2)}</div>
                      </div>
                    )}
                  </div>
                  {/* 应付金额 */}
                  {pageData?.isLast && (
<<<<<<< HEAD
                    <div style={{ marginTop: '8px', paddingTop: '4px', borderTop: '1px solid #ccc', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '12px', fontSize: '12px', fontWeight: 'bold' }}>
=======
                    <div style={{ marginTop: '10px', paddingTop: '6px', borderTop: '1px solid #ccc', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '14px', fontSize: '12px', fontWeight: 'bold' }}>
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
                      {printShowStamp && printStampImage && (
                        <img src={printStampImage} style={{ width: 78, height: 78, objectFit: 'contain', opacity: 0.82 }} />
                      )}
                      <div style={{ textAlign: 'right' }}>
                        应付金额：<span style={{ color: '#2563eb', fontSize: '14px' }}>￥{finalTotal.toFixed(2)}</span>
                      </div>
                    </div>
                  )}
                  {/* 页脚 */}
<<<<<<< HEAD
                  <div style={{ position: 'absolute', bottom: '10px', left: '24px', right: '24px', textAlign: 'center', fontSize: '8px', color: '#bbb' }}>
=======
                  <div style={{ position: 'absolute', bottom: '12px', left: '30px', right: '30px', textAlign: 'center', fontSize: '8px', color: '#bbb' }}>
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
                    第 {currentPage} 页 / 共 {totalPages} 页 | TIAN MST
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
<<<<<<< HEAD
      <AnimatePresence>
        {pendingPrintOrder && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
              onClick={() => setPendingPrintOrder(null)}
            />
            <motion.div
              initial={{ scale: 0.96, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 12 }}
              className="relative w-full max-w-md rounded-2xl border border-border-main bg-white p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-text-main">选择打印单据</h3>
                <button onClick={() => setPendingPrintOrder(null)} className="rounded-full p-2 hover:bg-gray-100">
                  <X className="w-4 h-4 text-text-muted" />
                </button>
              </div>
              <p className="mt-3 text-[13px] text-text-muted">
                将沿用首次建单时间：{new Date(pendingPrintOrder.createdAt).toLocaleString('zh-CN')}
              </p>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <Button variant="secondary" className="justify-center py-3 text-[13px]" onClick={() => handleConfirmOrderPrint('sale')}>
                  <Printer className="w-4 h-4" /> 售卖单
                </Button>
                <Button className="justify-center py-3 text-[13px]" onClick={() => handleConfirmOrderPrint('outbound')}>
                  <Printer className="w-4 h-4" /> 出库单
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
=======
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
      <ImageEditorModal
        open={!!editingImageCue}
        imageUrl={editingImageCue?.imageUrl || ''}
        title={editingImageCue ? `${editingImageCue.name || editingImageCue.model || '货品图片'} 图片编辑` : '图片编辑'}
        isSaving={isSavingEditedImage}
        onClose={() => setEditingImageCueId(null)}
        onSave={handleSaveEditedImage}
      />
      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        
        .excel-grid th {
          position: relative;
          user-select: none;
        }
        
        .excel-grid th.resize-x {
          resize: horizontal;
          overflow: hidden;
        }
        
        .excel-grid th::after {
          content: '';
          position: absolute;
          right: 0;
          top: 0;
          bottom: 0;
          width: 2px;
          background: #e2e8f0;
          cursor: col-resize;
          opacity: 0;
          transition: opacity 0.2s;
        }
        
        .excel-grid th:hover::after {
          opacity: 1;
        }
        
        @media print {
          aside, header, .order-bar-theme, .no-print, .btn-theme { display: none !important; }
          .print-panel { position: static !important; width: 100% !important; height: auto !important; overflow: visible !important; box-shadow: none !important; border: none !important; }
          .print-panel .print-hidden { display: none !important; }
          .print-panel .excel-grid { border: 1px solid #e2e8f0; width: 100%; box-shadow: none; }
          .print-panel img { width: auto !important; height: auto !important; max-width: 100% !important; object-fit: contain !important; }
          .print-panel .border-b { border-bottom: none !important; }
          .print-panel .border-t { border-top: none !important; }
          .print-panel .border { border: none !important; }
        }
      `}</style>
    </div>
  );
}





