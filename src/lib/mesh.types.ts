import { type PyProxy } from 'pyodide/ffi';

export type MeshData = ArrayBuffer;

export interface PlaneData {
  type: 'plane';
  normal: [number, number, number];
  constant: number;
}

export type PrimitiveData = MeshData | PlaneData;

export type PyModel = PyProxy;
export type PySketch = PyProxy;

export type PyFeatureResult = PyModel;
