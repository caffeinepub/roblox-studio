import { useRef, useMemo } from 'react';
import { Mesh, Color as ThreeColor } from 'three';
import { ThreeEvent } from '@react-three/fiber';
import { SceneObject as SceneObjectType, ObjectType } from '../backend';

interface SceneObjectProps {
  object: SceneObjectType;
  isSelected: boolean;
  onClick: (id: bigint, e: ThreeEvent<MouseEvent>) => void;
}

function colorToHex(color: { r: number; g: number; b: number }): string {
  const r = Math.round(color.r * 255);
  const g = Math.round(color.g * 255);
  const b = Math.round(color.b * 255);
  return `rgb(${r},${g},${b})`;
}

export default function SceneObject({ object, isSelected, onClick }: SceneObjectProps) {
  const meshRef = useRef<Mesh>(null);

  const color = useMemo(() => colorToHex(object.color), [object.color]);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onClick(object.id, e);
  };

  const position: [number, number, number] = [
    object.position.x,
    object.position.y,
    object.position.z,
  ];
  const rotation: [number, number, number] = [
    object.rotation.x,
    object.rotation.y,
    object.rotation.z,
  ];
  const scale: [number, number, number] = [
    object.scale.x,
    object.scale.y,
    object.scale.z,
  ];

  const renderGeometry = () => {
    switch (object.objectType) {
      case ObjectType.cube:
        return <boxGeometry args={[1, 1, 1]} />;
      case ObjectType.sphere:
        return <sphereGeometry args={[0.5, 32, 32]} />;
      case ObjectType.cylinder:
        return <cylinderGeometry args={[0.5, 0.5, 1, 32]} />;
      case ObjectType.cone:
        return <coneGeometry args={[0.5, 1, 32]} />;
      default:
        return <boxGeometry args={[1, 1, 1]} />;
    }
  };

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh
        ref={meshRef}
        onClick={handleClick}
        castShadow
        receiveShadow
      >
        {renderGeometry()}
        <meshStandardMaterial
          color={color}
          emissive={isSelected ? '#1a6aff' : '#000000'}
          emissiveIntensity={isSelected ? 0.3 : 0}
          roughness={0.6}
          metalness={0.1}
        />
      </mesh>
      {isSelected && (
        <mesh>
          {object.objectType === ObjectType.sphere
            ? <sphereGeometry args={[0.52, 32, 32]} />
            : object.objectType === ObjectType.cylinder
            ? <cylinderGeometry args={[0.52, 0.52, 1.02, 32]} />
            : object.objectType === ObjectType.cone
            ? <coneGeometry args={[0.52, 1.02, 32]} />
            : <boxGeometry args={[1.02, 1.02, 1.02]} />
          }
          <meshBasicMaterial color="#4d9fff" wireframe transparent opacity={0.5} />
        </mesh>
      )}
    </group>
  );
}
