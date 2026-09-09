import * as THREE from 'three';
import { LineMaterial } from 'three/examples/jsm/Addons.js';

export const colors = {
  default: 0xc9cdcf,
  selected: 0x57c1ff,
  hovered: 0x1957c1ff,
};

export const defaultMesh = new THREE.MeshPhysicalMaterial({
  color: colors.default,
});

export const hoveredMesh = new THREE.MeshPhysicalMaterial({
  color: colors.hovered,
});

export const selectedMesh = new THREE.MeshPhysicalMaterial({
  color: colors.selected,
});

// lines
export const defaultLines = new LineMaterial({
  color: 0xffffff,
  linewidth: 5,
});

export const hoveredLines = new LineMaterial({
  color: colors.hovered,
  linewidth: 5,
});

export const selectedLines = new LineMaterial({
  color: colors.selected,
  linewidth: 5,
});

export const materials = {
  edge: {
    selected: selectedLines,
    hovered: hoveredLines,
    default: defaultLines,
  },
  face: {
    selected: selectedMesh,
    hovered: hoveredMesh,
    default: defaultMesh,
  },
};
