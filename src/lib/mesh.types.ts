// export interface MeshData {
//   vertices: ArrayLike<number>;
//   indices: number[];
// }
import { type PyProxy } from 'pyodide/ffi';

export type MeshData = ArrayBuffer;

export type PyModel = PyProxy;
export type PySketch = PyProxy;

export type PyFeatureResult = PyModel;

// export interface Model {
//   three?: THREE.Group;
//   data?: MeshData;
//   python?: string;
//   script?: string;
// }
