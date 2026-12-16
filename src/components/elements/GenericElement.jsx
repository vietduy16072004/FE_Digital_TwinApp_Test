import { appearance } from './surface.js';
import { useMeasure } from '../../store/measurement.js';
import React, { useRef } from 'react';
import { TransformControls } from '@react-three/drei';
import { meshTransform } from './meshTransform.js';
import useConstructionStore from '../../store/useConstructionStore.js';

/**
 * GenericElement - Mesh hiển thị vật thể 3D
 */
const GenericElement = ({ element, isSelected, surface, plane }) => {
  const measuring = useMeasure(state => state.mode);
  const mesh = useRef();
  const translationSnap = useConstructionStore(state => state.translationSnap);
  const rotationSnap = useConstructionStore(state => state.rotationSnap);
  const mode = useConstructionStore(state => state.transformMode);
  const updateTransform = useConstructionStore(state => state.updateTransform);
  const multi = useConstructionStore(state => state.selection.includes(element.id));
  const selectElement = useConstructionStore(state => state.selectElement);

  const getGeometry = () => {
    switch (element.type) {
      case 'CYLINDER': return <cylinderGeometry args={[0.5, 0.5, 1.5, 32]} />;
      case 'CONE': return <coneGeometry args={[0.5, 1.5, 32]} />;
      default: return <boxGeometry args={[1, 1, 1]} />;
    }
  };

  return (
    <>
      <mesh
        ref={mesh}
        userData={{ elementId: element.id }}
        {...meshTransform(element)}
        onClick={(e) => {
          if (plane && plane.distanceToPoint(e.point) < 0) return;
          e.stopPropagation();
          if (useMeasure.getState().pick(e.point)) return;
          if (e.ctrlKey || e.metaKey) useConstructionStore.getState().toggleSelection(element.id);
          else selectElement(element.id);
        }}
        castShadow
        receiveShadow
      >
        {getGeometry()}
        <meshStandardMaterial
          clippingPlanes={plane ? [plane] : null}
          {...appearance(surface, element.type, multi || isSelected)}
          metalness={0.7}
          roughness={0.2}
        />
      </mesh>
      {isSelected && !measuring && !element.locked && (
        <TransformControls
          enabled={!element.savingTransform}
          object={mesh}
          mode={mode}
          translationSnap={translationSnap}
          rotationSnap={rotationSnap}
          onMouseUp={() => {
            const { position, rotation } = mesh.current;
            updateTransform(element.id, position.toArray(), [rotation.x, rotation.y, rotation.z]);
          }}
        />
      )}
    </>
  );
};

export default GenericElement;
