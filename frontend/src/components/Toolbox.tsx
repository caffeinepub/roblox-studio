import { Box, Circle, Cylinder, Triangle } from 'lucide-react';
import { ObjectType } from '../backend';
import { PlacementType } from '../types/scene';

interface ToolboxProps {
  placementType: PlacementType;
  onSelectPart: (type: PlacementType) => void;
}

const parts: { type: ObjectType; label: string; icon: React.ReactNode; color: string }[] = [
  { type: ObjectType.cube, label: 'Block', icon: <Box size={20} />, color: '#4d9fff' },
  { type: ObjectType.sphere, label: 'Sphere', icon: <Circle size={20} />, color: '#ff7a4d' },
  { type: ObjectType.cylinder, label: 'Cylinder', icon: <Cylinder size={20} />, color: '#4dff9f' },
  { type: ObjectType.cone, label: 'Wedge', icon: <Triangle size={20} />, color: '#ff4dcc' },
];

export default function Toolbox({ placementType, onSelectPart }: ToolboxProps) {
  return (
    <div
      className="flex flex-col h-full"
      style={{ background: 'oklch(var(--panel-bg))', borderRight: '1px solid oklch(var(--panel-border))' }}
    >
      {/* Header */}
      <div
        className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground border-b"
        style={{ background: 'oklch(var(--panel-header))', borderColor: 'oklch(var(--panel-border))' }}
      >
        Toolbox
      </div>

      {/* Parts section */}
      <div className="px-2 py-2">
        <div className="text-xs text-muted-foreground px-1 mb-1.5 font-medium">Parts</div>
        <div className="flex flex-col gap-0.5">
          {parts.map(part => (
            <button
              key={part.type}
              onClick={() => onSelectPart(placementType === part.type ? null : part.type)}
              className={`flex items-center gap-2.5 px-2.5 py-2 rounded text-xs font-medium transition-all text-left w-full ${
                placementType === part.type
                  ? 'bg-primary text-primary-foreground'
                  : 'text-foreground hover:bg-secondary'
              }`}
            >
              <span style={{ color: placementType === part.type ? 'inherit' : part.color }}>
                {part.icon}
              </span>
              <span>{part.label}</span>
            </button>
          ))}
        </div>
      </div>

      {placementType && (
        <div className="mx-2 mt-1 px-2 py-1.5 rounded text-xs text-center" style={{ background: 'oklch(var(--primary) / 0.15)', color: 'oklch(var(--primary))' }}>
          Click viewport to place
        </div>
      )}

      <div className="flex-1" />

      {/* Footer hint */}
      <div className="px-3 py-2 text-xs text-muted-foreground border-t" style={{ borderColor: 'oklch(var(--panel-border))' }}>
        Select a part type, then click in the viewport to place it.
      </div>
    </div>
  );
}
