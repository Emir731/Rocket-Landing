import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {WORLDS,byId,createFlight,advanceFlight,gravityAt,ENGINES} from './physics.js';
const $=id=>document.getElementById(id),fmt=(n,d=1)=>Number(n).toLocaleString('en-US',{maximumFractionDigits:d,minimumFractionDigits:d});
function initScene(el,mode='system'){
 if(!el)return null;
 let renderer;
 try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});}catch{return null;}
 const isSystem=mode==='system',body=isSystem?null:mode.body;
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
 renderer.setSize(el.clientWidth,el.clientHeight);
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.18;
 el.appendChild(renderer.domElement);
 const scene=new THREE.Scene();
 const camera=new THREE.PerspectiveCamera(isSystem?42:39,el.clientWidth/el.clientHeight,.1,1200);
 camera.position.set(0, isSystem?8:3.4, isSystem?19:13.8);
 scene.add(new THREE.HemisphereLight(0xb8d9ff,0x332438,isSystem?1.8:1.15));
 const keyLight=new THREE.PointLight(0xffe2bd,isSystem?260:190,180);
 keyLight.position.set(-9,13,10);scene.add(keyLight);
 const rim=new THREE.DirectionalLight(0x6fcfff,1.35);rim.position.set(8,5,-8);scene.add(rim);
 const stars=new THREE.BufferGeometry(),pts=[];
 for(let i=0;i<2400;i++){const r=45+Math.random()*115,a=Math.random()*Math.PI*2,z=Math.random()*2-1;pts.push(r*Math.sqrt(1-z*z)*Math.cos(a),r*z,r*Math.sqrt(1-z*z)*Math.sin(a));}
 stars.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
 scene.add(new THREE.Points(stars,new THREE.PointsMaterial({color:0xc6e5ff,size:.13,transparent:true,opacity:.88,sizeAttenuation:true})));
 const group=new THREE.Group();scene.add(group);const objects=[];
 const makePlanet=(b,r,pos)=>{
  const geo=new THREE.SphereGeometry(r,72,56);
  const mat=new THREE.MeshStandardMaterial({color:b.colors[0],roughness:.88,metalness:.025});
  const mesh=new THREE.Mesh(geo,mat);mesh.position.set(...pos);group.add(mesh);
  const haze=new THREE.Mesh(new THREE.SphereGeometry(r*1.045,48,32),new THREE.MeshBasicMaterial({color:b.colors[2]||b.colors[0],transparent:true,opacity:.075,side:THREE.BackSide,depthWrite:false}));mesh.add(haze);
  objects.push({mesh});return mesh;
 };
 let lander=null,flame=null,exhaustGlow=null,dust=null,beacon=null,terrain=null,clock=0;
 if(isSystem){
  const sun=new THREE.Mesh(new THREE.SphereGeometry(1.65,64,48),new THREE.MeshBasicMaterial({color:0xffc56f}));
  group.add(sun);
  const corona=new THREE.Mesh(new THREE.SphereGeometry(2.05,48,32),new THREE.MeshBasicMaterial({color:0xffa94d,transparent:true,opacity:.1,side:THREE.BackSide,depthWrite:false}));sun.add(corona);
  const positions=[[-5,0,1],[-2.8,.2,-1],[0,0,0],[3.3,0,-1],[6,0,0],[9,0,-1]];
  ['mercury','venus','earth','mars','jupiter','saturn'].forEach((id,i)=>{
   const b=byId(id),m=makePlanet(b,[.22,.42,.46,.34,.95,.8][i],positions[i]);
   if(id==='earth'){
    const cloud=new THREE.Mesh(new THREE.SphereGeometry(.475,40,30),new THREE.MeshStandardMaterial({color:0xd9efff,transparent:true,opacity:.13,roughness:1}));m.add(cloud);
   }
   if(id==='saturn'){
    const ring=new THREE.Mesh(new THREE.RingGeometry(1.02,1.65,96),new THREE.MeshStandardMaterial({color:0xcbb58e,side:THREE.DoubleSide,transparent:true,opacity:.72,roughness:.9}));ring.rotation.x=Math.PI/2.35;m.add(ring);
   }
   const orbit=new THREE.Mesh(new THREE.TorusGeometry(Math.abs(positions[i][0])+1.2,.008,5,160),new THREE.MeshBasicMaterial({color:0x6e9bb8,transparent:true,opacity:.17}));orbit.rotation.x=Math.PI/2;group.add(orbit);
  });
  camera.position.set(0,8,19);
 }else{
  const palette=body.colors;
  const planetMat=new THREE.MeshStandardMaterial({color:palette[0],roughness:.96,metalness:.01});
  const geo=new THREE.SphereGeometry(4,112,80);
  const pos=geo.attributes.position;
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
   const n=Math.sin(x*3.1+z*2.7)*Math.cos(y*4.2-z*1.8)+.42*Math.sin(x*8.5+y*5.1)*Math.cos(z*7.3);
   const f=1+n*.012;pos.setXYZ(i,x*f,y*f,z*f);
  }
  geo.computeVertexNormals();terrain=new THREE.Mesh(geo,planetMat);terrain.position.set(0,-4.2,0);group.add(terrain);
  const atmo=new THREE.Mesh(new THREE.SphereGeometry(4.22,64,48),new THREE.MeshBasicMaterial({color:palette[2]||0xe7a16c,transparent:true,opacity:body.atmosphere?.13:.035,side:THREE.BackSide,depthWrite:false}));atmo.position.copy(terrain.position);group.add(atmo);
  const horizon=new THREE.Mesh(new THREE.TorusGeometry(4.03,.018,8,120),new THREE.MeshBasicMaterial({color:palette[2]||0xffc18b,transparent:true,opacity:.4}));horizon.position.copy(terrain.position);horizon.rotation.x=Math.PI/2;group.add(horizon);
  const target=new THREE.Group();target.position.set(0,-.13,0);group.add(target);
  const pad=new THREE.Mesh(new THREE.RingGeometry(.72,.78,64),new THREE.MeshBasicMaterial({color:0x83eaff,side:THREE.DoubleSide,transparent:true,opacity:.9}));pad.rotation.x=-Math.PI/2;target.add(pad);
  const crossMat=new THREE.MeshBasicMaterial({color:0x83eaff,transparent:true,opacity:.72});
  for(let i=0;i<4;i++){const bar=new THREE.Mesh(new THREE.BoxGeometry(.34,.012,.025),crossMat);bar.position.set(i<2?(i===0?-.48:.48):0,.012,i>=2?(i===2?-.48:.48):0);if(i>=2)bar.rotation.y=Math.PI/2;target.add(bar);}
  beacon=new THREE.Group();beacon.position.set(0,-.05,0);group.add(beacon);
  const beaconStem=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.75,8),new THREE.MeshBasicMaterial({color:0x83eaff}));beaconStem.position.y=.38;beacon.add(beaconStem);
  const beaconTop=new THREE.Mesh(new THREE.SphereGeometry(.065,12,10),new THREE.MeshBasicMaterial({color:0x9af2ff}));beaconTop.position.y=.78;beacon.add(beaconTop);
  lander=new THREE.Group();
  const hull=new THREE.MeshStandardMaterial({color:0xcbd7e2,metalness:.72,roughness:.28});
  const dark=new THREE.MeshStandardMaterial({color:0x263b50,metalness:.62,roughness:.34});
  const gold=new THREE.MeshStandardMaterial({color:0xe2b66e,metalness:.7,roughness:.26});
  const core=new THREE.Mesh(new THREE.CylinderGeometry(.38,.52,.68,8),hull);lander.add(core);
  const upper=new THREE.Mesh(new THREE.ConeGeometry(.39,.55,8),gold);upper.position.y=.58;lander.add(upper);
  const band=new THREE.Mesh(new THREE.CylinderGeometry(.53,.53,.12,8),dark);band.position.y=-.2;lander.add(band);
  const window=new THREE.Mesh(new THREE.SphereGeometry(.16,20,16),new THREE.MeshStandardMaterial({color:0x53c8ed,emissive:0x124b65,metalness:.5,roughness:.18}));window.position.set(0,.13,.39);lander.add(window);
  for(let i=0;i<4;i++){
   const angle=i*Math.PI/2,x=Math.cos(angle),z=Math.sin(angle);
   const strut=new THREE.Mesh(new THREE.CylinderGeometry(.035,.045,.78,8),gold);strut.position.set(x*.53,-.55,z*.53);strut.rotation.z=x*-.62;strut.rotation.x=z*.62;lander.add(strut);
   const foot=new THREE.Mesh(new THREE.BoxGeometry(.32,.055,.2),dark);foot.position.set(x*.82,-.94,z*.82);foot.rotation.y=angle;lander.add(foot);
  }
  const engine=new THREE.Mesh(new THREE.CylinderGeometry(.17,.28,.28,12),dark);engine.position.y=-.48;lander.add(engine);
  flame=new THREE.Mesh(new THREE.ConeGeometry(.22,1.5,20,1),new THREE.MeshBasicMaterial({color:0x79e5ff,transparent:true,opacity:.88,blending:THREE.AdditiveBlending,depthWrite:false}));flame.rotation.x=Math.PI;flame.position.y=-1.28;flame.visible=false;lander.add(flame);
  exhaustGlow=new THREE.PointLight(0x48cfff,0,8);exhaustGlow.position.y=-1.25;lander.add(exhaustGlow);
  lander.position.set(0,7.35,0);group.add(lander);objects.push({lander});
  const dustGeo=new THREE.BufferGeometry(),dustPositions=new Float32Array(260*3);
  for(let i=0;i<260;i++){dustPositions[i*3]=(Math.random()-.5)*8;dustPositions[i*3+1]=-0.3+Math.random()*2.8;dustPositions[i*3+2]=(Math.random()-.5)*7;}
  dustGeo.setAttribute('position',new THREE.BufferAttribute(dustPositions,3));
  dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:palette[2]||0xd9a17c,size:.045,transparent:true,opacity:.4,depthWrite:false}));group.add(dust);
  camera.position.set(7.2,3.5,13.8);
 }
 const controls=new OrbitControls(camera,renderer.domElement);
 controls.enableDamping=true;controls.dampingFactor=.055;controls.enablePan=false;controls.minDistance=isSystem?7:8;controls.maxDistance=isSystem?40:22;
 if(!isSystem)controls.target.set(0,1.1,0);
 const resize=new ResizeObserver(()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);});
 resize.observe(el);
 let frameId;
 const animate=()=>{
  frameId=requestAnimationFrame(animate);clock+=.012;
  objects.forEach(o=>{if(o.mesh)o.mesh.rotation.y+=.001;if(o.lander)o.lander.rotation.y=Math.sin(clock*.22)*.018;});
  if(flame){flame.scale.set(.88+Math.sin(clock*8)*.1,.7+Math.random()*.35,.88+Math.sin(clock*8)*.1);exhaustGlow.intensity=flame.visible?2.5:0;}
  if(beacon)beacon.children[1].scale.setScalar(.8+Math.sin(clock*3)*.22);
  if(dust)dust.rotation.y+=.00045;
  controls.update();renderer.render(scene,camera);
 };
 animate();
 return{
  update(state){
   if(lander){
    const altitudeRatio=Math.max(0,Math.min(1,state.altitude/12000));
    lander.position.y=.35+Math.pow(altitudeRatio,.42)*7;
    flame.visible=state.throttle>0&&state.status==='running';
    if(exhaustGlow)exhaustGlow.intensity=flame.visible?1.2+state.throttle*3.5:0;
    if(dust){dust.material.opacity=state.altitude<1800?.52:state.altitude<4500?.22:.09;dust.scale.setScalar(state.altitude<1800?1.2:1);}
   }
  },
  destroy(){cancelAnimationFrame(frameId);resize.disconnect();controls.dispose();renderer.dispose();renderer.domElement.remove();}
 };
}
const atlas=$('atlas-grid');WORLDS.forEach((b,i)=>{const card=document.createElement('article');card.className='planet-card';card.innerHTML=`<div class="planet-card-top"><span>${String(i+1).padStart(2,'0')} / ${b.kind.toUpperCase()}</span><span>↗</span></div><div class="planet-orb-wrap"><div class="planet-orb" style="background:radial-gradient(circle at 32% 26%,${b.colors[2]},${b.colors[0]} 42%,${b.colors[1]} 85%,#060b12 100%)"></div></div><h3>${b.name}</h3><div class="type">${b.solid===false?'Atmospheric probe descent':b.atmosphere?'Atmospheric / powered descent':'Powered descent'}</div><p>${b.description}</p>`;card.addEventListener('click',()=>{$('body-select').value=b.id;selectBody();location.hash='simulator';});atlas.append(card);});
const bodySelect=$('body-select');WORLDS.forEach(b=>{const o=document.createElement('option');o.value=b.id;o.textContent=b.name+(b.solid===false?' · probe':'');bodySelect.append(o);});bodySelect.value='mars';
let flight=createFlight(byId('mars')),last=0,scene3d=null;
function logEvent(message,type=''){const p=document.createElement('p');p.className='event '+type;p.innerHTML='<i></i>'+message;$('events').prepend(p);while($('events').children.length>5)$('events').lastChild.remove();}
function updateTelemetry(){const b=flight.body,lat=flight.vx-2*Math.PI*(b.radius+Math.max(0,flight.altitude))/b.rotation,g=gravityAt(b,flight.altitude);$('altitude').innerHTML=fmt(Math.max(0,flight.altitude),0)+' <i>m</i>';$('vertical-speed').innerHTML=fmt(flight.vy)+' <i>m/s</i>';$('horizontal-speed').innerHTML=fmt(lat)+' <i>m/s</i>';$('gravity').innerHTML=fmt(g,2)+' <i>m/s²</i>';$('mass').innerHTML=fmt(flight.mass,0)+' <i>kg</i>';$('fuel').innerHTML=fmt(flight.fuel,0)+' <i>kg</i>';$('scene-altitude').innerHTML=fmt(Math.max(0,flight.altitude)/1000,2)+' <small>km</small>';$('sim-time').textContent='T+'+String(Math.floor(flight.time/60)).padStart(2,'0')+':'+String(Math.floor(flight.time%60)).padStart(2,'0');$('flight-state').textContent=flight.status.toUpperCase().replace('-',' ');$('flight-state').className='state-chip '+(flight.status==='running'?'running':flight.status==='landed'?'landed':'');}
function selectBody(){const b=byId(bodySelect.value);flight=createFlight(b,Number($('fuel-range').value),$('engine-select').value);$('scene-world').textContent=b.name.toUpperCase()+' / '+(b.solid===false?'ATMOSPHERIC PROBE':'SURFACE APPROACH');$('body-facts').innerHTML='SURFACE GRAVITY&nbsp; '+b.g.toFixed(2)+' m/s²<br>MEAN RADIUS&nbsp; '+(b.radius/1000).toFixed(0)+' km<br>ATMOSPHERE&nbsp; '+(b.atmosphere?'PRESENT':'NEAR VACUUM')+'<br>REFERENCE TEMP&nbsp; '+b.temp+' K';$('start-btn').disabled=false;$('pause-btn').disabled=true;$('pause-btn').textContent='Pause';$('throttle-range').value=0;$('throttle-output').textContent='0%';if(scene3d)scene3d.destroy();scene3d=initScene($('lander-canvas'),{body:b});updateTelemetry();}
function frame(t){if(!last)last=t;const dt=Math.min((t-last)/1000,.12);last=t;if(flight.status==='running'){advanceFlight(flight,dt);updateTelemetry();if(flight.status!=='running'){logEvent(flight.events[0],flight.status==='landed'?'success':'warning');$('start-btn').disabled=true;$('pause-btn').disabled=true;}}if(scene3d)scene3d.update(flight);requestAnimationFrame(frame);}
$('body-select').addEventListener('change',selectBody);$('fuel-range').addEventListener('input',e=>{$('fuel-output').textContent=Number(e.target.value).toLocaleString()+' kg';if(flight.status!=='running'){flight=createFlight(flight.body,Number(e.target.value),$('engine-select').value);updateTelemetry();}});$('engine-select').addEventListener('change',()=>{if(flight.status!=='running'){flight=createFlight(flight.body,Number($('fuel-range').value),$('engine-select').value);updateTelemetry();}});$('throttle-range').addEventListener('input',e=>{flight.throttle=Number(e.target.value)/100;$('throttle-output').textContent=e.target.value+'%';});$('pitch-range').addEventListener('input',e=>{flight.pitch=Number(e.target.value)*Math.PI/180;$('pitch-output').textContent=e.target.value+'°';});
$('start-btn').addEventListener('click',()=>{if(flight.status==='ready'){flight.status='running';$('start-btn').disabled=true;$('pause-btn').disabled=false;logEvent('Descent clock started · manual throttle is live');}});$('pause-btn').addEventListener('click',()=>{if(flight.status==='running'){flight.status='paused';$('pause-btn').textContent='Resume';$('start-btn').disabled=false;}else if(flight.status==='paused'){flight.status='running';$('pause-btn').textContent='Pause';$('start-btn').disabled=true;}updateTelemetry();});$('reset-btn').addEventListener('click',()=>{flight=createFlight(byId(bodySelect.value),Number($('fuel-range').value),$('engine-select').value);$('events').innerHTML='';logEvent('Flight computer reset · vehicle ready');$('start-btn').disabled=false;$('pause-btn').disabled=true;$('pause-btn').textContent='Pause';updateTelemetry();});$('mars-mission').addEventListener('click',()=>{bodySelect.value='mars';selectBody();});
document.addEventListener('keydown',e=>{if(e.target.matches('input,select,textarea'))return;if(e.code==='Space'){e.preventDefault();if(flight.status==='ready')$('start-btn').click();else $('pause-btn').click();}if(e.code==='KeyR')$('reset-btn').click();if(e.code==='ArrowUp'||e.code==='ArrowDown'){const el=$('throttle-range');el.value=Math.max(0,Math.min(100,Number(el.value)+(e.code==='ArrowUp'?5:-5)));el.dispatchEvent(new Event('input'));}});
$('menu-toggle').addEventListener('click',()=>$('main-nav').classList.toggle('open'));document.querySelectorAll('#main-nav a').forEach(a=>a.addEventListener('click',()=>$('main-nav').classList.remove('open')));
initScene($('solar-canvas'),'system');selectBody();requestAnimationFrame(frame);