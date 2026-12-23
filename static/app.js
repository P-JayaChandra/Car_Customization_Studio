const $=s=>document.querySelector(s);
const viewer=$("#carViewer");
let modelUrl=viewer.getAttribute("src"),modelLabel="Porsche 911 Carrera 4S (Coupe preview)",currentMode="exterior",currentTab="paint",catalogue=[],selectedCarId="generic-coupe";
const defaultConfig={
 bodyColor:"#b8c5d4",finish:"0.15",metallic:.65,roughness:.24,
 trimColor:"#1f242b",trimMetallic:.45,trimRoughness:.35,
 wheelColor:"#171a20",wheelMetallic:.78,wheelRoughness:.26,tyreColor:"#1b1e23",
 glassTint:"#6d8296",glassOpacity:.65,
 headlightColor:"#f5f9ff",taillightColor:"#cc1d24",
 seatColor:"#8f1d24",seatRoughness:.58,
 cabinColor:"#20242b",cabinAccentColor:"#4a505a",
 carpetColor:"#181a1f",
 carbonColor:"#22262e",carbonRoughness:.32
};
let config={...defaultConfig};
const EXTERIOR_TABS=[["paint","PAINT"],["trim","TRIM"],["wheels","WHEELS"],["glass","GLASS"],["lights","LIGHTS"]];
const INTERIOR_TABS=[["seats","SEATS"],["cabin","CABIN"],["carpet","CARPET"],["carbon","CARBON"]];
const defaultUrl="/assets/cars/coupe.glb";
function hexRgb(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)}
function materials(){return viewer.model?.materials||[]}
function matchMaterials(pred){return materials().filter(m=>pred(m.name||""));}
function findBodyMaterials(){
 const exclude=/glass|window|windshield|tyre|tire|rubber|plastic|trim|chrome|wheel|rim|alloy|disc|brake|caliper|lamp|light|taillight|headlight|projector|signal|interior|seat|leather|carpet|dashboard|floormat|logo|badge|license|carbon|intake|void|mechanical|hardware|dome/i;
 const explicit=matchMaterials(n=>/paint|body_color|bodycolor|car_paint|carpaint/i.test(n)&&!exclude.test(n));
 if(explicit.length)return explicit;
 return matchMaterials(n=>!exclude.test(n)&&!/metal/i.test(n));
}
function findTrimMaterials(){
 return matchMaterials(n=>/trim|plastic|chrome|metal_chrome|m_chrome|m_black|brushed/i.test(n)&&!/paint|glass|window|light|lamp|wheel|rim|alloy|disc|tire|tyre|interior|seat|leather|carpet/i.test(n));
}
function findWheelMaterials(){
 return matchMaterials(n=>/wheel|rim|alloy|disc|metal_gray/i.test(n)&&!/brake|disc_pad|interior|dash/i.test(n));
}
function findTyreMaterials(){
 return matchMaterials(n=>/tyre|tire|rubber/i.test(n));
}
function findGlassMaterials(){
 return matchMaterials(n=>/glass|window|windshield/i.test(n)&&!/light|lamp|taillight|headlight|projector|signal/i.test(n));
}
function findHeadlightMaterials(){
 return matchMaterials(n=>/light_white|projector_glass|headlight|m_lights|^lights$/i.test(n));
}
function findTaillightMaterials(){
 return matchMaterials(n=>/light_red|taillight|tail_light|brakelight|turn_signal/i.test(n));
}
function findSeatMaterials(){
 return matchMaterials(n=>/leather|seat|upholstery|alcantara/i.test(n));
}
function findCabinMaterials(){
 return matchMaterials(n=>/interior|dashboard|dash|console|cabin|door_panel/i.test(n));
}
function findCarpetMaterials(){
 return matchMaterials(n=>/carpet|floormat|floor_mat/i.test(n));
}
function findCarbonMaterials(){
 return matchMaterials(n=>/carbon/i.test(n));
}
function setPbrColor(mats,hex,alpha=1,metallic=null,roughness=null){
 let count=0;
 for(const m of mats){
  const p=m.pbrMetallicRoughness;
  try{
   p.setBaseColorFactor([...hexRgb(hex),alpha]);
   if(metallic!==null)p.setMetallicFactor(Number(metallic));
   if(roughness!==null)p.setRoughnessFactor(Number(roughness));
   count++;
  }catch(e){}
 }
 return count;
}
function applyBody(quiet=false){
 if(!viewer.model)return 0;
 const targets=findBodyMaterials();
 const count=setPbrColor(targets,config.bodyColor,1,config.metallic,config.roughness);
 if(!quiet)$("#notice").textContent=count?`Body paint applied to: ${targets.map(m=>m.name||"unnamed").join(", ")}.`:"No editable body material detected in this model.";
 return count;
}
function applyTrim(quiet=false){
 if(!viewer.model)return 0;
 const targets=findTrimMaterials();
 const count=setPbrColor(targets,config.trimColor,1,config.trimMetallic,config.trimRoughness);
 if(!quiet)$("#notice").textContent=count?`Exterior trim updated on: ${targets.map(m=>m.name||"unnamed").join(", ")}.`:"No separate exterior trim/chrome material found in this model.";
 return count;
}
function applyGlass(quiet=false){
 if(!viewer.model)return 0;
 const targets=findGlassMaterials();
 const count=setPbrColor(targets,config.glassTint,Number(config.glassOpacity));
 if(!quiet)$("#notice").textContent=count?`Glass tint applied to ${count} material(s).`:"No glass material names found. This model may use combined materials.";
 return count;
}
function applyWheels(quiet=false){
 if(!viewer.model)return 0;
 const rimCount=setPbrColor(findWheelMaterials(),config.wheelColor,1,config.wheelMetallic,config.wheelRoughness);
 const tyreCount=setPbrColor(findTyreMaterials(),config.tyreColor,1,0.05,0.88);
 if(!quiet)$("#notice").textContent=(rimCount||tyreCount)?`Updated ${rimCount} rim material(s) and ${tyreCount} tyre material(s).`:"No separately named wheel/tyre materials found in this model.";
 return rimCount+tyreCount;
}
function applyLights(quiet=false){
 if(!viewer.model)return 0;
 const front=setPbrColor(findHeadlightMaterials(),config.headlightColor,0.92,0.1,0.08);
 const rear=setPbrColor(findTaillightMaterials(),config.taillightColor,0.9,0.1,0.12);
 if(!quiet)$("#notice").textContent=(front||rear)?`Updated ${front} headlight and ${rear} taillight material(s).`:"No separately named light materials found in this model.";
 return front+rear;
}
function applySeats(quiet=false){
 if(!viewer.model)return 0;
 const targets=findSeatMaterials();
 const count=setPbrColor(targets,config.seatColor,1,0.04,config.seatRoughness);
 if(!quiet)$("#notice").textContent=count?`Seat/leather upholstery updated on: ${targets.map(m=>m.name||"unnamed").join(", ")}.`:"This model has no separate seat/leather materials. Try the Ferrari 458 (supercar) for full interior customization.";
 return count;
}
function applyCabin(quiet=false){
 if(!viewer.model)return 0;
 const targets=findCabinMaterials();
 let count=0;
 targets.forEach((m,i)=>{
  const hex=/light/i.test(m.name||"")?config.cabinAccentColor:config.cabinColor;
  count+=setPbrColor([m],hex,1,0.08,0.68);
 });
 if(!quiet)$("#notice").textContent=count?`Cabin/dashboard trim updated on: ${targets.map(m=>m.name||"unnamed").join(", ")}.`:"This model has no separate interior cabin materials. Try the Ferrari 458 (supercar).";
 return count;
}
function applyCarpet(quiet=false){
 if(!viewer.model)return 0;
 const targets=findCarpetMaterials();
 const count=setPbrColor(targets,config.carpetColor,1,0.0,0.95);
 if(!quiet)$("#notice").textContent=count?`Carpet/floor mats updated on: ${targets.map(m=>m.name||"unnamed").join(", ")}.`:"This model has no separate carpet/floor-mat materials.";
 return count;
}
function applyCarbon(quiet=false){
 if(!viewer.model)return 0;
 const targets=findCarbonMaterials();
 const count=setPbrColor(targets,config.carbonColor,1,0.35,config.carbonRoughness);
 if(!quiet)$("#notice").textContent=count?`Carbon accent trim updated on: ${targets.map(m=>m.name||"unnamed").join(", ")}.`:"This model has no separate carbon fiber materials.";
 return count;
}
function swatchRow(targetId,colors){
 return `<div class="mini-swatches">${colors.map(([hex,label])=>`<button type="button" class="mini-swatch" data-fill="${targetId}" data-hex="${hex}" style="--swatch:${hex}" title="${escapeHtml(label)}"></button>`).join("")}</div>`;
}
function updateZoneStatus(){
 const host=$("#zoneStatus");if(!host)return;
 if(!viewer.model){host.className="zone-status";host.textContent="Loading model materials…";return;}
 if(currentMode==="exterior"){
  const parts=[
   findBodyMaterials().length?"Paint":null,
   findTrimMaterials().length?"Trim":null,
   (findWheelMaterials().length||findTyreMaterials().length)?"Wheels":null,
   findGlassMaterials().length?"Glass":null,
   (findHeadlightMaterials().length||findTaillightMaterials().length)?"Lights":null
  ].filter(Boolean);
  host.className=parts.length?"zone-status supported":"zone-status";
  host.textContent=parts.length?`Exterior editable: ${parts.join(" · ")}`:"No separate exterior materials detected.";
 }else{
  const parts=[
   findSeatMaterials().length?"Seats":null,
   findCabinMaterials().length?"Cabin":null,
   findCarpetMaterials().length?"Carpet":null,
   findCarbonMaterials().length?"Carbon":null
  ].filter(Boolean);
  host.className=parts.length?"zone-status supported":"zone-status";
  if(parts.length){
   host.innerHTML=`Interior editable: <b>${escapeHtml(parts.join(" · "))}</b>`;
  }else{
   host.innerHTML=`This preview is an exterior shell with no separate cabin materials.<button type="button" id="loadFerrariInterior">LOAD FERRARI 458 (FULL INTERIOR)</button>`;
   $("#loadFerrariInterior")?.addEventListener("click",()=>{
    selectedCarId="hyper";
    loadModel("/assets/cars/supercar.glb","Ferrari 458 Italia · Full Interior","GLB · DRACO");
   });
  }
 }
}
function renderTabs(){
 const host=$("#tabs");if(!host)return;
 const list=currentMode==="interior"?INTERIOR_TABS:EXTERIOR_TABS;
 host.classList.toggle("interior-tabs",currentMode==="interior");
 host.innerHTML=list.map(([id,label])=>`<button type="button" class="tab ${id===currentTab?"active":""}" data-tab="${id}">${label}</button>`).join("");
 host.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>setTab(b.dataset.tab)));
}
function setMode(mode){
 currentMode=mode==="interior"?"interior":"exterior";
 document.querySelectorAll("#modeSwitch .mode-btn").forEach(b=>{
  const active=b.dataset.mode===currentMode;
  b.classList.toggle("active",active);
  b.setAttribute("aria-selected",String(active));
 });
 const allowed=(currentMode==="interior"?INTERIOR_TABS:EXTERIOR_TABS).map(([id])=>id);
 if(!allowed.includes(currentTab))currentTab=allowed[0];
 renderTabs();
 updateZoneStatus();
 setTab(currentTab);
}
function setTab(tab){
 currentTab=tab;
 renderTabs();
 updateZoneStatus();
 const panels={
  paint:`<div class="control-block"><label>BODY COLOUR</label><div class="color-line"><input type="color" id="bodyColor" value="${config.bodyColor}"><span id="colorHex">${config.bodyColor.toUpperCase()}</span></div>${swatchRow("bodyColor",[["#b8c5d4","Silver"],["#151922","Obsidian"],["#b3212d","Rosso Red"],["#164b80","Sapphire"],["#f1f0e8","Pearl"],["#d8f36a","Acid Lime"],["#1e4d38","British Green"]])}</div><div class="control-block"><label>PAINT FINISH</label><select id="finish"><option value="0.15">Gloss</option><option value="0.65">Satin</option><option value="1">Matte</option><option value="0">Metallic</option></select></div><div class="control-block"><label class="range-label"><span>METALLIC</span><b id="metallicVal">${Number(config.metallic).toFixed(2)}</b></label><input id="metallic" type="range" min="0" max="1" step=".01" value="${config.metallic}"></div><div class="control-block"><label class="range-label"><span>ROUGHNESS</span><b id="roughnessVal">${Number(config.roughness).toFixed(2)}</b></label><input id="roughness" type="range" min="0" max="1" step=".01" value="${config.roughness}"></div>`,
  trim:`<div class="control-block"><label>AERO / CHROME / TRIM COLOUR</label><div class="color-line"><input type="color" id="trimColor" value="${config.trimColor}"><span id="trimColorHex">${config.trimColor.toUpperCase()}</span></div>${swatchRow("trimColor",[["#1f242b","Gloss Black"],["#525963","Gunmetal"],["#d4d8de","Brushed Silver"],["#8b6d43","Bronze"],["#d8f36a","Acid Accent"]])}</div><div class="control-block"><label class="range-label"><span>TRIM METALLIC</span><b id="trimMetallicVal">${Number(config.trimMetallic).toFixed(2)}</b></label><input id="trimMetallic" type="range" min="0" max="1" step=".01" value="${config.trimMetallic}"></div><div class="control-block"><label class="range-label"><span>TRIM ROUGHNESS</span><b id="trimRoughnessVal">${Number(config.trimRoughness).toFixed(2)}</b></label><input id="trimRoughness" type="range" min="0" max="1" step=".01" value="${config.trimRoughness}"></div><p class="hint">Updates separate trim, chrome, grille, and plastic materials.</p>`,
  wheels:`<div class="control-block"><label>RIM / ALLOY COLOUR</label><div class="color-line"><input type="color" id="wheelColor" value="${config.wheelColor}"><span id="wheelColorHex">${config.wheelColor.toUpperCase()}</span></div>${swatchRow("wheelColor",[["#171a20","Stealth Black"],["#c9cfd6","Alloy Silver"],["#5d646e","Gunmetal"],["#947144","Bronze"],["#cfa63b","Rally Gold"]])}</div><div class="control-block"><label>TYRE RUBBER</label><div class="color-line"><input type="color" id="tyreColor" value="${config.tyreColor}"><span id="tyreColorHex">${config.tyreColor.toUpperCase()}</span></div></div><div class="control-block"><label class="range-label"><span>RIM ROUGHNESS</span><b id="wheelRoughnessVal">${Number(config.wheelRoughness).toFixed(2)}</b></label><input id="wheelRoughness" type="range" min="0" max="1" step=".01" value="${config.wheelRoughness}"></div>`,
  glass:`<div class="control-block"><label>WINDOW TINT</label><div class="color-line"><input type="color" id="glassTint" value="${config.glassTint}"><span id="glassTintHex">${config.glassTint.toUpperCase()}</span></div>${swatchRow("glassTint",[["#9ec0d9","Clear Sky"],["#6d8296","Factory Tint"],["#2b333d","Smoked"],["#0e1116","Limo Black"],["#2e5446","Emerald UV"]])}</div><div class="control-block"><label class="range-label"><span>TINT OPACITY</span><b id="glassOpacityVal">${Math.round(config.glassOpacity*100)}%</b></label><input id="glassOpacity" type="range" min="0.2" max="0.95" step=".05" value="${config.glassOpacity}"></div>`,
  lights:`<div class="control-block"><label>HEADLIGHTS / DRL</label><div class="color-line"><input type="color" id="headlightColor" value="${config.headlightColor}"><span id="headlightColorHex">${config.headlightColor.toUpperCase()}</span></div>${swatchRow("headlightColor",[["#f5f9ff","Xenon White"],["#93d5ff","Ice Blue"],["#ffd166","Warm Amber"],["#d8f36a","Track Lime"]])}</div><div class="control-block"><label>TAILLIGHTS</label><div class="color-line"><input type="color" id="taillightColor" value="${config.taillightColor}"><span id="taillightColorHex">${config.taillightColor.toUpperCase()}</span></div>${swatchRow("taillightColor",[["#cc1d24","Factory Red"],["#7a0e16","Cherry"],["#2d2426","Smoked Dark"]])}</div><p class="hint">Applies to separate headlight, projector, and taillight materials.</p>`,
  seats:`<div class="control-block"><label>SEAT / LEATHER COLOUR</label><div class="color-line"><input type="color" id="seatColor" value="${config.seatColor}"><span id="seatColorHex">${config.seatColor.toUpperCase()}</span></div>${swatchRow("seatColor",[["#1b1d22","Obsidian"],["#8f1d24","Racing Red"],["#8c5a32","Saddle Tan"],["#b88952","Cognac"],["#e8dfd2","Ivory"],["#1f3554","Navy"]])}</div><div class="control-block"><label class="range-label"><span>LEATHER FINISH (MATTE ↔ GLOSS)</span><b id="seatRoughnessVal">${Number(config.seatRoughness).toFixed(2)}</b></label><input id="seatRoughness" type="range" min="0.25" max="0.95" step=".01" value="${config.seatRoughness}"></div><button type="button" class="secondary-btn" id="jumpInteriorCam">ZOOM TO COCKPIT</button>`,
  cabin:`<div class="control-block"><label>DASHBOARD / DARK TRIM</label><div class="color-line"><input type="color" id="cabinColor" value="${config.cabinColor}"><span id="cabinColorHex">${config.cabinColor.toUpperCase()}</span></div>${swatchRow("cabinColor",[["#20242b","Charcoal"],["#121417","Jet Black"],["#3b2b20","Espresso"],["#242d3b","Slate Blue"]])}</div><div class="control-block"><label>UPPER CABIN / LIGHT TRIM</label><div class="color-line"><input type="color" id="cabinAccentColor" value="${config.cabinAccentColor}"><span id="cabinAccentColorHex">${config.cabinAccentColor.toUpperCase()}</span></div></div><button type="button" class="secondary-btn" id="jumpInteriorCam">ZOOM TO COCKPIT</button>`,
  carpet:`<div class="control-block"><label>CARPET &amp; FLOOR MATS</label><div class="color-line"><input type="color" id="carpetColor" value="${config.carpetColor}"><span id="carpetColorHex">${config.carpetColor.toUpperCase()}</span></div>${swatchRow("carpetColor",[["#181a1f","Black"],["#3a3d42","Graphite"],["#5c1c22","Crimson"],["#5e4631","Mocha"]])}</div><button type="button" class="secondary-btn" id="jumpInteriorCam">ZOOM TO COCKPIT</button>`,
  carbon:`<div class="control-block"><label>CARBON / CONSOLE ACCENT</label><div class="color-line"><input type="color" id="carbonColor" value="${config.carbonColor}"><span id="carbonColorHex">${config.carbonColor.toUpperCase()}</span></div>${swatchRow("carbonColor",[["#22262e","Raw Carbon"],["#14161a","Forged Black"],["#3f4652","Titanium Weave"],["#6b1d24","Red Carbon"]])}</div><div class="control-block"><label class="range-label"><span>CARBON CLEARCOAT ROUGHNESS</span><b id="carbonRoughnessVal">${Number(config.carbonRoughness).toFixed(2)}</b></label><input id="carbonRoughness" type="range" min="0.1" max="0.9" step=".01" value="${config.carbonRoughness}"></div>`
 };
 $("#tabContent").innerHTML=panels[tab]||panels.paint;
 const colorApply={
  bodyColor:()=>applyBody(),
  trimColor:()=>applyTrim(),
  wheelColor:()=>applyWheels(),
  tyreColor:()=>applyWheels(),
  glassTint:()=>applyGlass(),
  headlightColor:()=>applyLights(),
  taillightColor:()=>applyLights(),
  seatColor:()=>applySeats(),
  cabinColor:()=>applyCabin(),
  cabinAccentColor:()=>applyCabin(),
  carpetColor:()=>applyCarpet(),
  carbonColor:()=>applyCarbon()
 };
 $("#tabContent").querySelectorAll("input[type=color]").forEach(el=>el.addEventListener("input",()=>{
  config[el.id]=el.value;
  const hexEl=el.id==="bodyColor"?$("#colorHex"):$("#"+el.id+"Hex");
  if(hexEl)hexEl.textContent=el.value.toUpperCase();
  colorApply[el.id]?.();
 }));
 $("#tabContent").querySelectorAll("[data-fill]").forEach(btn=>btn.addEventListener("click",()=>{
  const target=$("#"+btn.dataset.fill);if(!target)return;
  target.value=btn.dataset.hex;
  target.dispatchEvent(new Event("input"));
 }));
 const rangeBindings=[
  ["metallic","metallicVal",v=>Number(v).toFixed(2),()=>applyBody()],
  ["roughness","roughnessVal",v=>Number(v).toFixed(2),()=>applyBody()],
  ["trimMetallic","trimMetallicVal",v=>Number(v).toFixed(2),()=>applyTrim()],
  ["trimRoughness","trimRoughnessVal",v=>Number(v).toFixed(2),()=>applyTrim()],
  ["wheelRoughness","wheelRoughnessVal",v=>Number(v).toFixed(2),()=>applyWheels()],
  ["glassOpacity","glassOpacityVal",v=>`${Math.round(Number(v)*100)}%`,()=>applyGlass()],
  ["seatRoughness","seatRoughnessVal",v=>Number(v).toFixed(2),()=>applySeats()],
  ["carbonRoughness","carbonRoughnessVal",v=>Number(v).toFixed(2),()=>applyCarbon()]
 ];
 for(const [id,labelId,fmt,fn] of rangeBindings){
  const el=$("#"+id);if(!el)continue;
  el.addEventListener("input",()=>{
   config[id]=Number(el.value);
   const lbl=$("#"+labelId);if(lbl)lbl.textContent=fmt(el.value);
   fn();
  });
 }
 const finish=$("#finish");
 if(finish){
  finish.value=config.finish;
  finish.addEventListener("change",()=>{
   config.finish=finish.value;config.roughness=Number(finish.value);
   if($("#roughness"))$("#roughness").value=config.roughness;
   if($("#roughnessVal"))$("#roughnessVal").textContent=Number(config.roughness).toFixed(2);
   applyBody();
  });
 }
 $("#jumpInteriorCam")?.addEventListener("click",focusCockpit);
}
function focusCockpit(){
 viewer.cameraOrbit="145deg 78deg 1.15m";
 viewer.fieldOfView="45deg";
 viewer.jumpCameraToGoal();
 $("#notice").textContent="Cockpit view active. Click RESET VIEW to return to the exterior.";
}
document.querySelectorAll("#modeSwitch .mode-btn").forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.mode)));
document.querySelectorAll(".swatch").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".swatch").forEach(x=>x.classList.remove("active"));b.classList.add("active");config.bodyColor=b.dataset.color;currentMode="exterior";setMode("exterior");setTab("paint");applyBody()}));
function loadModel(url,name,format){
 if(modelUrl&&modelUrl.startsWith("blob:"))URL.revokeObjectURL(modelUrl);
 modelUrl=url;modelLabel=name;viewer.src=url;$("#modelName").textContent=name;$("#modelFormat").textContent=format;$("#vehicleTitle").textContent=name.toUpperCase().slice(0,35);
 $("#notice").textContent="Loading 3D model…";
}
viewer.addEventListener("load",()=>{
  const extApplied=[applyBody(true)?"paint":null,applyTrim(true)?"trim":null,applyWheels(true)?"wheels":null,applyGlass(true)?"glass":null,applyLights(true)?"lights":null].filter(Boolean);
  const intApplied=[applySeats(true)?"seats":null,applyCabin(true)?"cabin":null,applyCarpet(true)?"carpet":null,applyCarbon(true)?"carbon":null].filter(Boolean);
  updateZoneStatus();
  $("#notice").textContent=`Loaded ${modelLabel}. Exterior: ${extApplied.join(", ")||"none"}. Interior: ${intApplied.join(", ")||"none"}.`;
});
viewer.addEventListener("error",()=>{$("#notice").textContent="Demo model could not be reached. Upload a local GLB/GLTF model to continue."});
$("#modelFile").addEventListener("change",e=>{const file=e.target.files[0];if(!file)return;if(!/\.(glb|gltf)$/i.test(file.name)){alert("Please choose a .GLB or .GLTF file.");return;}const url=URL.createObjectURL(file);loadModel(url,file.name,file.name.split(".").pop().toUpperCase());$("#modelPreset").value="upload";});
$("#modelPreset").addEventListener("change",e=>{if(e.target.value==="upload")$("#modelFile").click()});
const dz=$("#dropZone");["dragenter","dragover"].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.add("dragging")}));["dragleave","drop"].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.remove("dragging")}));dz.addEventListener("drop",e=>{const file=e.dataTransfer.files[0];if(file){const dt=new DataTransfer();dt.items.add(file);$("#modelFile").files=dt.files;$("#modelFile").dispatchEvent(new Event("change"))}});
$("#interiorCam")?.addEventListener("click",focusCockpit);
$("#resetCamera").onclick=()=>{viewer.cameraOrbit="35deg 75deg auto";viewer.fieldOfView="30deg";viewer.jumpCameraToGoal()};
$("#fullscreen").onclick=()=>{$("#viewerWrap").requestFullscreen?.()};
$("#resetBuild").onclick=()=>{config={...defaultConfig};setTab(currentTab);applyBody(true);applyTrim(true);applyWheels(true);applyGlass(true);applyLights(true);applySeats(true);applyCabin(true);applyCarpet(true);applyCarbon(true);$("#notice").textContent="All exterior and interior modifications reset to defaults.";};
function snapshot(){return {name:modelLabel,car_id:selectedCarId,modelUrl:modelUrl.startsWith("blob:")?"LOCAL_UPLOAD":modelUrl,config:{...config},savedAt:new Date().toISOString()}}
$("#saveBuild").onclick=async()=>{const name=prompt("Name this configuration",modelLabel+" Custom");if(name===null)return;const data=snapshot();data.name=name;try{const r=await fetch("/api/builds",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,car_id:selectedCarId,config:data})});if(!r.ok)throw new Error("Save failed");await garage();$("#notice").textContent="Configuration saved to your local garage."}catch(e){localSave(data);$("#notice").textContent="Saved in this browser. Backend save was unavailable."}};
function localSave(item){const all=JSON.parse(localStorage.getItem("automod-builds")||"[]");all.unshift(item);localStorage.setItem("automod-builds",JSON.stringify(all))}
$("#exportConfig").onclick=()=>{const blob=new Blob([JSON.stringify(snapshot(),null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="automod-build.json";a.click();URL.revokeObjectURL(a.href)};
async function garage(){let rows=[];try{rows=await(await fetch("/api/builds")).json()}catch(e){}const local=JSON.parse(localStorage.getItem("automod-builds")||"[]");const all=[...local,...rows];$("#saved").innerHTML=all.length?all.map(x=>`<div class="saved-card"><b>${escapeHtml(x.name||"Custom build")}</b><span>${escapeHtml(x.car_id||x.modelUrl||"Local model")}</span></div>`).join(""):"No saved builds yet.";const countEl=$("#profileBuildCount");if(countEl)countEl.textContent=String(all.length);}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
async function initCatalogue(){
 try{catalogue=await (await fetch("/cars.json")).json();}catch(e){catalogue=[];}
 const count=$("#catalogueCount");if(count)count.textContent=`${catalogue.length.toLocaleString()} local catalogue entries`;
 renderCars(catalogue.slice(0,45));
}
function renderCars(rows){const host=$("#carResults");if(!host)return;host.innerHTML=rows.length?rows.slice(0,80).map(c=>`<button class="car-result ${c.id===selectedCarId?'active':''}" data-car="${escapeHtml(c.id)}"><span><b>${escapeHtml(c.brand)} ${escapeHtml(c.model)}</b><small>${c.year} · ${escapeHtml(c.category)}</small></span><em>LOCAL PREVIEW</em></button>`).join(""):'<div class="catalogue-empty">No matching cars. Try another brand or model.</div>';
 host.querySelectorAll("[data-car]").forEach(btn=>btn.addEventListener("click",()=>selectCar(btn.dataset.car)));
}
function selectCar(id){const car=catalogue.find(x=>x.id===id);if(!car)return;selectedCarId=car.id;loadModel(car.model_file,`${car.brand} ${car.model} ${car.year} · generic preview`,"GLB · LOCAL");$("#modelPreset").value="catalogue";const note=$("#notice");if(note)note.textContent=`${car.display} selected. The bundled preview is a generic ${car.category.toLowerCase()} template, not an exact manufacturer replica. Import a licensed model-specific GLB for accurate geometry.`;renderCars(filteredCars());}
function filteredCars(){const q=($("#carSearch")?.value||"").trim().toLowerCase();if(!q)return catalogue.slice(0,45);return catalogue.filter(c=>`${c.brand} ${c.model} ${c.year} ${c.category}`.toLowerCase().includes(q)).slice(0,80)}
$("#carSearch")?.addEventListener("input",()=>renderCars(filteredCars()));
const defaultProfile={display_name:"Driver",handle:"@driver",location:"",bio:"",preferred_units:"metric",favorite_category:"",accent_color:"#d8f36a",stats:{saved_builds_count:0,favorite_car_id:null}};
function initials(name){const parts=String(name||"DR").trim().split(/\s+/).filter(Boolean);return parts.slice(0,2).map(p=>p[0]).join("").toUpperCase()||"DR";}
function contrastInk(hex){
 if(!/^#[0-9a-fA-F]{6}$/.test(hex||""))return "#11170b";
 const [r,g,b]=hexRgb(hex).map(v=>v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4));
 const luminance=0.2126*r+0.7152*g+0.0722*b;
 return luminance>0.45?"#11170b":"#f8fafc";
}
function applyAccent(color){if(/^#[0-9a-fA-F]{6}$/.test(color||"")){document.documentElement.style.setProperty("--acid",color);document.documentElement.style.setProperty("--accent-ink",contrastInk(color));const hex=$("#profileAccentHex");if(hex)hex.textContent=color.toUpperCase();const tHex=$("#themeAccentHex");if(tHex)tHex.textContent=color.toUpperCase();const tInput=$("#themeAccent");if(tInput&&tInput.value.toLowerCase()!==color.toLowerCase())tInput.value=color;}}
function renderProfile(p){
 const data={...defaultProfile,...p,stats:{...defaultProfile.stats,...(p?.stats||{})}};
 if(!$("#profileCardName"))return;
 $("#profileAvatar").textContent=initials(data.display_name);
 $("#profileCardName").textContent=data.display_name;
 $("#profileCardHandle").textContent=data.handle;
 $("#profileCardBio").textContent=data.bio||"Add a short bio to personalize your local studio.";
 $("#profileCardLocation").textContent=data.location||"Location not set";
 $("#profileCardUnits").textContent=data.preferred_units==="imperial"?"Imperial":"Metric";
 $("#profileCardCategory").textContent=data.favorite_category||"Any category";
 $("#profileBuildCount").textContent=String(data.stats.saved_builds_count??0);
 $("#profileFavCar").textContent=data.stats.favorite_car_id?String(data.stats.favorite_car_id).slice(0,12).toUpperCase():"—";
 $("#profileDisplayName").value=data.display_name;
 $("#profileHandle").value=data.handle;
 $("#profileLocation").value=data.location;
 $("#profileBio").value=data.bio;
 $("#profileUnits").value=data.preferred_units;
 $("#profileCategory").value=data.favorite_category;
 $("#profileAccent").value=data.accent_color;
 if(!localStorage.getItem("automod-theme"))applyAccent(data.accent_color);
}
async function loadProfile(){
 try{const r=await fetch("/api/profile");if(!r.ok)throw new Error("Profile load failed");const p=await r.json();localStorage.setItem("automod-profile",JSON.stringify(p));renderProfile(p);}
 catch(e){const cached=JSON.parse(localStorage.getItem("automod-profile")||"null");renderProfile(cached||defaultProfile);}
}
$("#profileAccent")?.addEventListener("input",e=>applyTheme({...theme,accent:e.target.value}));
$("#profileForm")?.addEventListener("submit",async e=>{
 e.preventDefault();
 const payload={display_name:$("#profileDisplayName").value.trim(),handle:$("#profileHandle").value.trim(),location:$("#profileLocation").value.trim(),bio:$("#profileBio").value.trim(),preferred_units:$("#profileUnits").value,favorite_category:$("#profileCategory").value,accent_color:$("#profileAccent").value};
 const note=$("#profileNotice");
 try{
  const r=await fetch("/api/profile",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
  const body=await r.json();
  if(!r.ok){if(note)note.textContent=body.error||"Could not save profile.";return;}
  localStorage.setItem("automod-profile",JSON.stringify(body));renderProfile(body);
  if(note)note.textContent="Profile saved to your local studio database.";
 }catch(err){
  const merged={...defaultProfile,...payload};
  localStorage.setItem("automod-profile",JSON.stringify(merged));renderProfile(merged);
  if(note)note.textContent="Saved in this browser. Backend profile save was unavailable.";
 }
});
$("#resetProfileBtn")?.addEventListener("click",async()=>{
 const note=$("#profileNotice");
 try{const r=await fetch("/api/profile",{method:"DELETE"});if(!r.ok)throw new Error("Reset failed");const p=await r.json();localStorage.setItem("automod-profile",JSON.stringify(p));renderProfile(p);if(note)note.textContent="Profile reset to defaults.";}
 catch(err){localStorage.removeItem("automod-profile");renderProfile(defaultProfile);if(note)note.textContent="Profile reset locally.";}
});
const THEME_FONTS={
 sans:"Inter, system-ui, Arial, sans-serif",
 display:"'Trebuchet MS', 'Segoe UI', system-ui, sans-serif",
 mono:"'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
};
const THEME_DENSITY={compact:"12px",default:"18px",spacious:"26px"};
const THEME_PRESETS={
 lime:{bg:"#080b0f",panel:"#111820",surface:"#0b1117",line:"#26313c",accent:"#d8f36a",text:"#f1f4f6",muted:"#8996a3",stage:"#34424b",radius:0,font:"sans",density:"default",exposure:1.15,shadow:1.2,autoRotate:true,reducedMotion:false},
 cyan:{bg:"#060b14",panel:"#0e1624",surface:"#08101c",line:"#1f3148",accent:"#38d9ff",text:"#e8f1fb",muted:"#8198b3",stage:"#1b3a52",radius:6,font:"display",density:"default",exposure:1.2,shadow:1.1,autoRotate:true,reducedMotion:false},
 crimson:{bg:"#0d0a0b",panel:"#191315",surface:"#120d0f",line:"#35262a",accent:"#ff4d5a",text:"#f5ecee",muted:"#a58e93",stage:"#45262b",radius:2,font:"display",density:"compact",exposure:1.25,shadow:1.35,autoRotate:true,reducedMotion:false},
 gold:{bg:"#0b0a08",panel:"#171410",surface:"#100e0b",line:"#362e23",accent:"#f5c542",text:"#f4f0e8",muted:"#9f9583",stage:"#473d2c",radius:4,font:"sans",density:"spacious",exposure:1.1,shadow:1.25,autoRotate:true,reducedMotion:false},
 light:{bg:"#eef2f6",panel:"#ffffff",surface:"#f5f7fa",line:"#d0d8e2",accent:"#2563eb",text:"#111827",muted:"#5b6676",stage:"#cbd5e1",radius:10,font:"sans",density:"default",exposure:1.05,shadow:0.9,autoRotate:true,reducedMotion:false}
};
let activeThemePreset="lime";
let theme={...THEME_PRESETS.lime};
function applyTheme(t,persist=true){
 theme={...THEME_PRESETS.lime,...t};
 const root=document.documentElement.style;
 root.setProperty("--bg",theme.bg);
 root.setProperty("--panel",theme.panel);
 root.setProperty("--surface",theme.surface);
 root.setProperty("--line",theme.line);
 root.setProperty("--white",theme.text);
 root.setProperty("--muted",theme.muted);
 root.setProperty("--stage-glow",theme.stage);
 root.setProperty("--radius",`${Number(theme.radius)||0}px`);
 root.setProperty("--font",THEME_FONTS[theme.font]||THEME_FONTS.sans);
 root.setProperty("--panel-pad",THEME_DENSITY[theme.density]||THEME_DENSITY.default);
 applyAccent(theme.accent);
 document.documentElement.classList.toggle("reduced-motion",Boolean(theme.reducedMotion));
 if(viewer){
  viewer.exposure=Number(theme.exposure);
  viewer.shadowIntensity=Number(theme.shadow);
  if(theme.autoRotate&&!theme.reducedMotion)viewer.setAttribute("auto-rotate","");
  else viewer.removeAttribute("auto-rotate");
 }
 const pairs=[["themeBg",theme.bg],["themePanel",theme.panel],["themeSurface",theme.surface],["themeLine",theme.line],["themeAccent",theme.accent],["themeText",theme.text],["themeMuted",theme.muted],["themeStage",theme.stage]];
 for(const [id,val] of pairs){const el=$("#"+id);if(el)el.value=val;const hx=$("#"+id+"Hex");if(hx)hx.textContent=String(val).toUpperCase();}
 if($("#themeRadius"))$("#themeRadius").value=String(theme.radius);
 if($("#themeRadiusVal"))$("#themeRadiusVal").textContent=`${theme.radius}px`;
 if($("#themeFont"))$("#themeFont").value=theme.font;
 if($("#themeDensity"))$("#themeDensity").value=theme.density;
 if($("#themeExposure"))$("#themeExposure").value=String(theme.exposure);
 if($("#themeExposureVal"))$("#themeExposureVal").textContent=Number(theme.exposure).toFixed(2);
 if($("#themeShadow"))$("#themeShadow").value=String(theme.shadow);
 if($("#themeShadowVal"))$("#themeShadowVal").textContent=Number(theme.shadow).toFixed(2);
 if($("#themeAutoRotate"))$("#themeAutoRotate").checked=Boolean(theme.autoRotate);
 if($("#themeReducedMotion"))$("#themeReducedMotion").checked=Boolean(theme.reducedMotion);
 document.querySelectorAll("#themePresets [data-preset]").forEach(b=>b.classList.toggle("active",b.dataset.preset===activeThemePreset));
 if(persist)localStorage.setItem("automod-theme",JSON.stringify({preset:activeThemePreset,theme}));
}
function toggleThemeDrawer(open){
 const drawer=$("#themeDrawer"),backdrop=$("#themeBackdrop"),btn=$("#openTheme");
 if(!drawer||!backdrop)return;
 drawer.classList.toggle("open",open);
 backdrop.classList.toggle("open",open);
 drawer.setAttribute("aria-hidden",String(!open));
 if(btn)btn.setAttribute("aria-expanded",String(open));
}
function initTheme(){
 try{
  const saved=JSON.parse(localStorage.getItem("automod-theme")||"null");
  if(saved?.theme){activeThemePreset=saved.preset||"custom";applyTheme(saved.theme,false);}
  else applyTheme(THEME_PRESETS.lime,false);
 }catch(e){applyTheme(THEME_PRESETS.lime,false);}
 $("#openTheme")?.addEventListener("click",()=>toggleThemeDrawer(true));
 $("#closeTheme")?.addEventListener("click",()=>toggleThemeDrawer(false));
 $("#themeBackdrop")?.addEventListener("click",()=>toggleThemeDrawer(false));
 document.addEventListener("keydown",e=>{if(e.key==="Escape")toggleThemeDrawer(false);});
 document.querySelectorAll("#themePresets [data-preset]").forEach(btn=>btn.addEventListener("click",()=>{
  const key=btn.dataset.preset;if(!THEME_PRESETS[key])return;
  activeThemePreset=key;applyTheme(THEME_PRESETS[key]);
  const note=$("#themeNotice");if(note)note.textContent=`Applied "${btn.textContent.trim()}" preset.`;
 }));
 const colorMap={themeBg:"bg",themePanel:"panel",themeSurface:"surface",themeLine:"line",themeAccent:"accent",themeText:"text",themeMuted:"muted",themeStage:"stage"};
 for(const [id,key] of Object.entries(colorMap)){
  $("#"+id)?.addEventListener("input",e=>{activeThemePreset="custom";applyTheme({...theme,[key]:e.target.value});});
 }
 $("#themeRadius")?.addEventListener("input",e=>{activeThemePreset="custom";applyTheme({...theme,radius:Number(e.target.value)});});
 $("#themeFont")?.addEventListener("change",e=>{activeThemePreset="custom";applyTheme({...theme,font:e.target.value});});
 $("#themeDensity")?.addEventListener("change",e=>{activeThemePreset="custom";applyTheme({...theme,density:e.target.value});});
 $("#themeExposure")?.addEventListener("input",e=>{applyTheme({...theme,exposure:Number(e.target.value)});});
 $("#themeShadow")?.addEventListener("input",e=>{applyTheme({...theme,shadow:Number(e.target.value)});});
 $("#themeAutoRotate")?.addEventListener("change",e=>{applyTheme({...theme,autoRotate:e.target.checked});});
 $("#themeReducedMotion")?.addEventListener("change",e=>{applyTheme({...theme,reducedMotion:e.target.checked});});
 $("#exportThemeBtn")?.addEventListener("click",()=>{
  const blob=new Blob([JSON.stringify({preset:activeThemePreset,theme},null,2)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="automod-theme.json";a.click();URL.revokeObjectURL(a.href);
 });
 $("#resetThemeBtn")?.addEventListener("click",()=>{
  activeThemePreset="lime";localStorage.removeItem("automod-theme");applyTheme(THEME_PRESETS.lime,false);
  const note=$("#themeNotice");if(note)note.textContent="Theme reset to AutoMod Lime defaults.";
 });
}
initTheme();
initCatalogue();
setMode("exterior");loadProfile();garage();
