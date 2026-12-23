from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlparse
import json, sqlite3, uuid

import profile as profile_store

BASE = Path(__file__).resolve().parent
DB = BASE / "automod.db"
STATIC = BASE / "static"
CARS = json.loads((STATIC / "cars.json").read_text(encoding="utf-8"))
# Backward-compatible IDs retained for existing saved builds and API tests.
CARS.extend([
 {"id":"concept","brand":"AutoMod","model":"Concept GT (Openable Flagship)","year":2026,"display":"AutoMod Concept GT — Full Openable + Interior + Engine","category":"Sports","template":"concept","model_file":"/assets/cars/concept.glb"},
 {"id":"coupe","brand":"AutoMod","model":"Grand Touring Coupe","year":2026,"display":"AutoMod Grand Touring Coupe","category":"Sports","template":"coupe","model_file":"/assets/cars/coupe.glb"},
 {"id":"hyper","brand":"AutoMod","model":"Hypercar X","year":2026,"display":"AutoMod Hypercar X","category":"Supercar","template":"supercar","model_file":"/assets/cars/supercar.glb"},
 {"id":"sedan","brand":"AutoMod","model":"Executive Sedan","year":2026,"display":"AutoMod Executive Sedan","category":"Sedan","template":"sedan","model_file":"/assets/cars/sedan.glb"},
 {"id":"suv","brand":"AutoMod","model":"Trail SUV","year":2026,"display":"AutoMod Trail SUV","category":"SUV","template":"suv","model_file":"/assets/cars/suv.glb"},
 {"id":"hatch","brand":"AutoMod","model":"Metro Hatchback","year":2026,"display":"AutoMod Metro Hatchback","category":"Hatchback","template":"hatchback","model_file":"/assets/cars/hatchback.glb"},
 {"id":"pickup","brand":"AutoMod","model":"Ridge Pickup","year":2026,"display":"AutoMod Ridge Pickup","category":"Pickup","template":"pickup","model_file":"/assets/cars/pickup.glb"},
 {"id":"ev","brand":"AutoMod","model":"Volt Electric","year":2026,"display":"AutoMod Volt Electric","category":"Electric","template":"ev","model_file":"/assets/cars/ev.glb"},
 {"id":"classic","brand":"AutoMod","model":"Heritage Classic","year":2026,"display":"AutoMod Heritage Classic","category":"Classic","template":"wagon","model_file":"/assets/cars/wagon.glb"}
])

OPTIONS = {
 "paint":[("midnight","Midnight Black",0),("red","Racing Red",650),("blue","Electric Blue",850),("white","Pearl White",900),("lime","Acid Green",1100),("violet","Deep Violet",1200)],
 "wheels":[("stock","Factory 5-spoke",0),("mesh","Forged Mesh",1800),("turbine","Turbine Aero",2200),("rally","Rally Split-spoke",1600),("deep","Deep Dish",2400)],
 "tyres":[("street","Street Performance",0),("semi","Semi-slick",900),("track","Track Slick",1400),("allterrain","All Terrain",1100)],
 "bumpers":[("factory","Factory",0),("sport","Sport Aero",1250),("wide","Widebody",2600),("track","Track Splitter",1900)],
 "lights":[("standard","LED Standard",0),("matrix","Matrix LED",950),("laser","Laser Projector",1800),("smoked","Smoked",700)],
 "spoilers":[("none","No Spoiler",0),("lip","Ducktail Lip",550),("wing","GT Wing",1450),("active","Active Aero",2300)],
 "mirrors":[("stock","Factory Mirrors",0),("carbon","Carbon Caps",450),("race","Racing Aero Mirrors",750)],
 "brakes":[("standard","Standard Brakes",0),("sport","Sport 4-piston",1400),("ceramic","Carbon Ceramic",4800)],
 "seats":[("comfort","Comfort Leather",0),("sport","Sport Bucket",1200),("race","Carbon Racing",2600),("luxury","Quilted Luxury",1800)],
 "engine":[("factory","Factory Tune",0),("stage1","Stage 1 ECU",950),("stage2","Stage 2 Turbo",2800),("track","Track Built",6200)],
 "exhaust":[("quiet","Quiet OEM",0),("sport","Sport Cat-back",850),("titanium","Titanium System",1900),("valved","Valved Performance",2400)],
 "suspension":[("comfort","Comfort",0),("lowered","Lowered Springs",700),("coilover","Adjustable Coilovers",1900),("air","Air Suspension",3200)],
 "interior":[("black","Obsidian",0),("tan","Saddle Tan",650),("red","Crimson",850),("cream","Ivory",900)]
}
def db():
    con=sqlite3.connect(DB); con.row_factory=sqlite3.Row
    con.execute("CREATE TABLE IF NOT EXISTS builds(id TEXT PRIMARY KEY,name TEXT,car_id TEXT,config TEXT,created_at TEXT DEFAULT CURRENT_TIMESTAMP)")
    profile_store.ensure_profile_table(con)
    return con
