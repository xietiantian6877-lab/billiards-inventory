import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Edit2, Loader2, MessageSquareText, X } from 'lucide-react';

import type { Cue } from '../../types';
import { cn } from '../../lib/cn';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

const BASE_ROW_HEIGHT = 72;
const OVERSCAN = 8;
const ROW_VERTICAL_CHROME = 14;
const MAX_ROW_IMAGE_WIDTH = 240;
const BOARD_HORIZONTAL_PADDING = 24;

type ColumnKey = 'image' | 'name' | 'model' | 'tipDiameter' | 'stock' | 'alert' | 'price' | 'actions';

interface LiveBoardProps {
  rows: Cue[];
  visibleCount: number;
  totalCount: number;
  cueMap: Map<string, Cue>;
  selectedCueIds: Set<string>;
  orderItems: Record<string, number>;
  orderNotes: Record<string, string>;
  rowEdits: Record<string, Partial<Cue>>;
  editingRowId: string | null;
  isTableEditMode: boolean;
  isSavingAllEdits: boolean;
  isAdminMode: boolean;
  showSelectionSidebar: boolean;
  noteDraftId: string | null;
  noteDraftValue: string;
  getColumnWidth: (colKey: string) => number;
  onResizeStart: (colKey: string, e: React.MouseEvent, startFromWidth?: number) => void;
  onApplySelection: (next: Set<string>) => void;
  onToggleCue: (id: string) => void;
  onClearSelection: () => void;
  onUpdateQuantity: (id: string, qty: number) => void;
  onSelectAll: () => void;
  onInvertSelection: () => void;
  onBulkDelete: () => void;
  onStartTableEdit: () => void;
  onSaveAllRowEdits: () => void;
  onCancelTableEdit: () => void;
  onEditRow: (cue: Cue) => void;
  onSaveRowEdits: (id: string) => void;
  onCancelRowEdit: () => void;
  onRowFieldChange: (id: string, key: keyof Cue, value: any) => void;
  onRowImageUpload: (id: string, file: File) => void;
  onImageOpen: (cue: Cue) => void;
  onUndoLastAdd: () => void;
  onStartNoteEdit: (cueId: string) => void;
  onNoteDraftChange: (value: string) => void;
  onConfirmNote: (cueId: string) => void;
}

interface DragSelectionState {
  baseSelection: Set<string>;
  currentIndex: number;
  mode: 'add' | 'remove';
  startIndex: number;
}

interface SelectionBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

function isInteractiveTarget(target: EventTarget | null) {
  return target instanceof HTMLElement
    && !!target.closest('input, button, select, textarea, label, a, [data-no-row-select="true"]');
}

function getStockColor(stock: number) {
  if (stock > 10) return '#14b8a6';
  if (stock > 3) return '#f59e0b';
  return '#ef4444';
}

function getAlertMeta(stock: number) {
  if (stock > 10) return { label: '充足', className: 'text-emerald-700 border-emerald-200 bg-emerald-50' };
  if (stock > 0) return { label: '低库存', className: 'text-amber-700 border-amber-200 bg-amber-50' };
  return { label: '无货', className: 'text-red-700 border-red-200 bg-red-50' };
}

function formatPrice(price: number | undefined) {
  if (price == null || price === 0) return '未指定';
  return Number(price).toLocaleString('zh-CN', { minimumFractionDigits: 2 });
}

