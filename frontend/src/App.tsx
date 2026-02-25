import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { Toaster } from '@/components/ui/sonner';
import { ObjectType, SceneObject } from './backend';
import { ToolMode, PlacementType } from './types/scene';
import Toolbar from './components/Toolbar';
import Toolbox from './components/Toolbox';
import Viewport from './components/Viewport';
import Explorer from './components/Explorer';
import PropertiesPanel from './components/PropertiesPanel';
import {
  useGetAllObjects,
  useAddObject,
  useUpdateObject,
  useRemoveObject,
  useSaveScene,
  useLoadScene,
} from './hooks/useQueries';

export default function App() {
  const [selectedId, setSelectedId] = useState<bigint | null>(null);
  const [toolMode, setToolMode] = useState<ToolMode>('select');
  const [placementType, setPlacementType] = useState<PlacementType>(null);

  const { data: objects = [], isLoading } = useGetAllObjects();
  const addObject = useAddObject();
  const updateObject = useUpdateObject();
  const removeObject = useRemoveObject();
  const saveScene = useSaveScene();
  const loadScene = useLoadScene();

  const selectedObject = objects.find(o => o.id === selectedId) ?? null;

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      switch (e.key) {
        case 'q': case 'Q': setToolMode('select'); break;
        case 'w': case 'W': setToolMode('move'); break;
        case 'e': case 'E': setToolMode('rotate'); break;
        case 'r': case 'R': setToolMode('scale'); break;
        case 'Delete':
        case 'Backspace':
          if (selectedId !== null) handleDelete();
          break;
        case 'Escape':
          setPlacementType(null);
          setSelectedId(null);
          break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedId]);

  const handleDelete = useCallback(() => {
    if (selectedId === null) return;
    removeObject.mutate(selectedId, {
      onSuccess: () => {
        setSelectedId(null);
        toast.success('Object deleted');
      },
      onError: () => toast.error('Failed to delete object'),
    });
  }, [selectedId, removeObject]);

  const handlePlaceObject = useCallback((position: { x: number; y: number; z: number }) => {
    if (!placementType) return;

    const typeNames: Record<ObjectType, string> = {
      [ObjectType.cube]: 'Block',
      [ObjectType.sphere]: 'Sphere',
      [ObjectType.cylinder]: 'Cylinder',
      [ObjectType.cone]: 'Wedge',
    };

    const count = objects.filter(o => o.objectType === placementType).length + 1;
    const name = `${typeNames[placementType]}${count}`;

    const defaultColors: Record<ObjectType, { r: number; g: number; b: number; a: number }> = {
      [ObjectType.cube]: { r: 0.3, g: 0.6, b: 1.0, a: 1 },
      [ObjectType.sphere]: { r: 1.0, g: 0.47, b: 0.3, a: 1 },
      [ObjectType.cylinder]: { r: 0.3, g: 1.0, b: 0.62, a: 1 },
      [ObjectType.cone]: { r: 1.0, g: 0.3, b: 0.8, a: 1 },
    };

    addObject.mutate({
      objectType: placementType,
      position,
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      color: defaultColors[placementType],
      name,
    }, {
      onSuccess: (id) => {
        setSelectedId(id);
        toast.success(`${name} placed`);
      },
      onError: () => toast.error('Failed to place object'),
    });
  }, [placementType, objects, addObject]);

  const handleUpdateObject = useCallback((updates: Partial<{
    name: string;
    color: { r: number; g: number; b: number; a: number };
    position: { x: number; y: number; z: number };
    rotation: { x: number; y: number; z: number };
    scale: { x: number; y: number; z: number };
  }>) => {
    if (!selectedObject) return;
    updateObject.mutate({
      id: selectedObject.id,
      position: updates.position ?? selectedObject.position,
      rotation: updates.rotation ?? selectedObject.rotation,
      scale: updates.scale ?? selectedObject.scale,
      color: updates.color ?? selectedObject.color,
      name: updates.name ?? selectedObject.name,
    });
  }, [selectedObject, updateObject]);

  const handleTransformEnd = useCallback((
    id: bigint,
    position: { x: number; y: number; z: number },
    rotation: { x: number; y: number; z: number },
    scale: { x: number; y: number; z: number }
  ) => {
    const obj = objects.find(o => o.id === id);
    if (!obj) return;
    updateObject.mutate({
      id,
      position,
      rotation,
      scale,
      color: obj.color,
      name: obj.name,
    });
  }, [objects, updateObject]);

  const handleSave = useCallback(() => {
    saveScene.mutate({ objects }, {
      onSuccess: () => toast.success('Scene saved!'),
      onError: () => toast.error('Failed to save scene'),
    });
  }, [objects, saveScene]);

  const handleLoad = useCallback(() => {
    loadScene.mutate(undefined, {
      onSuccess: () => toast.success('Scene loaded!'),
      onError: () => toast.error('Failed to load scene'),
    });
  }, [loadScene]);

  const handleSelectPart = useCallback((type: PlacementType) => {
    setPlacementType(type);
    if (type) {
      setToolMode('select');
      setSelectedId(null);
    }
  }, []);

  const handleSelectObject = useCallback((id: bigint | null) => {
    setSelectedId(id);
    setPlacementType(null);
  }, []);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden" style={{ background: 'oklch(var(--background))' }}>
      <Toaster theme="dark" position="bottom-right" />

      {/* Toolbar */}
      <Toolbar
        toolMode={toolMode}
        onToolChange={mode => { setToolMode(mode); setPlacementType(null); }}
        onDelete={handleDelete}
        onSave={handleSave}
        onLoad={handleLoad}
        isSaving={saveScene.isPending}
        isLoading={loadScene.isPending}
        hasSelection={selectedId !== null}
      />

      {/* Main layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Toolbox */}
        <div className="w-44 flex-shrink-0 overflow-hidden">
          <Toolbox
            placementType={placementType}
            onSelectPart={handleSelectPart}
          />
        </div>

        {/* Center: Viewport */}
        <div className="flex-1 overflow-hidden relative">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center z-10" style={{ background: 'oklch(var(--background) / 0.8)' }}>
              <div className="text-sm text-muted-foreground">Loading scene...</div>
            </div>
          )}
          <Viewport
            objects={objects}
            selectedId={selectedId}
            toolMode={toolMode}
            placementType={placementType}
            onSelectObject={handleSelectObject}
            onPlaceObject={handlePlaceObject}
            onTransformEnd={handleTransformEnd}
          />
        </div>

        {/* Right: Explorer + Properties */}
        <div className="w-52 flex-shrink-0 flex flex-col overflow-hidden" style={{ borderLeft: '1px solid oklch(var(--panel-border))' }}>
          {/* Explorer - top half */}
          <div className="flex-1 overflow-hidden" style={{ borderBottom: '1px solid oklch(var(--panel-border))' }}>
            <Explorer
              objects={objects}
              selectedId={selectedId}
              onSelectObject={id => handleSelectObject(id)}
            />
          </div>

          {/* Properties - bottom half */}
          <div className="flex-1 overflow-hidden">
            <PropertiesPanel
              selectedObject={selectedObject}
              onUpdate={handleUpdateObject}
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer
        className="flex items-center justify-between px-3 py-1 text-xs text-muted-foreground border-t"
        style={{ background: 'oklch(var(--toolbar-bg))', borderColor: 'oklch(var(--panel-border))' }}
      >
        <span>
          {objects.length} object{objects.length !== 1 ? 's' : ''} in scene
          {selectedObject ? ` · Selected: ${selectedObject.name}` : ''}
          {placementType ? ` · Placing: ${placementType}` : ''}
        </span>
        <span>
          Built with{' '}
          <span style={{ color: 'oklch(0.65 0.18 25)' }}>♥</span>{' '}
          using{' '}
          <a
            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== 'undefined' ? window.location.hostname : 'blox-studio')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors"
            style={{ color: 'oklch(var(--primary))' }}
          >
            caffeine.ai
          </a>{' '}
          · © {new Date().getFullYear()}
        </span>
      </footer>
    </div>
  );
}
