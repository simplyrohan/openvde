/// <reference types="emscripten" />
import type { PyodideAPI } from 'pyodide';

type FileSystemType = Parameters<PyodideAPI['FS']['mount']>[0];
export type Pyodide = EmscriptenModule &
  PyodideAPI & {
    FS: PyodideAPI['FS'] & {
      filesystems: {
        IDBFS: FileSystemType;
      };
    };
  };
