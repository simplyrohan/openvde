import trimesh

import numpy as np

from build123d import Edge
from OCP.BRepAdaptor import BRepAdaptor_Curve
from OCP.GCPnts import GCPnts_QuasiUniformDeflection


def export_model(model, file_path: str):
    scene = trimesh.Scene()
    faces = model.faces()
    edges = model.edges()

    for ind, face in enumerate(faces):
        verts, tris = face.tessellate(0.1, 0.1)

        if not tris:
            continue

        verts = [[v.X, v.Y, v.Z] for v in verts]

        mesh = trimesh.Trimesh(
            vertices=verts,
            faces=tris,
            process=False,
        )
        name = f"face_{ind}"
        scene.add_geometry(mesh, node_name=name, geom_name=name)

    for ind, edge in enumerate(edges):
        points = np.asarray(tesselate_edge(edge, deflection=0.005))

        path = trimesh.load_path(
            points,
        )
        name = f"edge_{ind}"

        scene.add_geometry(path, node_name=name, geom_name=name)

    scene.export(file_path)


def tesselate_edge(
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

export_model