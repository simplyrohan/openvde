import trimesh

import numpy as np

from build123d import Edge
from OCP.BRepAdaptor import BRepAdaptor_Curve
from OCP.GCPnts import GCPnts_QuasiUniformDeflection


def trimeshWrapCallbackFaces(vertices, faces):
    return trimesh.Trimesh(
        vertices=vertices,
        faces=faces,
        process=False,
    )


def tesselateEdge(
    edge: Edge,
    deflection: float = 0.1,
) -> list[tuple[float, float, float]]:
    curve = BRepAdaptor_Curve(edge.wrapped)

    tess = GCPnts_QuasiUniformDeflection(
        curve,
        deflection,
    )

    if not tess.IsDone():
        raise RuntimeError("Edge tessellation failed")

    points = []

    for i in range(1, tess.NbPoints() + 1):
        # OCCT arrays/indexing here are 1-based
        u = tess.Parameter(i)
        p = curve.Value(u)

        points.append((p.X(), p.Y(), p.Z()))

    return points


def trimeshWrapCallbackVerts(edge):
    points = np.asarray(tesselateEdge(edge, deflection=0.005))

    return trimesh.load_path(
        points,
    )


def trimeshWrapGeom(scene, mesh, node_name, geom_name):
    scene.add_geometry(mesh, node_name=node_name, geom_name=geom_name)


def trimeshWrapExport(scene, name):
    scene.export(name)


(trimeshWrapCallbackFaces, trimeshWrapCallbackVerts, trimeshWrapGeom, trimeshWrapExport)
