import React, { useCallback, useEffect, useRef, useState } from 'react';
import { TopHeaderBar } from './components/TopHeaderBar';
import { LeftSidebar } from './components/LeftSidebar';
import { RightSidebar } from './components/RightSidebar';
import { CenterWorkspace } from './components/CenterWorkspace';
import { BottomFilmstrip } from './components/BottomFilmstrip';
import { EdgeCollapseButton } from './components/EdgeCollapseButton';
import { ExportModal } from './components/ExportModal';
import type {
  ColorLabel,
  DevelopTool,
  EditSettings,
  HistoryEntry,
  ModuleType,
  PhotoItem,
  PresetItem,
  SnapshotEntry,
} from './types/lightroom';
import { DEFAULT_SETTINGS, computeCssFilter, getInitialPhotos } from './utils/samplePhotos';
import { Grid } from 'lucide-react';

function nowTimeString(): string {
  const d = new Date();
  return d.toTimeString().slice(0, 8);
}

export function App() {
  const [photos, setPhotos] = useState<PhotoItem[]>(() => getInitialPhotos());
  const [activePhotoId, setActivePhotoId] = useState<string | null>(() => getInitialPhotos()[0]?.id ?? null);
  const [activeModule, setActiveModule] = useState<ModuleType>('Develop');
  const [activeTool, setActiveTool] = useState<DevelopTool>('loupe');
  const [zoomPercent, setZoomPercent] = useState<number>(100);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [compareMode, setCompareMode] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);

  const zoomMode: 'fit' | 'fill' | '1:1' | '1:2' =
    zoomPercent <= 100 ? 'fit' : zoomPercent <= 125 ? 'fill' : zoomPercent <= 175 ? '1:1' : '1:2';

  const handleZoomPercentChange = (pct: number) => {
    setZoomPercent(pct);
    if (pct <= 100) {
      setPanOffset({ x: 0, y: 0 });
    }
  };

  const handleZoomModeChange = (mode: 'fit' | 'fill' | '1:1' | '1:2') => {
    if (mode === 'fit') handleZoomPercentChange(100);
    else if (mode === 'fill') handleZoomPercentChange(115);
    else if (mode === '1:1') handleZoomPercentChange(150);
    else handleZoomPercentChange(200);
  };

  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);
  const [bottomCollapsed, setBottomCollapsed] = useState(false);
  const [copiedSettings, setCopiedSettings] = useState<EditSettings | null>(null);

  const [activeHistoryMap, setActiveHistoryMap] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const p of getInitialPhotos()) {
      initial[p.id] = p.history[p.history.length - 1].id;
    }
    return initial;
  });

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activePhotoIndex = photos.findIndex((p) => p.id === activePhotoId);
  const activePhoto: PhotoItem | null =
    activePhotoIndex >= 0 ? photos[activePhotoIndex] : photos[0] ?? null;
  const activeHistoryId = activePhoto
    ? (activeHistoryMap[activePhoto.id] ?? activePhoto.history[activePhoto.history.length - 1]?.id ?? '')
    : '';

  const updateActivePhoto = useCallback(
    (updater: (photo: PhotoItem) => PhotoItem) => {
      if (!activePhoto) return;
      setPhotos((prev) =>
        prev.map((p) => (p.id === activePhoto.id ? updater(p) : p))
      );
    },
    [activePhoto]
  );

  const handleUpdateSetting = useCallback(
    <K extends keyof EditSettings>(key: K, value: EditSettings[K]) => {
      updateActivePhoto((p) => ({
        ...p,
        settings: {
          ...p.settings,
          [key]: value,
        },
      }));
    },
    [updateActivePhoto]
  );

  const handleCommitHistory = useCallback(
    (label: string) => {
      if (!activePhoto) return;
      const entryId = `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setPhotos((prev) =>
        prev.map((p) => {
          if (p.id !== activePhoto.id) return p;
          const entry: HistoryEntry = {
            id: entryId,
            label,
            timestamp: nowTimeString(),
            settings: { ...p.settings },
          };
          return {
            ...p,
            history: [...p.history, entry],
          };
        })
      );
      setActiveHistoryMap((prev) => ({ ...prev, [activePhoto.id]: entryId }));
    },
    [activePhoto]
  );

  const handleApplyPreset = useCallback(
    (preset: PresetItem) => {
      if (!activePhoto) return;
      const entryId = `hist-${Date.now()}`;
      setPhotos((prev) =>
        prev.map((p) => {
          if (p.id !== activePhoto.id) return p;
          const nextSettings: EditSettings = {
            ...DEFAULT_SETTINGS,
            rotation: p.settings.rotation,
            ...preset.patch,
          };
          const entry: HistoryEntry = {
            id: entryId,
            label: `Preset: ${preset.name}`,
            timestamp: nowTimeString(),
            settings: nextSettings,
          };
          return {
            ...p,
            settings: nextSettings,
            history: [...p.history, entry],
          };
        })
      );
      setActiveHistoryMap((prev) => ({ ...prev, [activePhoto.id]: entryId }));
    },
    [activePhoto]
  );

  const handleRestoreHistory = useCallback(
    (entry: HistoryEntry) => {
      if (!activePhoto) return;
      updateActivePhoto((p) => ({
        ...p,
        settings: { ...entry.settings },
      }));
      setActiveHistoryMap((prev) => ({ ...prev, [activePhoto.id]: entry.id }));
    },
    [activePhoto, updateActivePhoto]
  );

  const handleResetAll = useCallback(() => {
    if (!activePhoto) return;
    const entryId = `hist-${Date.now()}`;
    setPhotos((prev) =>
      prev.map((p) => {
        if (p.id !== activePhoto.id) return p;
        const resetSettings = { ...DEFAULT_SETTINGS };
        const entry: HistoryEntry = {
          id: entryId,
          label: 'Reset Settings',
          timestamp: nowTimeString(),
          settings: resetSettings,
        };
        return {
          ...p,
          settings: resetSettings,
          history: [...p.history, entry],
        };
      })
    );
    setActiveHistoryMap((prev) => ({ ...prev, [activePhoto.id]: entryId }));
  }, [activePhoto]);

  const handleCopyPrevious = useCallback(() => {
    if (!activePhoto || activePhotoIndex <= 0) return;
    const prevPhoto = photos[activePhotoIndex - 1];
    const entryId = `hist-${Date.now()}`;
    setPhotos((prev) =>
      prev.map((p) => {
        if (p.id !== activePhoto.id) return p;
        const copied = { ...prevPhoto.settings };
        const entry: HistoryEntry = {
          id: entryId,
          label: `Sync from ${prevPhoto.filename}`,
          timestamp: nowTimeString(),
          settings: copied,
        };
        return {
          ...p,
          settings: copied,
          history: [...p.history, entry],
        };
      })
    );
    setActiveHistoryMap((prev) => ({ ...prev, [activePhoto.id]: entryId }));
  }, [activePhoto, activePhotoIndex, photos]);

  const handleCopySettings = useCallback(() => {
    if (!activePhoto) return;
    setCopiedSettings({ ...activePhoto.settings });
  }, [activePhoto]);

  const handlePasteSettings = useCallback(() => {
    if (!activePhoto || !copiedSettings) return;
    const entryId = `hist-${Date.now()}`;
    setPhotos((prev) =>
      prev.map((p) => {
        if (p.id !== activePhoto.id) return p;
        const pasted = { ...copiedSettings };
        const entry: HistoryEntry = {
          id: entryId,
          label: 'Paste Settings',
          timestamp: nowTimeString(),
          settings: pasted,
        };
        return {
          ...p,
          settings: pasted,
          history: [...p.history, entry],
        };
      })
    );
    setActiveHistoryMap((prev) => ({ ...prev, [activePhoto.id]: entryId }));
  }, [activePhoto, copiedSettings]);

  const handleCreateSnapshot = useCallback(() => {
    if (!activePhoto) return;
    const snapId = `snap-${Date.now()}`;
    setPhotos((prev) =>
      prev.map((p) => {
        if (p.id !== activePhoto.id) return p;
        const nextNum = p.snapshots.length + 1;
        const snap: SnapshotEntry = {
          id: snapId,
          name: `Snapshot ${nextNum}`,
          timestamp: nowTimeString(),
          settings: { ...p.settings },
        };
        return {
          ...p,
          snapshots: [...p.snapshots, snap],
        };
      })
    );
  }, [activePhoto]);

  const handleRestoreSnapshot = useCallback(
    (snap: SnapshotEntry) => {
      if (!activePhoto) return;
      const entryId = `hist-${Date.now()}`;
      setPhotos((prev) =>
        prev.map((p) => {
          if (p.id !== activePhoto.id) return p;
          const restored = { ...snap.settings };
          const entry: HistoryEntry = {
            id: entryId,
            label: `Snapshot: ${snap.name}`,
            timestamp: nowTimeString(),
            settings: restored,
          };
          return {
            ...p,
            settings: restored,
            history: [...p.history, entry],
          };
        })
      );
      setActiveHistoryMap((prev) => ({ ...prev, [activePhoto.id]: entryId }));
    },
    [activePhoto]
  );

  const handleDeleteSnapshot = useCallback(
    (snapshotId: string) => {
      updateActivePhoto((p) => ({
        ...p,
        snapshots: p.snapshots.filter((s) => s.id !== snapshotId),
      }));
    },
    [updateActivePhoto]
  );

  const handleRate = (rating: number) => {
    updateActivePhoto((p) => ({ ...p, rating }));
  };

  const handleRejectDelete = () => {
    if (!activePhoto) return;
    setPhotos((prev) => {
      const remaining = prev.filter((p) => p.id !== activePhoto.id);
      if (remaining.length === 0) {
        setActivePhotoId(null);
      } else {
        const nextIdx = Math.min(activePhotoIndex, remaining.length - 1);
        setActivePhotoId(remaining[nextIdx].id);
      }
      return remaining;
    });
  };

  const handleColorLabel = (colorLabel: ColorLabel) => {
    updateActivePhoto((p) => ({ ...p, colorLabel }));
  };

  const handleRotate = (delta: number) => {
    updateActivePhoto((p) => ({
      ...p,
      settings: {
        ...p.settings,
        rotation: (p.settings.rotation + delta + 360) % 360,
      },
    }));
  };

  const importImageFiles = useCallback((fileList: FileList) => {
    const validFiles = Array.from(fileList).filter((f) =>
      /^image\/(jpeg|jpg|png|webp)$/i.test(f.type) || /\.(jpe?g|png|webp)$/i.test(f.name)
    );
    validFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        const newId = `photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const importEntryId = `${newId}-import`;
        const newPhoto: PhotoItem = {
          id: newId,
          filename: file.name,
          title: file.name.replace(/\.[^/.]+$/, ''),
          src: dataUrl,
          exif: {
            camera: 'Imported Image',
            lens: 'Local File',
            iso: 100,
            focalLength: '—',
            aperture: '—',
            shutter: '—',
            dimensions: 'Custom',
          },
          rating: 0,
          flag: 'none',
          colorLabel: 'none',
          settings: { ...DEFAULT_SETTINGS },
          history: [
            {
              id: importEntryId,
              label: 'Import',
              timestamp: nowTimeString(),
              settings: { ...DEFAULT_SETTINGS },
            },
          ],
          snapshots: [],
        };
        setPhotos((prev) => [...prev, newPhoto]);
        setActivePhotoId(newId);
        setActiveHistoryMap((prev) => ({ ...prev, [newId]: importEntryId }));
        setActiveModule('Develop');
      };
      reader.readAsDataURL(file);
    });
  }, []);

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      importImageFiles(e.target.files);
    }
    e.target.value = '';
  };

  // Keyboard navigation for filmstrip & '\' Before/After toggle
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === '\\') {
        e.preventDefault();
        if (activePhoto) setCompareMode((prev) => !prev);
        return;
      }
      if (photos.length === 0) return;
      if (e.key === 'ArrowRight') {
        const next = photos[(activePhotoIndex + 1) % photos.length];
        if (next) {
          setActivePhotoId(next.id);
          setPanOffset({ x: 0, y: 0 });
        }
      } else if (e.key === 'ArrowLeft') {
        const prev = photos[(activePhotoIndex - 1 + photos.length) % photos.length];
        if (prev) {
          setActivePhotoId(prev.id);
          setPanOffset({ x: 0, y: 0 });
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePhoto, activePhotoIndex, photos]);

  return (
    <div className="w-screen h-screen overflow-hidden bg-black text-white flex flex-col">
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={handleFileImport}
      />

      {/* Top Header Bar (40px) */}
      <TopHeaderBar
        activeModule={exportModalOpen ? 'Export' : activeModule}
        onSelectModule={(mod) => {
          if (mod === 'Export') {
            if (activePhoto) setExportModalOpen(true);
          } else {
            setExportModalOpen(false);
            setActiveModule(mod);
          }
        }}
        onImportClick={() => fileInputRef.current?.click()}
        activePhotoTitle={activePhoto?.title ?? 'No Photo Selected'}
      />

      {/* Main Middle Area */}
      <div className="flex-1 min-h-0 flex relative overflow-hidden">
        {activeModule === 'Develop' && (
          <>
            {/* Left Sidebar Panel (260px, collapsible) */}
            {!leftCollapsed && activePhoto && (
              <LeftSidebar
                photo={activePhoto}
                zoomMode={zoomMode}
                zoomPercent={zoomPercent}
                panOffset={panOffset}
                onZoomModeChange={handleZoomModeChange}
                onApplyPreset={handleApplyPreset}
                onRestoreHistory={handleRestoreHistory}
                activeHistoryId={activeHistoryId}
                onCreateSnapshot={handleCreateSnapshot}
                onRestoreSnapshot={handleRestoreSnapshot}
                onDeleteSnapshot={handleDeleteSnapshot}
                onCopySettings={handleCopySettings}
                onPasteSettings={handlePasteSettings}
                hasCopiedSettings={copiedSettings !== null}
              />
            )}

            {/* Left Edge Collapse Arrow */}
            <EdgeCollapseButton
              edge="left"
              collapsed={leftCollapsed}
              onToggle={() => setLeftCollapsed((v) => !v)}
            />

            {/* Center Main Workspace */}
            <CenterWorkspace
              photo={activePhoto}
              zoomPercent={zoomPercent}
              onZoomPercentChange={handleZoomPercentChange}
              panOffset={panOffset}
              onPanOffsetChange={setPanOffset}
              compareMode={compareMode}
              onToggleCompare={() => setCompareMode((prev) => !prev)}
              onSetCompareMode={setCompareMode}
              activeTool={activeTool}
              onRate={handleRate}
              onRejectDelete={handleRejectDelete}
              onColorLabel={handleColorLabel}
              onRotate={handleRotate}
              onImportClick={() => fileInputRef.current?.click()}
              onDropFiles={importImageFiles}
            />

            {/* Right Edge Collapse Arrow */}
            <EdgeCollapseButton
              edge="right"
              collapsed={rightCollapsed}
              onToggle={() => setRightCollapsed((v) => !v)}
            />

            {/* Right Sidebar Panel (300px, collapsible) */}
            {!rightCollapsed && activePhoto && (
              <RightSidebar
                photoId={activePhoto.id}
                settings={activePhoto.settings}
                exif={activePhoto.exif}
                activeTool={activeTool}
                onSelectTool={setActiveTool}
                onUpdateSetting={handleUpdateSetting}
                onCommitHistory={handleCommitHistory}
                onResetAll={handleResetAll}
                onCopyPrevious={handleCopyPrevious}
              />
            )}
          </>
        )}

        {activeModule === 'Library' && (
          <div className="flex-1 bg-black p-6 overflow-y-auto lr-scroll">
            <div className="max-w-5xl mx-auto">
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#260000]">
                <div className="flex items-center gap-2">
                  <Grid className="w-4 h-4 text-[#e60000]" />
                  <h2 className="text-sm font-semibold tracking-wide uppercase">
                    Library Grid View
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModule('Develop')}
                  className="px-3 py-1 bg-[#990000] hover:bg-[#e60000] border border-[#e60000] rounded-[2px] text-[11px] font-medium cursor-pointer"
                >
                  Open in Develop
                </button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {photos.map((p) => {
                  const selected = p.id === activePhoto?.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setActivePhotoId(p.id);
                        setActiveModule('Develop');
                      }}
                      className={`bg-[#0d0d0d] p-2 rounded-[2px] text-left cursor-pointer transition-colors ${
                        selected
                          ? 'border-2 border-[#e60000]'
                          : 'border border-[#260000] hover:border-[#990000]'
                      }`}
                    >
                      <div className="aspect-[3/2] bg-black overflow-hidden mb-2">
                        <img
                          src={p.src}
                          alt={p.title}
                          className="w-full h-full object-cover"
                          style={{ filter: computeCssFilter(p.settings) }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-white font-medium">{p.title}</span>
                        <span className="text-[#a3a3a3] font-mono">{p.filename}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeModule === 'Export' && activePhoto && (
          <div className="flex-1 bg-black flex items-center justify-center p-6">
            <div className="w-full max-w-md bg-[#0d0d0d] border border-[#260000] p-5 rounded-[2px]">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-white pb-2 mb-4 border-b border-[#260000]">
                Export Photo — {activePhoto.filename}
              </h2>
              <div className="aspect-[3/2] bg-black border border-[#260000] mb-4 overflow-hidden flex items-center justify-center">
                <img
                  src={activePhoto.src}
                  alt={activePhoto.title}
                  className="max-w-full max-h-full object-contain"
                  style={{
                    filter: computeCssFilter(activePhoto.settings),
                    transform: `rotate(${activePhoto.settings.rotation}deg)`,
                  }}
                />
              </div>
              <div className="space-y-2 text-[11px] text-[#a3a3a3] mb-5">
                <div className="flex justify-between">
                  <span>Format</span>
                  <span className="text-white">JPEG (Quality 94%)</span>
                </div>
                <div className="flex justify-between">
                  <span>Color Space</span>
                  <span className="text-white">sRGB IEC61966-2.1</span>
                </div>
                <div className="flex justify-between">
                  <span>Dimensions</span>
                  <span className="text-white">{activePhoto.exif.dimensions}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveModule('Develop')}
                  className="flex-1 h-8 bg-[#141414] hover:bg-[#1f0505] border border-[#260000] text-[11px] text-[#a3a3a3] hover:text-white rounded-[2px] cursor-pointer"
                >
                  Back to Develop
                </button>
                <button
                  type="button"
                  onClick={handleExportDownload}
                  className="flex-1 h-8 bg-[#990000] hover:bg-[#e60000] border border-[#e60000] text-[11px] text-white font-semibold rounded-[2px] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {exportDone ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Exported!</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5" />
                      <span>Export JPEG</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
        {activeModule === 'Export' && !activePhoto && (
          <div className="flex-1 bg-black flex items-center justify-center p-6 text-xs text-[#a3a3a3]">
            No photo selected to export.
          </div>
        )}
      </div>

      {/* Bottom Edge Collapse Arrow */}
      <div className="w-full bg-black flex justify-center shrink-0">
        <EdgeCollapseButton
          edge="bottom"
          collapsed={bottomCollapsed}
          onToggle={() => setBottomCollapsed((v) => !v)}
        />
      </div>

      {/* Bottom Filmstrip Panel (110px, collapsible) */}
      {!bottomCollapsed && (
        <BottomFilmstrip
          photos={photos}
          activePhotoId={activePhoto?.id ?? null}
          onSelectPhoto={(id) => {
            setActivePhotoId(id);
            setPanOffset({ x: 0, y: 0 });
          }}
          onImportClick={() => fileInputRef.current?.click()}
        />
      )}

      {/* Export Modal Dialog */}
      {exportModalOpen && activePhoto && (
        <ExportModal
          photo={activePhoto}
          onClose={() => setExportModalOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
