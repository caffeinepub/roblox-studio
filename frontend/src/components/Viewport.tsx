import { useRef, useState, useCallback } from 'react';
import { Canvas, ThreeEvent, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls, TransformControls, Grid, GizmoHelper, GizmoViewport } from '@react-three/drei';
import { Mesh, Plane, Vector3, Raycaster, Vector2 } from 'three';
import { SceneObject as SceneObjectType, ObjectType } from '../backend';
import { ToolMode, PlacementType } from '../types/scene';
import SceneObject from './SceneObject';
import * as THREE from 'three';

interface ViewportProps {
  objects: SceneObjectType[];
  selectedId: bigint | null;
  toolMode: ToolMode;
  placementType: PlacementType;
  onSelectObject: (id: bigint | null) => void;
  onPlaceObject: (position: { x: number; y: number; z: number }) => void;
  onTransformEnd: (id: bigint, position: { x: number; y: number; z: number }, rotation: { x: number; y: number; z: number }, scale: { x: number; y: number; z: number }) => void;
}

const GROUND_PLANE = new Plane(new Vector3(0, 1, 0), 0);

function SceneContent({
  objects,
  selectedId,
  toolMode,
  placementType,
  onSelectObject,
  onPlaceObject,
  onTransformEnd,
}: ViewportProps) {
  const orbitRef = useRef<any>(null);
  const transformRef = useRef<any>(null);
  const [previewPos, setPreviewPos] = useState<[number, number, number] | null>(null);
  const { raycaster, camera, gl } = useThree();

  const selectedObject = objects.find(o => o.id === selectedId);

  const selectedMeshRef = useRef<THREE.Group>(null);

  const handleBaseplatePointerMove = useCallback((e: ThreeEvent<PointerEvent>) => {
    if (!placementType) return;
    e.stopPropagation();
    const point = e.point;
    const snapped: [number, number, number] = [
      Math.round(point.x),
      0.5,
      Math.round(point.z),
    ];
    setPreviewPos(snapped);
  }, [placementType]);

  const handleBaseplateClick = useCallback((e: ThreeEvent<MouseEvent>) => {
    if (!placementType) return;
    e.stopPropagation();
    const point = e.point;
    onPlaceObject({
      x: Math.round(point.x),
      y: 0.5,
      z: Math.round(point.z),
    });
  }, [placementType, onPlaceObject]);

  const handleBaseplatePointerLeave = useCallback(() => {
    setPreviewPos(null);
  }, []);

  const handleCanvasClick = useCallback((e: ThreeEvent<MouseEvent>) => {
    if (placementType) return;
    onSelectObject(null);
  }, [placementType, onSelectObject]);

  const handleTransformMouseDown = useCallback(() => {
    if (orbitRef.current) orbitRef.current.enabled = false;
  }, []);

  const handleTransformMouseUp = useCallback(() => {
    if (orbitRef.current) orbitRef.current.enabled = true;
    if (selectedObject && selectedMeshRef.current) {
      const pos = selectedMeshRef.current.position;
      const rot = selectedMeshRef.current.rotation;
      const sc = selectedMeshRef.current.scale;
      onTransformEnd(
        selectedObject.id,
        { x: pos.x, y: pos.y, z: pos.z },
        { x: rot.x, y: rot.y, z: rot.z },
        { x: sc.x, y: sc.y, z: sc.z }
      );
    }
  }, [selectedObject, onTransformEnd]);

  const getTransformMode = (): 'translate' | 'rotate' | 'scale' => {
    if (toolMode === 'move') return 'translate';
    if (toolMode === 'rotate') return 'rotate';
    if (toolMode === 'scale') return 'scale';
    return 'translate';
  };

  const showTransformGizmo = selectedObject && (toolMode === 'move' || toolMode === 'rotate' || toolMode === 'scale');

  const getPreviewGeometry = () => {
    switch (placementType) {
      case ObjectType.sphere: return <sphereGeometry args={[0.5, 32, 32]} />;
      case ObjectType.cylinder: return <cylinderGeometry args={[0.5, 0.5, 1, 32]} />;
      case ObjectType.cone: return <coneGeometry args={[0.5, 1, 32]} />;
      default: return <boxGeometry args={[1, 1, 1]} />;
    }
  };

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight
        position={[10, 20, 10]}
        intensity={1.2}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />
      <directionalLight position={[-10, 10, -10]} intensity={0.3} />

      {/* Baseplate */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        onPointerMove={handleBaseplatePointerMove}
        onClick={handleBaseplateClick}
        onPointerLeave={handleBaseplatePointerLeave}
      >
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#2a3a2a" roughness={0.9} />
      </mesh>

      {/* Grid */}
      <Grid
        args={[200, 200]}
        position={[0, 0.001, 0]}
        cellSize={1}
        cellThickness={0.5}
        cellColor="#3a4a3a"
        sectionSize={5}
        sectionThickness={1}
        sectionColor="#4a6a4a"
        fadeDistance={80}
        fadeStrength={1}
        followCamera={false}
        infiniteGrid={false}
      />

      {/* Placement preview */}
      {placementType && previewPos && (
        <mesh position={previewPos}>
          {getPreviewGeometry()}
          <meshBasicMaterial color="#4d9fff" transparent opacity={0.5} wireframe={false} />
        </mesh>
      )}

      {/* Scene objects */}
      {objects.map(obj => (
        <group
          key={obj.id.toString()}
          ref={obj.id === selectedId ? selectedMeshRef : undefined}
          position={[obj.position.x, obj.position.y, obj.position.z]}
          rotation={[obj.rotation.x, obj.rotation.y, obj.rotation.z]}
          scale={[obj.scale.x, obj.scale.y, obj.scale.z]}
        >
          <SceneObject
            object={obj}
            isSelected={obj.id === selectedId}
            onClick={(id, e) => {
              if (!placementType) {
                e.stopPropagation();
                onSelectObject(id);
              }
            }}
          />
        </group>
      ))}

      {/* Transform gizmo */}
      {showTransformGizmo && selectedMeshRef.current && (
        <TransformControls
          ref={transformRef}
          object={selectedMeshRef.current}
          mode={getTransformMode()}
          onMouseDown={handleTransformMouseDown}
          onMouseUp={handleTransformMouseUp}
        />
      )}

      {/* Invisible click catcher for deselect */}
      <mesh
        position={[0, -0.1, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        onClick={handleCanvasClick}
        visible={false}
      >
        <planeGeometry args={[1000, 1000]} />
        <meshBasicMaterial />
      </mesh>

      <OrbitControls
        ref={orbitRef}
        makeDefault
        mouseButtons={{
          LEFT: 0,   // ROTATE
          MIDDLE: 1, // DOLLY
          RIGHT: 2,  // PAN
        }}
        enableDamping
        dampingFactor={0.05}
      />

      <GizmoHelper alignment="bottom-right" margin={[60, 60]}>
        <GizmoViewport axisColors={['#ff4444', '#44ff44', '#4488ff']} labelColor="white" />
      </GizmoHelper>
    </>
  );
}

export default function Viewport(props: ViewportProps) {
  return (
    <div className="w-full h-full" style={{ cursor: props.placementType ? 'crosshair' : 'default' }}>
      <Canvas
        shadows
        camera={{ position: [15, 12, 15], fov: 50, near: 0.1, far: 1000 }}
        gl={{ antialias: true }}
        style={{ background: '#1a2030' }}
      >
        <SceneContent {...props} />
      </Canvas>
    </div>
  );
}
