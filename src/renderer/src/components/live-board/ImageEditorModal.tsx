import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Crop, RotateCw, X } from 'lucide-react';

import { Button } from '../ui/Button';

interface ImageEditorModalProps {
  imageUrl: string;
  isSaving?: boolean;
  open: boolean;
  title?: string;
  onClose: () => void;
  onSave: (dataUrl: string) => Promise<void> | void;
}

interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

const HANDLE_SIZE = 12;
const MIN_CROP_SIZE = 48;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function ImageEditorModal({
  imageUrl,
  isSaving = false,
  open,
  title,
  onClose,
  onSave,
}: ImageEditorModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const dragStateRef = useRef<{
    mode: 'move' | 'resize';
    startX: number;
    startY: number;
    cropAtStart: CropRect;
    handle: 'nw' | 'ne' | 'sw' | 'se' | null;
  } | null>(null);

  const [rotation, setRotation] = useState(0);
  const [cropRect, setCropRect] = useState<CropRect | null>(null);
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
  const [displaySize, setDisplaySize] = useState({ width: 0, height: 0 });
  const [dragging, setDragging] = useState(false);

  const normalizedRotation = useMemo(() => ((rotation % 360) + 360) % 360, [rotation]);
  const rotatedQuarterTurns = normalizedRotation / 90;
  const workingSize = useMemo(() => (
    rotatedQuarterTurns % 2 === 0
      ? { width: imageSize.width, height: imageSize.height }
      : { width: imageSize.height, height: imageSize.width }
  ), [imageSize.height, imageSize.width, rotatedQuarterTurns]);

  useEffect(() => {
    if (!open) return;

    const image = new Image();
    image.onload = () => {
      imageRef.current = image;
      setRotation(0);
      setImageSize({ width: image.naturalWidth, height: image.naturalHeight });
      setCropRect({
        x: image.naturalWidth * 0.1,
        y: image.naturalHeight * 0.1,
        width: image.naturalWidth * 0.8,
        height: image.naturalHeight * 0.8,
      });
    };
    image.src = imageUrl;
  }, [imageUrl, open]);

  useEffect(() => {
    if (!open || workingSize.width === 0 || workingSize.height === 0) return;
    setCropRect({
      x: workingSize.width * 0.1,
      y: workingSize.height * 0.1,
      width: workingSize.width * 0.8,
      height: workingSize.height * 0.8,
    });
  }, [open, workingSize.height, workingSize.width]);

  useEffect(() => {
    if (!open) return;

    const handleMouseUp = () => {
      dragStateRef.current = null;
      setDragging(false);
    };

    const handleMouseMove = (event: MouseEvent) => {
      const dragState = dragStateRef.current;
      if (!dragState || !cropRect) return;

      const scaleX = workingSize.width / Math.max(displaySize.width, 1);
      const scaleY = workingSize.height / Math.max(displaySize.height, 1);
      const deltaX = (event.clientX - dragState.startX) * scaleX;
      const deltaY = (event.clientY - dragState.startY) * scaleY;

      if (dragState.mode === 'move') {
        const nextWidth = dragState.cropAtStart.width;
        const nextHeight = dragState.cropAtStart.height;
        setCropRect({
          x: clamp(dragState.cropAtStart.x + deltaX, 0, workingSize.width - nextWidth),
          y: clamp(dragState.cropAtStart.y + deltaY, 0, workingSize.height - nextHeight),
          width: nextWidth,
          height: nextHeight,
        });
        return;
      }

      const base = dragState.cropAtStart;
      let next: CropRect = { ...base };
      switch (dragState.handle) {
        case 'nw':
          next = {
            x: clamp(base.x + deltaX, 0, base.x + base.width - MIN_CROP_SIZE),
            y: clamp(base.y + deltaY, 0, base.y + base.height - MIN_CROP_SIZE),
            width: clamp(base.width - deltaX, MIN_CROP_SIZE, workingSize.width),
            height: clamp(base.height - deltaY, MIN_CROP_SIZE, workingSize.height),
          };
          next.width = base.x + base.width - next.x;
          next.height = base.y + base.height - next.y;
          break;
        case 'ne':
          next = {
            x: base.x,
            y: clamp(base.y + deltaY, 0, base.y + base.height - MIN_CROP_SIZE),
            width: clamp(base.width + deltaX, MIN_CROP_SIZE, workingSize.width - base.x),
            height: clamp(base.height - deltaY, MIN_CROP_SIZE, workingSize.height),
          };
          next.height = base.y + base.height - next.y;
          break;
        case 'sw':
          next = {
            x: clamp(base.x + deltaX, 0, base.x + base.width - MIN_CROP_SIZE),
            y: base.y,
            width: clamp(base.width - deltaX, MIN_CROP_SIZE, workingSize.width),
            height: clamp(base.height + deltaY, MIN_CROP_SIZE, workingSize.height - base.y),
          };
          next.width = base.x + base.width - next.x;
          break;
        case 'se':
          next = {
            x: base.x,
            y: base.y,
            width: clamp(base.width + deltaX, MIN_CROP_SIZE, workingSize.width - base.x),
            height: clamp(base.height + deltaY, MIN_CROP_SIZE, workingSize.height - base.y),
          };
          break;
        default:
          return;
      }

      next.x = clamp(next.x, 0, workingSize.width - next.width);
      next.y = clamp(next.y, 0, workingSize.height - next.height);
      setCropRect(next);
    };

    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('mousemove', handleMouseMove);
    return () => {
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mousemove', handleMouseMove);
    };
  }, [cropRect, displaySize.height, displaySize.width, open, workingSize.height, workingSize.width]);

  useEffect(() => {
    if (!open || !canvasRef.current || !imageRef.current) return;

    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    if (!context) return;

    const source = imageRef.current;
    const sourceWidth = source.naturalWidth;
    const sourceHeight = source.naturalHeight;
    const rotatedWidth = rotatedQuarterTurns % 2 === 0 ? sourceWidth : sourceHeight;
    const rotatedHeight = rotatedQuarterTurns % 2 === 0 ? sourceHeight : sourceWidth;

    const maxWidth = 880;
    const maxHeight = 560;
    const scale = Math.min(maxWidth / rotatedWidth, maxHeight / rotatedHeight, 1);
    const width = Math.round(rotatedWidth * scale);
    const height = Math.round(rotatedHeight * scale);

    canvas.width = width;
    canvas.height = height;
    setDisplaySize({ width, height });

    context.clearRect(0, 0, width, height);
    context.save();
    context.translate(width / 2, height / 2);
    context.rotate((normalizedRotation * Math.PI) / 180);

    const drawWidth = (sourceWidth * scale);
    const drawHeight = (sourceHeight * scale);
    context.drawImage(source, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
    context.restore();
  }, [normalizedRotation, open, rotatedQuarterTurns]);

  if (!open) return null;

  const cropStyle = cropRect
    ? {
        left: `${(cropRect.x / workingSize.width) * displaySize.width}px`,
        top: `${(cropRect.y / workingSize.height) * displaySize.height}px`,
        width: `${(cropRect.width / workingSize.width) * displaySize.width}px`,
        height: `${(cropRect.height / workingSize.height) * displaySize.height}px`,
      }
    : undefined;

  const startDrag = (
    event: React.MouseEvent<HTMLDivElement>,
    mode: 'move' | 'resize',
    handle: 'nw' | 'ne' | 'sw' | 'se' | null = null,
  ) => {
    if (!cropRect) return;
    event.preventDefault();
    event.stopPropagation();
    dragStateRef.current = {
      mode,
      startX: event.clientX,
      startY: event.clientY,
      cropAtStart: cropRect,
      handle,
    };
    setDragging(true);
  };

  const handleApplySave = async () => {
    if (!canvasRef.current || !imageRef.current || !cropRect) return;

    const source = imageRef.current;
    const workingCanvas = document.createElement('canvas');
    const workingContext = workingCanvas.getContext('2d');
    if (!workingContext) return;

    const quarterTurns = rotatedQuarterTurns % 4;
    const rotatedWidth = quarterTurns % 2 === 0 ? source.naturalWidth : source.naturalHeight;
    const rotatedHeight = quarterTurns % 2 === 0 ? source.naturalHeight : source.naturalWidth;
    workingCanvas.width = rotatedWidth;
    workingCanvas.height = rotatedHeight;

    workingContext.save();
    workingContext.translate(rotatedWidth / 2, rotatedHeight / 2);
    workingContext.rotate((normalizedRotation * Math.PI) / 180);
    workingContext.drawImage(source, -source.naturalWidth / 2, -source.naturalHeight / 2);
    workingContext.restore();

    const cropCanvas = document.createElement('canvas');
    const cropContext = cropCanvas.getContext('2d');
    if (!cropContext) return;

    cropCanvas.width = Math.round(cropRect.width);
    cropCanvas.height = Math.round(cropRect.height);
    cropContext.drawImage(
      workingCanvas,
      cropRect.x,
      cropRect.y,
      cropRect.width,
      cropRect.height,
      0,
      0,
      cropCanvas.width,
      cropCanvas.height,
    );

    await onSave(cropCanvas.toDataURL('image/png'));
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/55 p-6">
      <div className="flex h-[86vh] w-full max-w-6xl flex-col overflow-hidden border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <div className="text-base font-semibold text-text-main">{title || '图片编辑'}</div>
            <div className="mt-1 text-[12px] text-text-muted">支持旋转与裁切，保存后会覆盖当前图片</div>
          </div>
          <button type="button" className="p-2 text-text-muted hover:bg-slate-100" onClick={onClose}>
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-[260px_minmax(0,1fr)]">
          <aside className="border-r border-slate-200 bg-slate-50 px-5 py-5">
            <div className="space-y-4">
              <div className="text-[12px] font-semibold text-text-main">编辑工具</div>
              <Button type="button" variant="secondary" className="w-full justify-center" onClick={() => setRotation((prev) => prev + 90)}>
                <RotateCw className="h-4 w-4" />
                旋转 90°
              </Button>
              <Button
                type="button"
                variant="secondary"
                className="w-full justify-center"
                onClick={() => {
                  setRotation(0);
                }}
              >
                <Crop className="h-4 w-4" />
                重置裁切
              </Button>

              <div className="rounded-lg border border-slate-200 bg-white p-3 text-[12px] text-text-muted">
                拖动裁切框可调整范围，拖动四角可微调边界。
              </div>
            </div>
          </aside>

          <div className="min-h-0 overflow-auto bg-[#eef2f7] p-6">
            <div className="flex min-h-full items-center justify-center">
              <div className="bg-white p-4 shadow-[0_10px_30px_rgba(15,23,42,0.12)]">
                <div className="relative inline-block">
                  <canvas ref={canvasRef} className="block max-w-full" />
                  {cropRect && cropStyle && (
                    <div
                      className={dragging ? 'absolute inset-0 cursor-grabbing' : 'absolute inset-0'}
                      style={{ width: displaySize.width, height: displaySize.height }}
                    >
                      <div className="absolute inset-0 bg-black/30" />
                      <div
                        className="absolute border-2 border-white shadow-[0_0_0_9999px_rgba(0,0,0,0.22)]"
                        style={cropStyle}
                        onMouseDown={(event) => startDrag(event, 'move')}
                      >
                        {(['nw', 'ne', 'sw', 'se'] as const).map((handle) => {
                          const positionClasses = {
                            nw: '-left-1.5 -top-1.5 cursor-nwse-resize',
                            ne: '-right-1.5 -top-1.5 cursor-nesw-resize',
                            sw: '-bottom-1.5 -left-1.5 cursor-nesw-resize',
                            se: '-bottom-1.5 -right-1.5 cursor-nwse-resize',
                          } as const;

                          return (
                            <div
                              key={handle}
                              className={`absolute border border-white bg-primary ${positionClasses[handle]}`}
                              style={{ width: HANDLE_SIZE, height: HANDLE_SIZE }}
                              onMouseDown={(event) => startDrag(event, 'resize', handle)}
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-5 py-4">
          <Button type="button" variant="ghost" onClick={onClose} disabled={isSaving}>
            取消
          </Button>
          <Button type="button" variant="primary" onClick={handleApplySave} disabled={isSaving || !cropRect}>
            {isSaving ? '保存中...' : '保存覆盖'}
          </Button>
        </div>
      </div>
    </div>
  );
}
