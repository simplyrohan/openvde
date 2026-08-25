// export interface MeshData {
//   vertices: ArrayLike<number>;
//   indices: number[];
// }
import * as Comlink from "comlink";
import * as THREE from "three";
import { type PyProxy } from "pyodide/ffi";
import { runScript } from "./pyodide";

export type MeshData = ArrayBuffer;

export type PyModel = PyProxy;
export type PySketch = PyProxy;

export type PyFeatureResult = PyModel | PySketch;

// export interface Model {
//   three?: THREE.Group;
//   data?: MeshData;
//   python?: string;
//   script?: string;
// }