function fitColumnsToViewport(widths: number[], availableWidth: number, minWidths: number[]) {
  const safeWidths = widths.map((width, index) => Math.max(minWidths[index] ?? 80, width));
  if (!Number.isFinite(availableWidth) || availableWidth <= 0) return safeWidths;

  const totalWidth = safeWidths.reduce((sum, width) => sum + width, 0);
  if (Math.abs(totalWidth - availableWidth) <= 1) return safeWidths;

  if (totalWidth < availableWidth) {
    const extra = availableWidth - totalWidth;
    const growBy = extra / safeWidths.length;
    const grown = safeWidths.map((width, index) => (
      index === safeWidths.length - 1 ? width : Math.round(width + growBy)
    ));
    const used = grown.slice(0, -1).reduce((sum, width) => sum + width, 0);
    grown[grown.length - 1] = Math.max(minWidths[grown.length - 1] ?? 80, availableWidth - used);
    return grown;
  }

  let overflow = totalWidth - availableWidth;
  const nextWidths = [...safeWidths];
  const shrinkable = nextWidths.map((width, index) => width - (minWidths[index] ?? 80));
  const totalShrinkable = shrinkable.reduce((sum, width) => sum + Math.max(0, width), 0);

  if (totalShrinkable <= 0) return safeWidths;

  nextWidths.forEach((width, index) => {
    const currentMin = minWidths[index] ?? 80;
    const currentShrinkable = Math.max(0, width - currentMin);
    if (currentShrinkable <= 0) return;
    const reduction = index === nextWidths.length - 1
      ? overflow
      : Math.min(currentShrinkable, Math.round((currentShrinkable / totalShrinkable) * (totalWidth - availableWidth)));
    nextWidths[index] = Math.max(currentMin, width - reduction);
    overflow -= reduction;
  });

  if (overflow > 0) {
    for (let index = nextWidths.length - 1; index >= 0 && overflow > 0; index -= 1) {
      const currentMin = minWidths[index] ?? 80;
      const currentShrinkable = Math.max(0, nextWidths[index] - currentMin);
      if (currentShrinkable <= 0) continue;
      const reduction = Math.min(currentShrinkable, overflow);
      nextWidths[index] -= reduction;
      overflow -= reduction;
    }
  }

  return nextWidths;
}

