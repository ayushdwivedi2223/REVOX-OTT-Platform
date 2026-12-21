from bson import ObjectId
def serialize(doc):
    if not doc:return None
    out=dict(doc);out["_id"]=str(out["_id"])
    for k,v in list(out.items()):
        if isinstance(v,ObjectId):out[k]=str(v)
    return out
