import numpy as np
import trimesh
from build123d import Edge, Plane
from OCP.BRep import BRep_Tool
from OCP.BRepAdaptor import BRepAdaptor_Curve
from OCP.GCPnts import GCPnts_QuasiUniformDeflection
from OCP.TopAbs import TopAbs_Orientation, TopAbs_ShapeEnum
from OCP.TopExp import TopExp
from OCP.TopLoc import TopLoc_Location
from OCP.TopoDS import TopoDS
from trimesh.path import Path3D
from trimesh.path.entities import Line

try:
    from OCP.collections import (
        IndexedDataMap_TopoDS_Shape_List_TopoDS_Shape_TopTools_ShapeMapHasher as EdgeFaceMap,
    )
except ImportError:
    from OCP.TopTools import TopTools_IndexedDataMapOfShapeListOfShape as EdgeFaceMap


def export_plane(plane: Plane):
    normal = plane.z_dir.normalized()
    return {
        "type": "plane",
        "normal": list(normal),
        "constant": -normal.dot(plane.origin),
    }


def export_model(model, file_path: str):
    scene = trimesh.Scene()
    faces = model.faces()
    edges = model.edges()

    model.mesh(
        0.1,
        0.1,
    )

    edge_faces = EdgeFaceMap()

    TopExp.MapShapesAndAncestors_s(
        model.wrapped,
        TopAbs_ShapeEnum.TopAbs_EDGE,
        TopAbs_ShapeEnum.TopAbs_FACE,
        edge_faces,
    )
    for index, face in enumerate(faces):
        data = triangulate_face(face)

        if data is None:
            continue

        vertices, triangles = data

        mesh = trimesh.Trimesh(
            vertices=vertices,
            faces=triangles,
            process=False,
        )

        name = f"face_{index}"

        scene.add_geometry(
            mesh,
            node_name=name,
            geom_name=name,
        )

    for index, edge in enumerate(edges):
        points = triangulated_edge(
            edge,
            edge_faces,
        )

        if points is None or len(points) < 2:
            continue

        path = make_path(points)

        name = f"edge_{index}"

        scene.add_geometry(
            path,
            node_name=name,
            geom_name=name,
        )

    scene.export(file_path)

def triangulated_edge(
    edge,
    edge_faces,
):
    if not edge_faces.Contains(edge.wrapped):
        return None

    faces = edge_faces.FindFromKey(edge.wrapped)

    if faces.IsEmpty():
        return None

    face = TopoDS.Face(faces.First())

    loc = TopLoc_Location()

    tri = BRep_Tool.Triangulation_s(
        face,
        loc,
    )

    if tri is None:
        return None

    # get the polyline OCCT generated for this actual BRep edge
    # while meshing the face.
    poly = BRep_Tool.PolygonOnTriangulation_s(
        edge.wrapped,
        tri,
        loc,
    )

    if poly is None:
        return None

    transform = loc.Transformation()

    points = np.empty(
        (poly.NbNodes(), 3),
        dtype=np.float32,
    )

    for i in range(1, poly.NbNodes() + 1):
        # poly.Node(i) is an index into tri's node array
        p = tri.Node(poly.Node(i)).Transformed(transform)

        points[i - 1] = (
            p.X(),
            p.Y(),
            p.Z(),
        )

    return points


def triangulate_face(face):
    loc = TopLoc_Location()

    tri = BRep_Tool.Triangulation_s(
        face.wrapped,
        loc,
    )

    if tri is None:
        return None

    transform = loc.Transformation()

    vertices = np.empty(
        (tri.NbNodes(), 3),
        dtype=np.float32,
    )

    for i in range(1, tri.NbNodes() + 1):
        p = tri.Node(i).Transformed(transform)

        vertices[i - 1] = (
            p.X(),
            p.Y(),
            p.Z(),
        )

    triangles = np.empty(
        (tri.NbTriangles(), 3),
        dtype=np.int32,
    )

    reversed_face = face.wrapped.Orientation() == TopAbs_Orientation.TopAbs_REVERSED

    for i in range(1, tri.NbTriangles() + 1):
        t = tri.Triangle(i)

        a = t.Value(1) - 1
        b = t.Value(2) - 1
        c = t.Value(3) - 1

        if reversed_face:
            triangles[i - 1] = (a, c, b)
        else:
            triangles[i - 1] = (a, b, c)

    return vertices, triangles


def make_path(points: np.ndarray) -> Path3D:
    return Path3D(
        vertices=points,
        entities=[Line(np.arange(len(points), dtype=np.int64))],
        process=False,
    )
