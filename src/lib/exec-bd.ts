import type { PyodideAPI } from "pyodide";

if (import.meta.env.VITE_WEB) {
  var { runScript } = await import("./pyodide");
}

export async function execBD(script: string) {
  let part = script.split("\n").at(-1);
  console.log(`extracting ${part}`);

  script += `
vertices, triangles = ${part}.part.tessellate(tolerance=0.1, angular_tolerance=0.1)

flat_vertices = []
for v in vertices:
    flat_vertices.extend([v.X, v.Y, v.Z])

flat_indices = []
for t in triangles:
    flat_indices.extend(list(t))

mesh_data = {
    "vertices": flat_vertices,
    "indices": flat_indices
}

mesh_data
`;

  console.log("running script...");

  if (import.meta.env.VITE_WEB) {
    return await runScript(script);
  } else {
    throw "Unsupported env";
  }
}
