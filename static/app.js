const $=s=>document.querySelector(s);
const viewer=$("#carViewer");
let modelUrl=viewer.getAttribute("src"),modelLabel="Porsche 911 Carrera 4S (Coupe preview)",currentTab="paint",catalogue=[],selectedCarId="generic-coupe";
let config={bodyColor:"#b8c5d4",finish:"0.15",metallic:.65,roughness:.24,glassTint:"#6d8296",wheelColor:"#171a20"};
const defaultUrl="/assets/cars/coupe.glb";
function hexRgb(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)}
function materials(){return viewer.model?.materials||[]}
function findBodyMaterials(){
 const mats=materials();
 const exclude=/glass|window|windshield|tyre|tire|rubber|plastic|trim|chrome|wheel|rim|alloy|disc|brake|caliper|lamp|light|taillight|headlight|projector|signal|interior|seat|leather|carpet|dashboard|floormat|logo|badge|license|carbon|intake|void|mechanical|hardware|dome/i;
 const explicit=mats.filter(m=>/paint|body_color|bodycolor|car_paint|carpaint/i.test(m.name||"")&&!exclude.test(m.name||""));
 if(explicit.length)return explicit;
 return mats.filter(m=>!exclude.test(m.name||"")&&!/metal/i.test(m.name||""));
}
function applyBody(){
 if(!viewer.model)return;
 const targets=findBodyMaterials();
 let count=0;
 for(const m of targets){
   const p=m.pbrMetallicRoughness;
   try{p.setBaseColorFactor([...hexRgb(config.bodyColor),1]);p.setMetallicFactor(Number(config.metallic));p.setRoughnessFactor(Number(config.roughness));count++}catch(e){}
 }
 $("#notice").textContent=count?`Paint applied to ${count} body material(s): ${targets.map(m=>m.name||"unnamed").join(", ")}.`:"Model loaded. No editable body material was detected.";
}
function applyGlass(){
 if(!viewer.model)return;
 let count=0;
 for(const m of materials()){
   const name=m.name||"";
   if(/glass|window|windshield/i.test(name)&&!/light|lamp|taillight|headlight|projector|signal/i.test(name)){
     try{m.pbrMetallicRoughness.setBaseColorFactor([...hexRgb(config.glassTint),.65]);count++}catch(e){}
   }
 }
 $("#notice").textContent=count?`Glass tint applied to ${count} glass material(s).`:"No glass material names found. This model may use combined materials.";
}
function applyWheels(){
 if(!viewer.model)return;
 let count=0;
 for(const m of materials())if(/wheel|rim|alloy|disc/i.test(m.name||"")){try{m.pbrMetallicRoughness.setBaseColorFactor([...hexRgb(config.wheelColor),1]);count++}catch(e){}}
 $("#notice").textContent=count?`Wheel finish applied to ${count} wheel material(s).`:"No separately named wheel materials found in this model.";
}
function setTab(tab){
 currentTab=tab;document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));
 const panels={
 paint:`<div class="control-block"><label>BODY COLOUR</label><div class="color-line"><input type="color" id="bodyColor" value="${config.bodyColor}"><span id="colorHex">${config.bodyColor.toUpperCase()}</span></div></div><div class="control-block"><label>PAINT FINISH</label><select id="finish"><option value="0.15">Gloss</option><option value="0.65">Satin</option><option value="1">Matte</option><option value="0">Metallic</option></select></div><div class="control-block"><label>METALLIC</label><input id="metallic" type="range" min="0" max="1" step=".01" value="${config.metallic}"></div><div class="control-block"><label>ROUGHNESS</label><input id="roughness" type="range" min="0" max="1" step=".01" value="${config.roughness}"></div>`,
 wheels:`<div class="control-block"><label>WHEEL / RIM COLOUR</label><div class="color-line"><input type="color" id="wheelColor" value="${config.wheelColor}"><span>${config.wheelColor.toUpperCase()}</span></div></div><p class="hint">Wheel colour updates materials named wheel, rim or alloy. For wheel design and size swaps, import a model with separate wheel meshes.</p>`,
 glass:`<div class="control-block"><label>WINDOW TINT</label><div class="color-line"><input type="color" id="glassTint" value="${config.glassTint}"><span>${config.glassTint.toUpperCase()}</span></div></div><p class="hint">Applies to separate glass/window materials where available.</p>`,
 parts:`<div class="part-list"><div><b>Body kits / bumpers</b><span>Requires separate compatible meshes</span></div><div><b>Spoiler / wing</b><span>Requires spoiler mesh in imported model</span></div><div><b>Brakes / calipers</b><span>Requires separate brake meshes</span></div><div><b>Seats / interior</b><span>Requires named interior materials</span></div><div><b>Lights / exhaust / mirrors</b><span>Requires separate meshes or materials</span></div></div><p class="hint">This studio edits real model geometry/materials. It will not pretend a part has been changed if that part is absent from the imported model.</p>`
 };
 $("#tabContent").innerHTML=panels[tab];
 $("#tabContent").querySelectorAll("input[type=color]").forEach(el=>el.addEventListener("input",()=>{config[el.id]=el.value;if(el.id==="bodyColor"){const t=$("#colorHex");if(t)t.textContent=el.value.toUpperCase();applyBody()}if(el.id==="wheelColor")applyWheels();if(el.id==="glassTint")applyGlass()}));
 ["metallic","roughness"].forEach(id=>{const el=$("#"+id);if(el)el.addEventListener("input",()=>{config[id]=Number(el.value);applyBody()})});
 const finish=$("#finish");if(finish){finish.value=config.finish;finish.addEventListener("change",()=>{config.finish=finish.value;config.roughness=Number(finish.value);$("#roughness").value=config.roughness;applyBody()})}
}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>setTab(b.dataset.tab)));
document.querySelectorAll(".swatch").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".swatch").forEach(x=>x.classList.remove("active"));b.classList.add("active");config.bodyColor=b.dataset.color;setTab("paint");applyBody()}));
function loadModel(url,name,format){
 if(modelUrl&&modelUrl.startsWith("blob:"))URL.revokeObjectURL(modelUrl);
 modelUrl=url;modelLabel=name;viewer.src=url;$("#modelName").textContent=name;$("#modelFormat").textContent=format;$("#vehicleTitle").textContent=name.toUpperCase().slice(0,35);
 $("#notice").textContent="Loading 3D model…";
}
viewer.addEventListener("load",()=>{
  const hasPaint=findBodyMaterials().length>0;
  const hasWheels=materials().some(m=>/wheel|rim|alloy|disc/i.test(m.name||""));
  const hasGlass=materials().some(m=>/glass|window|windshield/i.test(m.name||"")&&!/light|lamp|taillight|headlight|projector|signal/i.test(m.name||""));
  if(hasPaint)applyBody();
  if(hasWheels)applyWheels();
  if(hasGlass)applyGlass();
  $("#notice").textContent=`Loaded ${modelLabel}. Editable parts: ${[hasPaint?"paint":null,hasWheels?"wheels":null,hasGlass?"glass":null].filter(Boolean).join(", ")||"none detected"}.`;
});
viewer.addEventListener("error",()=>{$("#notice").textContent="Demo model could not be reached. Upload a local GLB/GLTF model to continue."});
$("#modelFile").addEventListener("change",e=>{const file=e.target.files[0];if(!file)return;if(!/\.(glb|gltf)$/i.test(file.name)){alert("Please choose a .GLB or .GLTF file.");return;}const url=URL.createObjectURL(file);loadModel(url,file.name,file.name.split(".").pop().toUpperCase());$("#modelPreset").value="upload";});
$("#modelPreset").addEventListener("change",e=>{if(e.target.value==="upload")$("#modelFile").click()});
const dz=$("#dropZone");["dragenter","dragover"].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.add("dragging")}));["dragleave","drop"].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.remove("dragging")}));dz.addEventListener("drop",e=>{const file=e.dataTransfer.files[0];if(file){const dt=new DataTransfer();dt.items.add(file);$("#modelFile").files=dt.files;$("#modelFile").dispatchEvent(new Event("change"))}});
$("#resetCamera").onclick=()=>{viewer.cameraOrbit="35deg 75deg auto";viewer.fieldOfView="30deg";viewer.jumpCameraToGoal()};
$("#fullscreen").onclick=()=>{$("#viewerWrap").requestFullscreen?.()};
$("#resetBuild").onclick=()=>{config={bodyColor:"#b8c5d4",finish:"0.15",metallic:.65,roughness:.24,glassTint:"#6d8296",wheelColor:"#171a20"};setTab("paint");applyBody();applyWheels();applyGlass()};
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
setTab("paint");loadProfile();garage();
