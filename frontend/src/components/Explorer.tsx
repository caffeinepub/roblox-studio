import { Box, Circle, Cylinder, Triangle, ChevronRight, Layers } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { SceneObject, ObjectType } from '../backend';

interface ExplorerProps {
  objects: SceneObject[];
  selectedId: bigint | null;
  onSelectObject: (id: bigint) => void;
}

function getObjectIcon(type: ObjectType) {
  switch (type) {
    case ObjectType.cube: return <Box size={12} />;
    case ObjectType.sphere: return <Circle size={12} />;
    case ObjectType.cylinder: return <Cylinder size={12} />;
    case ObjectType.cone: return <Triangle size={12} />;
    default: return <Box size={12} />;
  }
}

function getObjectColor(type: ObjectType): string {
  switch (type) {
    case ObjectType.cube: return '#4d9fff';
    case ObjectType.sphere: return '#ff7a4d';
    case ObjectType.cylinder: return '#4dff9f';
    case ObjectType.cone: return '#ff4dcc';
    default: return '#4d9fff';
  }
}

export default function Explorer({ objects, selectedId, onSelectObject }: ExplorerProps) {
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
        <Layers size={12} />
        Explorer
      </div>

      {/* Workspace root */}
      <div className="px-2 py-1.5">
        <div className="flex items-center gap-1 text-xs text-muted-foreground px-1">
          <ChevronRight size={10} />
          <span className="font-medium text-foreground">Workspace</span>
          <span className="ml-auto text-muted-foreground">{objects.length}</span>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="px-2 pb-2">
          {objects.length === 0 ? (
            <div className="text-xs text-muted-foreground px-3 py-2 italic">
              No objects in scene
            </div>
          ) : (
            <div className="flex flex-col gap-0.5 pl-3">
              {objects.map(obj => (
                <button
                  key={obj.id.toString()}
                  onClick={() => onSelectObject(obj.id)}
                  className={`flex items-center gap-2 px-2 py-1.5 rounded text-xs w-full text-left transition-all ${
                    obj.id === selectedId
                      ? 'bg-primary text-primary-foreground'
                      : 'text-foreground hover:bg-secondary'
                  }`}
                >
                  <span style={{ color: obj.id === selectedId ? 'inherit' : getObjectColor(obj.objectType) }}>
                    {getObjectIcon(obj.objectType)}
                  </span>
                  <span className="truncate flex-1">{obj.name}</span>
                  <span className="text-muted-foreground opacity-60 text-xs font-mono">
                    {obj.id.toString()}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
