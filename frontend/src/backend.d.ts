import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Rotation {
    x: number;
    y: number;
    z: number;
}
export interface Position {
    x: number;
    y: number;
    z: number;
}
export interface SceneObject {
    id: ObjectId;
    rotation: Rotation;
    name: string;
    color: Color;
    scale: Scale;
    position: Position;
    objectType: ObjectType;
}
export interface Color {
    a: number;
    b: number;
    g: number;
    r: number;
}
export interface Scale {
    x: number;
    y: number;
    z: number;
}
export type ObjectId = bigint;
export interface Scene {
    objects: Array<SceneObject>;
}
export enum ObjectType {
    cone = "cone",
    cube = "cube",
    cylinder = "cylinder",
    sphere = "sphere"
}
export interface backendInterface {
    addObject(objectType: ObjectType, position: Position, rotation: Rotation, scale: Scale, color: Color, name: string): Promise<ObjectId>;
    clearScene(): Promise<void>;
    getAllObjects(): Promise<Array<SceneObject>>;
    getObject(id: ObjectId): Promise<SceneObject>;
    getScene(): Promise<Scene>;
    loadScene(): Promise<Scene>;
    removeObject(id: ObjectId): Promise<void>;
    saveScene(scene: Scene): Promise<void>;
    updateObject(id: ObjectId, position: Position, rotation: Rotation, scale: Scale, color: Color, name: string): Promise<void>;
}
