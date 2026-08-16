# OpenVDE

A Visual Design Environment to generate version-controlled build123d projects.

## What is OpenVDE

OpenVDE can be thought of as an IDE (Integrated Developement Environment) for CAD. It looks and functions just like a standard CAD software (like OnShape by PTC or Fusion360 by AutoDesk) but internally structures itself into build123d files that can be directly modified and used with Git. Representing parts in text allows for advanced dependency trees between parts and assemblies, seamless collaborative editting, and true parametric modeling. All this without losing on the intuitive GUI of graphical CAD.

## Structure

OpenVDE uses Tauri to support mobile, desktop, and web platforms. At it's core, OpenVDE generates Python files that use build123d. On native (mobile and desktop) builds with Tauri, `PyO3` is used to embed CPython and run `build123d` natively. On web builds, `pyodide` is used to run build123d through WASM.