class Handler(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".js": "application/javascript",
        ".mjs": "application/javascript",
        ".wasm": "application/wasm",
        ".glb": "model/gltf-binary",
        ".gltf": "model/gltf+json",
    }
    def __init__(self,*a,**kw): super().__init__(*a,directory=str(STATIC),**kw)
    def sendj(self,data,status=200):
        body=json.dumps(data).encode(); self.send_response(status); self.send_header("Content-Type","application/json"); self.send_header("Content-Length",str(len(body))); self.end_headers(); self.wfile.write(body)
    def do_GET(self):
        p=urlparse(self.path).path
        if p=="/api/cars": return self.sendj({"cars":CARS,"options":{k:[{"id":i,"name":n,"price":v} for i,n,v in x] for k,x in OPTIONS.items()}})
        if p=="/api/builds":
            con=db(); rows=[dict(r) for r in con.execute("SELECT * FROM builds ORDER BY created_at DESC")]; con.close(); return self.sendj(rows)
        if p=="/api/profile":
            con=db()
            try: return self.sendj(profile_store.get_profile(con))
            finally: con.close()
        return super().do_GET()
    def do_POST(self):
        length=int(self.headers.get("Content-Length",0))
        body=self.rfile.read(length) if length>0 else b""
        if urlparse(self.path).path!="/api/builds": return self.sendj({"error":"Not found"},404)
        try:
            x=json.loads(body)
            if x.get("car_id") not in [c["id"] for c in CARS]: return self.sendj({"error":"Unknown car"},400)
            bid=uuid.uuid4().hex[:8]; con=db(); con.execute("INSERT INTO builds(id,name,car_id,config) VALUES(?,?,?,?)",(bid,str(x.get("name","My build"))[:80],x["car_id"],json.dumps(x.get("config",{})))); con.commit(); con.close()
            return self.sendj({"id":bid},201)
        except Exception as e: return self.sendj({"error":str(e)},400)
    def do_PUT(self):
        length=int(self.headers.get("Content-Length",0))
        body=self.rfile.read(length) if length>0 else b""
        if urlparse(self.path).path!="/api/profile": return self.sendj({"error":"Not found"},404)
        try:
            payload=json.loads(body)
            con=db()
            try: return self.sendj(profile_store.save_profile(con,payload))
            finally: con.close()
        except Exception as e: return self.sendj({"error":str(e)},400)
    def do_DELETE(self):
        p=urlparse(self.path).path
        if p=="/api/profile":
            con=db()
            try: return self.sendj(profile_store.reset_profile(con))
            finally: con.close()
        if p.startswith("/api/builds/"):
            bid=p.rsplit("/",1)[-1]; con=db(); con.execute("DELETE FROM builds WHERE id=?",(bid,)); con.commit(); con.close(); return self.sendj({"deleted":True})
        return self.sendj({"error":"Not found"},404)
    def log_message(self,fmt,*args): print("AutoMod:",fmt%args)
if __name__=="__main__":
    db().close(); print("AutoMod: http://127.0.0.1:8000"); ThreadingHTTPServer(("127.0.0.1",8000),Handler).serve_forever()
