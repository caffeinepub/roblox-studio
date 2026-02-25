import { useState, useEffect } from 'react';
import { Settings } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SceneObject, ObjectType } from '../backend';

interface PropertiesPanelProps {
  selectedObject: SceneObject | null;
  onUpdate: (updates: Partial<{
    name: string;
    color: { r: number; g: number; b: number; a: number };
    position: { x: number; y: number; z: number };
    rotation: { x: number; y: number; z: number };
    scale: { x: number; y: number; z: number };
  }>) => void;
}

function colorToHex(color: { r: number; g: number; b: number }): string {
  const toHex = (v: number) => Math.round(v * 255).toString(16).padStart(2, '0');
  return `#${toHex(color.r)}${toHex(color.g)}${toHex(color.b)}`;
}

function hexToColor(hex: string): { r: number; g: number; b: number; a: number } {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  return { r, g, b, a: 1 };
}

function Vec3Input({
  label,
  value,
  onChange,
  step = 0.1,
}: {
  label: string;
  value: { x: number; y: number; z: number };
  onChange: (v: { x: number; y: number; z: number }) => void;
  step?: number;
}) {
  return (
    <div className="mb-3">
      <Label className="text-xs text-muted-foreground mb-1 block">{label}</Label>
      <div className="grid grid-cols-3 gap-1">
        {(['x', 'y', 'z'] as const).map(axis => (
          <div key={axis} className="relative">
            <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-xs font-mono font-bold" style={{ color: axis === 'x' ? '#ff4444' : axis === 'y' ? '#44ff44' : '#4488ff' }}>
              {axis.toUpperCase()}
            </span>
            <input
              type="number"
              step={step}
              value={parseFloat(value[axis].toFixed(3))}
              onChange={e => onChange({ ...value, [axis]: parseFloat(e.target.value) || 0 })}
              className="w-full pl-5 pr-1 py-1 text-xs rounded font-mono text-foreground"
              style={{
                background: 'oklch(var(--input))',
                border: '1px solid oklch(var(--border))',
                outline: 'none',
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function PropertiesPanel({ selectedObject, onUpdate }: PropertiesPanelProps) {
  const [localName, setLocalName] = useState('');
  const [localColor, setLocalColor] = useState('#ff0000');

  useEffect(() => {
    if (selectedObject) {
      setLocalName(selectedObject.name);
      setLocalColor(colorToHex(selectedObject.color));
    }
  }, [selectedObject?.id]);

  if (!selectedObject) {
    return (
      <div
        className="flex flex-col h-full"
        style={{ background: 'oklch(var(--panel-bg))', borderLeft: '1px solid oklch(var(--panel-border))' }}
      >
        <div
          className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground border-b flex items-center gap-1.5"
          style={{ background: 'oklch(var(--panel-header))', borderColor: 'oklch(var(--panel-border))' }}
        >
          <Settings size={12} />
          Properties
        </div>
        <div className="flex-1 flex items-center justify-center">
          <p className="text-xs text-muted-foreground italic">No object selected</p>
        </div>
      </div>
    );
  }

  const getTypeName = (type: ObjectType) => {
    switch (type) {
      case ObjectType.cube: return 'Block';
      case ObjectType.sphere: return 'Sphere';
      case ObjectType.cylinder: return 'Cylinder';
      case ObjectType.cone: return 'Wedge';
      default: return 'Part';
    }
  };

  return (
    <div
      className="flex flex-col h-full"
      style={{ background: 'oklch(var(--panel-bg))', borderLeft: '1px solid oklch(var(--panel-border))' }}
    >
      {/* Header */}
      <div
        className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground border-b flex items-center gap-1.5"
        style={{ background: 'oklch(var(--panel-header))', borderColor: 'oklch(var(--panel-border))' }}
      >
        <Settings size={12} />
        Properties
      </div>

      <ScrollArea className="flex-1">
        <div className="px-3 py-3 space-y-1">
          {/* Type badge */}
          <div className="mb-3 flex items-center gap-2">
            <span className="text-xs px-2 py-0.5 rounded font-medium" style={{ background: 'oklch(var(--primary) / 0.2)', color: 'oklch(var(--primary))' }}>
              {getTypeName(selectedObject.objectType)}
            </span>
            <span className="text-xs text-muted-foreground font-mono">id:{selectedObject.id.toString()}</span>
          </div>

          {/* Name */}
          <div className="mb-3">
            <Label className="text-xs text-muted-foreground mb-1 block">Name</Label>
            <input
              type="text"
              value={localName}
              onChange={e => setLocalName(e.target.value)}
              onBlur={() => onUpdate({ name: localName })}
              onKeyDown={e => { if (e.key === 'Enter') onUpdate({ name: localName }); }}
              className="w-full px-2 py-1 text-xs rounded text-foreground"
              style={{
                background: 'oklch(var(--input))',
                border: '1px solid oklch(var(--border))',
                outline: 'none',
              }}
            />
          </div>

          {/* Color */}
          <div className="mb-3">
            <Label className="text-xs text-muted-foreground mb-1 block">Color</Label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={localColor}
                onChange={e => {
                  setLocalColor(e.target.value);
                  onUpdate({ color: hexToColor(e.target.value) });
                }}
                className="w-8 h-7 rounded cursor-pointer border-0 p-0"
                style={{ background: 'none' }}
              />
              <input
                type="text"
                value={localColor}
                onChange={e => {
                  if (/^#[0-9a-fA-F]{6}$/.test(e.target.value)) {
                    setLocalColor(e.target.value);
                    onUpdate({ color: hexToColor(e.target.value) });
                  } else {
                    setLocalColor(e.target.value);
                  }
                }}
                className="flex-1 px-2 py-1 text-xs rounded font-mono text-foreground"
                style={{
                  background: 'oklch(var(--input))',
                  border: '1px solid oklch(var(--border))',
                  outline: 'none',
                }}
              />
            </div>
          </div>

          <div className="border-t pt-3" style={{ borderColor: 'oklch(var(--panel-border))' }}>
            <Vec3Input
              label="Position"
              value={selectedObject.position}
              onChange={pos => onUpdate({ position: pos })}
            />
            <Vec3Input
              label="Rotation"
              value={selectedObject.rotation}
              onChange={rot => onUpdate({ rotation: rot })}
              step={0.01}
            />
            <Vec3Input
              label="Size"
              value={selectedObject.scale}
              onChange={sc => onUpdate({ scale: sc })}
              step={0.1}
            />
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