const LiveBoardRow = memo(function LiveBoardRow({
  cue,
  cueIndex,
  editingRowId,
  getColumnWidth,
  gridTemplateColumns,
  isSelected,
  isTableEditMode,
  onCancelRowEdit,
  onEditRow,
  onImageOpen,
  onRowFieldChange,
  onRowImageUpload,
  onSaveRowEdits,
  onToggleCue,
  rowEdits,
  rowHeight,
  rowImageHeight,
  rowImageWidth,
  rowScale,
  showActionColumn,
  onRowMouseDown,
}: {
  cue: Cue;
  cueIndex: number;
  editingRowId: string | null;
  getColumnWidth: (colKey: string) => number;
  gridTemplateColumns: string;
  isSelected: boolean;
  isTableEditMode: boolean;
  onCancelRowEdit: () => void;
  onEditRow: (cue: Cue) => void;
  onImageOpen: (cue: Cue) => void;
  onRowFieldChange: (id: string, key: keyof Cue, value: any) => void;
  onRowImageUpload: (id: string, file: File) => void;
  onSaveRowEdits: (id: string) => void;
  onToggleCue: (id: string) => void;
  rowEdits: Record<string, Partial<Cue>>;
  rowHeight: number;
  rowImageHeight: number;
  rowImageWidth: number;
  rowScale: number;
  showActionColumn: boolean;
  onRowMouseDown: (cue: Cue, rowIndex: number, e: React.MouseEvent<HTMLDivElement>) => void;
}) {
  const isEditingThisRow = editingRowId === cue.id || isTableEditMode;
  const currentImageUrl = isEditingThisRow
    ? (rowEdits[cue.id]?.imageUrl || cue.imageUrl || '')
    : (cue.imageUrl || '');
  const alertMeta = getAlertMeta(cue.stock || 0);

  return (
    <div
      data-live-board-row-index={cueIndex}
      className="box-border select-none px-0 py-1.5"
      style={!isEditingThisRow ? { height: rowHeight } : undefined}
      onMouseDown={(e) => onRowMouseDown(cue, cueIndex, e)}
    >
        <div
          className={cn(
          'grid h-full rounded-[12px] border border-slate-200 text-[12px] transition-colors',
          isSelected ? 'border-[#b7ccf9] bg-[#dce9ff]' : 'bg-white hover:bg-slate-50/80',
        )}
        style={{ gridTemplateColumns }}
      >
        <div className="flex min-w-0 items-center overflow-hidden border-r border-slate-200 px-3 py-2.5">
          <button
            type="button"
            className="flex h-full w-full max-w-full select-none items-center justify-center overflow-hidden bg-white"
            style={{ maxWidth: rowImageWidth, height: rowImageHeight }}
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => {
              e.stopPropagation();
              onImageOpen(cue);
            }}
            data-no-row-select="true"
          >
            {currentImageUrl ? (
              <img
                src={currentImageUrl}
                alt={cue.name || cue.model}
                className="pointer-events-none max-h-full max-w-full select-none object-contain"
                draggable={false}
                onDragStart={(e) => e.preventDefault()}
                referrerPolicy="no-referrer"
              />
            ) : (
              <span className="text-[11px] text-text-muted">无图片</span>
            )}
          </button>
        </div>

        <div className="min-w-0 overflow-hidden border-r border-slate-200 px-3 py-2.5">
          {isEditingThisRow ? (
            <Input
              value={rowEdits[cue.id]?.name || cue.name || ''}
              onChange={(e) => onRowFieldChange(cue.id, 'name', e.target.value)}
              data-no-row-select="true"
            />
          ) : (
            <div className="select-none break-words font-semibold leading-6 text-text-main">{cue.name || '未命名货品'}</div>
          )}
        </div>

        <div className="min-w-0 overflow-hidden border-r border-slate-200 px-3 py-2.5">
          {isEditingThisRow ? (
            <div className="space-y-2" data-no-row-select="true">
              <Input
                value={rowEdits[cue.id]?.model || cue.model || ''}
                onChange={(e) => onRowFieldChange(cue.id, 'model', e.target.value)}
                placeholder="型号"
              />
              <Input
                value={rowEdits[cue.id]?.style || cue.style || ''}
                onChange={(e) => onRowFieldChange(cue.id, 'style', e.target.value)}
                placeholder="款式"
              />
            </div>
          ) : (
            <div className="space-y-1 select-none overflow-hidden">
              <div className="break-words leading-5 text-text-main">{cue.model || '-'}</div>
              <div className="break-words text-[11px] leading-5 text-text-muted">{cue.style || '-'}</div>
            </div>
          )}
        </div>

        <div className="min-w-0 overflow-hidden border-r border-slate-200 px-3 py-2.5">
          {isEditingThisRow ? (
            <Input
              value={rowEdits[cue.id]?.tipDiameter || cue.tipDiameter || ''}
              onChange={(e) => onRowFieldChange(cue.id, 'tipDiameter', e.target.value)}
              placeholder="杆头直径"
              data-no-row-select="true"
            />
          ) : (
            <div className="select-none leading-6 text-text-main">{cue.tipDiameter || '-'}</div>
          )}
        </div>

        <div className="min-w-0 overflow-hidden border-r border-slate-200 px-3 py-2.5">
          {isEditingThisRow ? (
            <Input
              type="number"
              min={0}
              value={rowEdits[cue.id]?.stock ?? cue.stock ?? ''}
              onChange={(e) => onRowFieldChange(cue.id, 'stock', Number(e.target.value))}
              data-no-row-select="true"
            />
          ) : (
            <div className="flex min-w-0 select-none items-center justify-center gap-2">
              <div className="h-2 w-14 overflow-hidden bg-[#e2e8f0]">
                <div
                  className="h-full"
                  style={{
                    width: `${Math.max(Math.min((cue.stock || 0) * 5, 100), 2)}%`,
                    backgroundColor: getStockColor(cue.stock || 0),
                  }}
                />
              </div>
              <span className="font-mono text-[11px]">{cue.stock ?? 0}</span>
            </div>
          )}
        </div>

        <div className="flex min-w-0 items-center justify-center overflow-hidden border-r border-slate-200 px-3 py-2.5">
          <span className={cn('inline-flex select-none rounded-md border px-2 py-0.5 text-[11px]', alertMeta.className)}>
            {alertMeta.label}
          </span>
        </div>

        <div className="min-w-0 overflow-hidden border-r border-slate-200 px-3 py-2.5 font-mono text-center">
          {isEditingThisRow ? (
            <Input
              type="number"
              min={0}
              value={rowEdits[cue.id]?.price ?? cue.price ?? 0}
              onChange={(e) => onRowFieldChange(cue.id, 'price', Number(e.target.value))}
              data-no-row-select="true"
            />
          ) : (
            formatPrice(cue.price)
          )}
        </div>

        {showActionColumn && (
          <div className="flex min-w-0 items-center justify-center overflow-hidden px-2 py-2.5" data-no-row-select="true">
            {editingRowId === cue.id ? (
              <div className="flex w-full max-w-[76px] flex-col gap-2">
                <Button type="button" variant="primary" className="w-full justify-center px-2 py-1 text-[12px]" onClick={() => onSaveRowEdits(cue.id)}>
                  保存
                </Button>
                <Button type="button" variant="ghost" className="w-full justify-center px-2 py-1 text-[12px]" onClick={onCancelRowEdit}>
                  取消
                </Button>
              </div>
            ) : (
              <button
                className="inline-flex w-full max-w-[76px] items-center justify-center rounded-md border border-blue-200 bg-blue-50 px-1 py-0.5 text-[10px] font-medium text-primary transition hover:bg-blue-100"
                onClick={() => onEditRow(cue)}
              >
                编辑
              </button>
            )}
          </div>
        )}

        {isEditingThisRow && (
          <div className="col-span-full border-t border-slate-200 bg-slate-50 px-3 py-3" data-no-row-select="true">
            <div className="flex flex-wrap items-center gap-3">
              <Input
                value={currentImageUrl}
                placeholder="图片链接"
                onChange={(e) => onRowFieldChange(cue.id, 'imageUrl', e.target.value)}
                className="max-w-[280px]"
              />
              <label className="inline-flex cursor-pointer items-center gap-2 text-[11px] text-primary underline">
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onRowImageUpload(cue.id, file);
                  }}
                />
                上传图片
              </label>
              {!isTableEditMode && (
                <button
                  type="button"
                  className="text-[11px] text-text-muted hover:text-primary"
                  onClick={() => onToggleCue(cue.id)}
                >
                  {isSelected ? '取消选择' : '加入已选'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

function SelectedCueCard({
  cue,
  isNoteEditing,
  noteValue,
  noteDraftValue,
  quantity,
  onConfirmNote,
  onImageOpen,
  onNoteDraftChange,
  onStartNoteEdit,
  onToggleCue,
  onUpdateQuantity,
}: {
  cue: Cue;
  isNoteEditing: boolean;
  noteValue: string;
  noteDraftValue: string;
  quantity: number;
  onConfirmNote: (cueId: string) => void;
  onImageOpen: (cue: Cue) => void;
  onNoteDraftChange: (value: string) => void;
  onStartNoteEdit: (cueId: string) => void;
  onToggleCue: (cueId: string) => void;
  onUpdateQuantity: (cueId: string, qty: number) => void;
}) {
  return (
    <div className="px-4 py-3">
      <div className="select-none overflow-hidden rounded-[14px] border border-slate-200 bg-white px-4 py-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="break-words text-[14px] font-semibold leading-5 text-text-main">{cue.name || cue.model || '未命名货品'}</div>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-1 text-[11px] text-text-muted hover:text-danger"
            onClick={() => onToggleCue(cue.id)}
          >
            <X className="h-3.5 w-3.5" />
            移除
          </button>
        </div>

        <div className="mt-2 grid min-w-0 grid-cols-[1fr_96px] gap-3">
          <div className="min-w-0 overflow-hidden">
            <div className="flex h-[76px] items-center justify-start overflow-hidden bg-white">
              <button
                type="button"
                className="flex h-full w-full max-w-full select-none items-center justify-start overflow-hidden"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onImageOpen(cue)}
              >
                {cue.imageUrl ? (
                  <img
                    src={cue.imageUrl}
                    alt={cue.name || cue.model}
                    className="pointer-events-none max-h-full max-w-full select-none object-contain object-left"
                    draggable={false}
                    onDragStart={(e) => e.preventDefault()}
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="text-[11px] text-text-muted">无图</span>
                )}
              </button>
            </div>

            <div className="mt-1 min-h-[48px] space-y-1 text-[11px] leading-4 text-text-muted">
              <div className="min-h-[16px]">型号：{cue.model || '-'}</div>
              <div className="min-h-[16px]">款式：{cue.style || '-'}</div>
              <div className="min-h-[16px]">杆头直径：{cue.tipDiameter || '-'}</div>
            </div>

            <div className="mt-1 text-[13px] font-medium leading-5 text-text-main">
              {formatPrice(cue.price)}
            </div>

            {!isNoteEditing && noteValue && (
              <div className="mt-0.5 break-words text-[12px] leading-5 text-text-muted">
                备注：{noteValue}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => onUpdateQuantity(cue.id, Math.max(1, Number(e.currentTarget.value) || 1))}
              className="h-10 w-full text-center text-[16px] font-semibold"
              data-no-row-select="true"
            />
            <button
              type="button"
              className="inline-flex h-10 items-center justify-center gap-1 border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] text-text-main hover:bg-slate-100"
              onClick={() => (isNoteEditing ? onConfirmNote(cue.id) : onStartNoteEdit(cue.id))}
            >
              <MessageSquareText className="h-3.5 w-3.5" />
              {isNoteEditing ? '确定' : '备注'}
            </button>
          </div>
        </div>

        {isNoteEditing && (
          <div className="mt-3">
            <textarea
              value={noteDraftValue}
              onChange={(e) => onNoteDraftChange(e.target.value)}
              rows={3}
              className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-[12px] text-text-main outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
              placeholder="输入备注后点击确定"
            />
          </div>
        )}

      </div>
    </div>
  );
}

export function LiveBoard({
  rows,
  visibleCount,
  totalCount,
  cueMap,
  selectedCueIds,
  orderItems,
  orderNotes,
  rowEdits,
  editingRowId,
  isTableEditMode,
  isSavingAllEdits,
  isAdminMode,
  showSelectionSidebar,
  noteDraftId,
  noteDraftValue,
  getColumnWidth,
  onResizeStart,
  onApplySelection,
  onToggleCue,
  onClearSelection,
  onUpdateQuantity,
  onSelectAll,
  onInvertSelection,
  onBulkDelete,
  onStartTableEdit,
  onSaveAllRowEdits,
  onCancelTableEdit,
  onEditRow,
  onSaveRowEdits,
  onCancelRowEdit,
  onRowFieldChange,
  onRowImageUpload,
  onImageOpen,
  onUndoLastAdd,
  onStartNoteEdit,
  onNoteDraftChange,
  onConfirmNote,
}: LiveBoardProps) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const selectionSidebarRef = useRef<HTMLElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const dragSelectionRef = useRef<DragSelectionState | null>(null);
  const pendingSelectionRef = useRef<Set<string> | null>(null);
  const [viewportWidth, setViewportWidth] = useState(0);
  const showActionColumn = isAdminMode && !isTableEditMode;
  const virtualizationEnabled = !isTableEditMode && editingRowId === null;

  const [scrollState, setScrollState] = useState({ top: 0, height: 0 });
  const [pendingSelection, setPendingSelection] = useState<Set<string> | null>(null);
  const [selectionBox, setSelectionBox] = useState<SelectionBox | null>(null);
  const [selectionOverlayVisible, setSelectionOverlayVisible] = useState(false);
  const [rowScale, setRowScale] = useState(1);

  const columnWidths = {
    image: getColumnWidth('image'),
    name: getColumnWidth('name'),
    model: getColumnWidth('model'),
    tipDiameter: getColumnWidth('tipDiameter'),
    stock: getColumnWidth('stock'),
    alert: getColumnWidth('alert'),
    price: getColumnWidth('price'),
    actions: getColumnWidth('actions'),
  };

  const responsiveColumnWidths = {
    image: showSelectionSidebar ? Math.max(columnWidths.image, 176) : columnWidths.image,
    name: showSelectionSidebar ? Math.min(Math.max(columnWidths.name, 154), 170) : columnWidths.name,
    model: showSelectionSidebar ? Math.min(Math.max(columnWidths.model, 162), 176) : columnWidths.model,
    tipDiameter: showSelectionSidebar ? Math.min(Math.max(columnWidths.tipDiameter, 90), 100) : columnWidths.tipDiameter,
    stock: showSelectionSidebar ? Math.min(Math.max(columnWidths.stock, 114), 126) : columnWidths.stock,
    alert: showSelectionSidebar ? Math.min(Math.max(columnWidths.alert, 84), 94) : columnWidths.alert,
    price: showSelectionSidebar ? Math.min(Math.max(columnWidths.price, 98), 112) : columnWidths.price,
    actions: columnWidths.actions,
  };

  const fittedColumnWidths = fitColumnsToViewport(
    [
      responsiveColumnWidths.image,
      responsiveColumnWidths.name,
      responsiveColumnWidths.model,
      responsiveColumnWidths.tipDiameter,
      responsiveColumnWidths.stock,
      responsiveColumnWidths.alert,
      responsiveColumnWidths.price,
      ...(showActionColumn ? [responsiveColumnWidths.actions] : []),
    ],
    viewportWidth,
    showSelectionSidebar
      ? [
          144,
          100,
          112,
          70,
          92,
          68,
          90,
          ...(showActionColumn ? [92] : []),
        ]
      : [
          96,
          160,
          170,
          110,
          140,
          110,
          110,
          ...(showActionColumn ? [96] : []),
        ],
  );

  const effectiveRowScale = isTableEditMode ? Math.min(rowScale, 0.88) : rowScale;
  const resolvedImageColumnWidth = fittedColumnWidths[0] ?? responsiveColumnWidths.image;
  const rowImageWidth = Math.min(
    MAX_ROW_IMAGE_WIDTH,
    Math.max(showSelectionSidebar ? 96 : 68, Math.round((resolvedImageColumnWidth - 28) * effectiveRowScale)),
  );
  const rowImageHeight = Math.max(showSelectionSidebar ? 44 : 40, Math.round((showSelectionSidebar ? 46 : 42) * effectiveRowScale));
  const rowHeight = Math.max(
    Math.round(BASE_ROW_HEIGHT * effectiveRowScale),
    rowImageHeight + ROW_VERTICAL_CHROME,
  );

  const gridTemplateColumns = fittedColumnWidths.map((width) => `${width}px`).join(' ');

  const startIndex = virtualizationEnabled
    ? Math.max(0, Math.floor(scrollState.top / rowHeight) - OVERSCAN)
    : 0;
  const endIndex = virtualizationEnabled
    ? Math.min(rows.length, Math.ceil((scrollState.top + scrollState.height) / rowHeight) + OVERSCAN)
    : rows.length;

  const topSpacerHeight = virtualizationEnabled ? startIndex * rowHeight : 0;
  const bottomSpacerHeight = virtualizationEnabled ? Math.max(0, (rows.length - endIndex) * rowHeight) : 0;
  const visibleRows = useMemo(() => rows.slice(startIndex, endIndex), [endIndex, rows, startIndex]);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    let frameId = 0;
    const updateScrollState = () => {
      frameId = 0;
      setScrollState({
        top: container.scrollTop,
        height: container.clientHeight,
      });
    };

    const handleScroll = () => {
      if (frameId) return;
      frameId = window.requestAnimationFrame(updateScrollState);
    };

    const handleWheel = (event: WheelEvent) => {
      if (!event.ctrlKey) return;
      event.preventDefault();
      setRowScale((prev) => {
        const delta = event.deltaY > 0 ? -0.12 : 0.12;
        return Math.min(1.55, Math.max(0.68, Number((prev + delta).toFixed(2))));
      });
    };

    updateScrollState();
    container.addEventListener('scroll', handleScroll, { passive: true });
    container.addEventListener('wheel', handleWheel, { passive: false });

    const resizeObserver = new ResizeObserver(updateScrollState);
    resizeObserver.observe(container);

    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      container.removeEventListener('scroll', handleScroll);
      container.removeEventListener('wheel', handleWheel);
    };
  }, [rowHeight]);

  useEffect(() => {
    const node = outerRef.current;
    if (!node) return;

    const updateWidth = () => {
      const nextWidth = Math.max(0, node.clientWidth - BOARD_HORIZONTAL_PADDING * 2);
      setViewportWidth(nextWidth);
    };

    updateWidth();
    const resizeObserver = new ResizeObserver(updateWidth);
    resizeObserver.observe(node);

    return () => {
      resizeObserver.disconnect();
    };
  }, [showSelectionSidebar]);

  useEffect(() => {
    return () => {
      document.body.style.userSelect = '';
    };
  }, []);

  const applyDragSelection = (state: DragSelectionState, currentIndex: number) => {
    if (state.currentIndex === currentIndex) return;

    const [from, to] = state.startIndex <= currentIndex
      ? [state.startIndex, currentIndex]
      : [currentIndex, state.startIndex];

    const next = new Set(selectedCueIds);
    for (let index = from; index <= to; index += 1) {
      const cueId = rows[index]?.id;
      if (!cueId) continue;
      if (state.mode === 'add') next.add(cueId);
      else next.delete(cueId);
    }

    state.currentIndex = currentIndex;
    setPendingSelection(next);
    pendingSelectionRef.current = next;
  };

  const handleRowMouseDown = (cue: Cue, rowIndex: number, e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0 || isTableEditMode || isInteractiveTarget(e.target)) {
      return;
    }

    e.preventDefault();

    const mode: DragSelectionState['mode'] = selectedCueIds.has(cue.id) ? 'remove' : 'add';
    const state: DragSelectionState = {
      baseSelection: new Set(selectedCueIds),
      currentIndex: -1,
      mode,
      startIndex: rowIndex,
    };

    dragSelectionRef.current = state;
    document.body.style.userSelect = 'none';
    setSelectionOverlayVisible(true);
    const initialSelection = new Set(selectedCueIds);
    setPendingSelection(initialSelection);
    pendingSelectionRef.current = initialSelection;

    const containerRect = outerRef.current?.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;

    const updateSelectionBox = (clientX: number, clientY: number) => {
      if (!containerRect) return;
      const left = Math.min(clientX, startX) - containerRect.left;
      const top = Math.min(clientY, startY) - containerRect.top;
      const width = Math.abs(clientX - startX);
      const height = Math.abs(clientY - startY);
      setSelectionBox({ left, top, width, height });
    };

    updateSelectionBox(startX, startY);
    applyDragSelection(state, rowIndex);

    const handleMove = (moveEvent: MouseEvent) => {
      updateSelectionBox(moveEvent.clientX, moveEvent.clientY);

      const target = document.elementFromPoint(moveEvent.clientX, moveEvent.clientY);
      const rowElement = target instanceof HTMLElement
        ? target.closest<HTMLElement>('[data-live-board-row-index]')
        : null;

      if (!rowElement) return;

      const nextIndex = Number(rowElement.dataset.liveBoardRowIndex);
      if (!Number.isNaN(nextIndex)) {
        applyDragSelection(state, nextIndex);
      }
    };

    const handleUp = () => {
      dragSelectionRef.current = null;
      document.body.style.userSelect = '';
      document.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseup', handleUp);
      setSelectionBox(null);
      setSelectionOverlayVisible(false);
      if (pendingSelectionRef.current) {
        onApplySelection(pendingSelectionRef.current);
      }
      pendingSelectionRef.current = null;
      setPendingSelection(null);
    };

    document.addEventListener('mousemove', handleMove);
    document.addEventListener('mouseup', handleUp);
  };

  const effectiveSelectedIds = pendingSelection ?? selectedCueIds;
  const selectedCueList = Array.from(selectedCueIds)
    .map((id) => cueMap.get(id))
    .filter(Boolean) as Cue[];

  return (
    <div className="flex h-full min-h-0 gap-4">
      {showSelectionSidebar && selectedCueIds.size > 0 && (
        <aside ref={selectionSidebarRef} className="flex h-full min-h-0 w-[340px] shrink-0 flex-col border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <div>
              <h3 className="text-base font-semibold text-text-main">已选货品</h3>
              <div className="mt-1 text-[12px] text-text-muted">
                已选择 {selectedCueIds.size} / {totalCount} 项
              </div>
            </div>
            <Button variant="ghost" onClick={onClearSelection} className="px-2 py-1 text-[12px]">
              清空
            </Button>
          </div>
          <div className="scroll-thin min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
            {selectedCueList.map((cue) => (
              <SelectedCueCard
                key={cue.id}
                cue={cue}
                isNoteEditing={noteDraftId === cue.id}
                noteValue={orderNotes[cue.id] || ''}
                noteDraftValue={noteDraftId === cue.id ? noteDraftValue : (orderNotes[cue.id] || '')}
                quantity={orderItems[cue.id] || 1}
                onConfirmNote={onConfirmNote}
                onImageOpen={onImageOpen}
                onNoteDraftChange={onNoteDraftChange}
                onStartNoteEdit={onStartNoteEdit}
                onToggleCue={onToggleCue}
                onUpdateQuantity={onUpdateQuantity}
              />
            ))}
          </div>
        </aside>
      )}

      <section ref={outerRef} className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-[#f8fafc]">
        <div className="hidden">
          <div className="flex w-full min-w-0 flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="min-w-0 flex-1 space-y-0.5 text-[11px] text-text-muted">
              <div>
                已选择 {effectiveSelectedIds.size} / {visibleCount} 项
              </div>
            </div>
            <div className="ml-auto flex shrink-0 flex-wrap items-center justify-end gap-2">
              <Button variant="secondary" onClick={onUndoLastAdd} disabled={selectedCueIds.size === 0} className="text-[12px]">
                Ctrl+Z 撤销添加
              </Button>
              {isAdminMode && (
                <Button
                  variant={isTableEditMode ? 'primary' : 'secondary'}
                  onClick={isTableEditMode ? onSaveAllRowEdits : onStartTableEdit}
                  disabled={isSavingAllEdits}
                  className="text-[12px]"
                >
                  {isSavingAllEdits ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Edit2 className="h-3.5 w-3.5" />}
                  {isTableEditMode ? '保存全部' : '编辑'}
                </Button>
              )}
              {isAdminMode && isTableEditMode && (
                <Button variant="ghost" onClick={onCancelTableEdit} className="text-[12px]">
                  取消编辑
                </Button>
              )}
              <Button variant="secondary" onClick={onSelectAll} className="text-[12px]">
                全选
              </Button>
              <Button variant="secondary" onClick={onInvertSelection} className="text-[12px]">
                反选
              </Button>
              {isAdminMode && (
                <Button variant="danger" onClick={onBulkDelete} disabled={selectedCueIds.size === 0} className="text-[12px]">
                  删除
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="min-h-0 min-w-0 flex-1 overflow-hidden">
          <div ref={scrollRef} className="scroll-thin h-full w-full overflow-y-auto overflow-x-hidden bg-[#f8fafc]">
            <div className="min-h-full px-6">
            <div className="sticky top-0 z-10 bg-[#f8fafc] pt-0">
              <div
                className="grid bg-[#f4f6f8] text-[12px] font-semibold text-text-main"
                style={{ gridTemplateColumns }}
              >
              {([
                ['image', '图片'],
                ['name', '货品名称'],
                ['model', '型号/款式'],
                ['tipDiameter', '杆头直径'],
                ['stock', '当前库存'],
                ['alert', '预警状态'],
                ['price', '单价'],
                ...(showActionColumn ? [['actions', '操作']] : []),
              ] as [ColumnKey, string][]).map(([columnKey, label]) => (
                <div key={columnKey} className="relative border-b border-r border-slate-200 bg-[#f8fafc] px-3 py-3 last:border-r-0">
                  {label}
                  <div
                    className="resize-handle"
                    onMouseDown={(e) => onResizeStart(columnKey, e, getColumnWidth(columnKey))}
                  />
                </div>
              ))}
              </div>
            </div>

            {topSpacerHeight > 0 && <div style={{ height: topSpacerHeight }} />}

            {visibleRows.map((cue, visibleIndex) => (
              <LiveBoardRow
                key={cue.id}
                cue={cue}
                cueIndex={startIndex + visibleIndex}
                editingRowId={editingRowId}
                getColumnWidth={getColumnWidth}
                gridTemplateColumns={gridTemplateColumns}
                isSelected={effectiveSelectedIds.has(cue.id)}
                isTableEditMode={isTableEditMode}
                onCancelRowEdit={onCancelRowEdit}
                onEditRow={onEditRow}
                onImageOpen={onImageOpen}
                onRowFieldChange={onRowFieldChange}
                onRowImageUpload={onRowImageUpload}
                onRowMouseDown={handleRowMouseDown}
                onSaveRowEdits={onSaveRowEdits}
                onToggleCue={onToggleCue}
                rowEdits={rowEdits}
                rowHeight={rowHeight}
                rowImageHeight={rowImageHeight}
                rowImageWidth={rowImageWidth}
                rowScale={rowScale}
                showActionColumn={showActionColumn}
              />
            ))}

            {bottomSpacerHeight > 0 && <div style={{ height: bottomSpacerHeight }} />}

            {rows.length === 0 && (
              <div className="py-20 text-center text-[13px] italic text-text-muted">暂无符合条件的货品</div>
            )}
            </div>
          </div>
        </div>

        {selectionBox && (
          <div
            className="pointer-events-none absolute z-20 border border-[#7aa7ff] bg-[#cfe0ff]/35"
            style={selectionBox}
          />
        )}
      </section>
    </div>
  );
}
