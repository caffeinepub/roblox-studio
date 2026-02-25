import { MousePointer2, Move, RotateCcw, Maximize2, Trash2, Save, FolderOpen, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';
import { Separator } from '@/components/ui/separator';
import { ToolMode } from '../types/scene';

interface ToolbarProps {
  toolMode: ToolMode;
  onToolChange: (mode: ToolMode) => void;
  onDelete: () => void;
  onSave: () => void;
  onLoad: () => void;
  isSaving: boolean;
  isLoading: boolean;
  hasSelection: boolean;
}

const tools: { mode: ToolMode; icon: React.ReactNode; label: string; shortcut: string }[] = [
  { mode: 'select', icon: <MousePointer2 size={14} />, label: 'Select', shortcut: 'Q' },
  { mode: 'move', icon: <Move size={14} />, label: 'Move', shortcut: 'W' },
  { mode: 'rotate', icon: <RotateCcw size={14} />, label: 'Rotate', shortcut: 'E' },
  { mode: 'scale', icon: <Maximize2 size={14} />, label: 'Scale', shortcut: 'R' },
];

export default function Toolbar({
  toolMode,
  onToolChange,
  onDelete,
  onSave,
  onLoad,
  isSaving,
  isLoading,
  hasSelection,
}: ToolbarProps) {
  return (
    <TooltipProvider delayDuration={300}>
      <div
        className="flex items-center gap-1 px-2 h-10 border-b"
        style={{
          background: 'oklch(var(--toolbar-bg))',
          borderColor: 'oklch(var(--panel-border))',
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-2 pr-3 mr-1 border-r" style={{ borderColor: 'oklch(var(--panel-border))' }}>
          <img src="/assets/generated/blox-studio-logo.dim_128x128.png" alt="Blox Studio" className="w-6 h-6 rounded" />
          <span className="text-xs font-semibold text-foreground tracking-wide">Blox Studio</span>
        </div>

        {/* Tool buttons */}
        <div className="flex items-center gap-0.5">
          {tools.map(tool => (
            <Tooltip key={tool.mode}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => onToolChange(tool.mode)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium transition-all ${
                    toolMode === tool.mode
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
                  }`}
                >
                  {tool.icon}
                  <span>{tool.label}</span>
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                {tool.label} ({tool.shortcut})
              </TooltipContent>
            </Tooltip>
          ))}
        </div>

        <Separator orientation="vertical" className="h-6 mx-1" />

        {/* Delete */}
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={onDelete}
              disabled={!hasSelection}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium transition-all ${
                hasSelection
                  ? 'text-destructive hover:bg-destructive hover:text-destructive-foreground'
                  : 'text-muted-foreground opacity-40 cursor-not-allowed'
              }`}
            >
              <Trash2 size={14} />
              <span>Delete</span>
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="text-xs">Delete (Del)</TooltipContent>
        </Tooltip>

        <div className="flex-1" />

        {/* Save / Load */}
        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={onLoad}
                disabled={isLoading}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-all disabled:opacity-50"
              >
                {isLoading ? <Loader2 size={14} className="animate-spin" /> : <FolderOpen size={14} />}
                <span>Load</span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">Load scene from backend</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={onSave}
                disabled={isSaving}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium bg-primary text-primary-foreground hover:opacity-90 transition-all disabled:opacity-50"
              >
                {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                <span>Save</span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">Save scene to backend</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </TooltipProvider>
  );
}
