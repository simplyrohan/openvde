import json


def export_primitive(model, file_path):
    if isinstance(model, Plane):
        return json.dumps(export_plane(model))
    export_model(model, file_path)


export_primitive
