import { ObjectType, SceneObject, Position, Rotation, Scale, Color } from '../backend';

export type { ObjectType, SceneObject, Position, Rotation, Scale, Color };

export type ToolMode = 'select' | 'move' | 'rotate' | 'scale';

export type PlacementType = ObjectType | null;

export interface SceneState {
  objects: SceneObject[];
  selectedId: bigint | null;
  toolMode: ToolMode;
  placementType: PlacementType;
}
