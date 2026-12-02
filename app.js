import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {WORLDS,byId,createFlight,advanceFlight,gravityAt,densityAt,dynamicPressureAt,surfaceVelocityAt,ENGINES} from './physics.js';
const $=id=>document.getElementById(id),fmt=(n,d=1)=>Number(n).toLocaleString('en-US',{maximumFractionDigits:d,minimumFractionDigits:d});
function initScene(el,mode='system'){
 if(!el)return null;
 let renderer;
 try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});}catch(error){el.classList.add('scene-unavailable');const fallback=document.createElement('div');fallback.className='scene-fallback';fallback.setAttribute('role','status');fallback.dataset.fallbackEn='3D preview is unavailable in this browser. The flight controls and telemetry remain accessible.';fallback.dataset.fallbackTk='Bu brauzerde 3D görnüş elýeterli däl. Uçuş dolandyryşy we görkezijiler işlemegini dowam etdirýär.';fallback.textContent=currentLanguage==='tk'?fallback.dataset.fallbackTk:fallback.dataset.fallbackEn;el.appendChild(fallback);return null;}
 const system=mode==='system',hero=!system&&mode.hero===true,body=system?null:mode.body;
 const compact=window.innerWidth<700;renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,hero?(compact?1.2:1.5):(compact?1.25:1.65)));
 renderer.setSize(el.clientWidth,el.clientHeight);
 renderer.shadowMap.enabled=!compact&&!system&&!hero;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.18;
 el.appendChild(renderer.domElement);
 const scene=new THREE.Scene();
 scene.fog=new THREE.FogExp2(0x07121e,system ? 0.0018 : 0.012);
 const camera=new THREE.PerspectiveCamera(system?38:36,el.clientWidth/el.clientHeight,.1,1800);
 camera.position.set(system?0:hero?0:7.1,system?7:hero?4.7:4.2,system?28:hero?12.8:14.4);
 const hemi=new THREE.HemisphereLight(0xc9eaff,0x382a26,system?1.45:1.75);scene.add(hemi);
 const key=new THREE.PointLight(0xffdfbd,system?360:250,260);key.position.set(-12,17,15);scene.add(key);
 const rim=new THREE.DirectionalLight(0x68dfff,2.1);rim.position.set(9,8,-12);if(!system&&!hero){rim.castShadow=true;rim.shadow.mapSize.set(1024,1024);rim.shadow.camera.left=-18;rim.shadow.camera.right=18;rim.shadow.camera.top=14;rim.shadow.camera.bottom=-8;}scene.add(rim);
 const fill=new THREE.DirectionalLight(0xffb875,.45);fill.position.set(-8,-2,7);scene.add(fill);
 const starGeo=new THREE.BufferGeometry(),starPositions=[];
 for(let i=0;i<(hero?2600:4200);i++){const r=50+Math.random()*180,a=Math.random()*Math.PI*2,z=Math.random()*2-1;starPositions.push(r*Math.sqrt(1-z*z)*Math.cos(a),r*z,r*Math.sqrt(1-z*z)*Math.sin(a));}
 starGeo.setAttribute('position',new THREE.Float32BufferAttribute(starPositions,3));
 scene.add(new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xd9f4ff,size:.12,transparent:true,opacity:.88,sizeAttenuation:true})));
 const root=new THREE.Group();scene.add(root);
 let lander=null,flame=null,coreFlame=null,dust=null,engineLight=null,clock=0;
 const animated=[];
 function texture(b){
  const c=document.createElement('canvas');c.width=c.height=1024;const ctx=c.getContext('2d');
  const base=ctx.createRadialGradient(320,270,30,510,520,760);base.addColorStop(0,b.colors[2]);base.addColorStop(.48,b.colors[0]);base.addColorStop(1,b.colors[1]);ctx.fillStyle=base;ctx.fillRect(0,0,1024,1024);
  let seed=b.id.length*7919;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<26000;i++){ctx.fillStyle=rand()>.5?b.colors[1]+'20':b.colors[2]+'18';ctx.beginPath();ctx.arc(rand()*1024,rand()*1024,rand()*2.2+.25,0,Math.PI*2);ctx.fill();}
  for(let i=0;i<210;i++){
   const x=rand()*1024,y=rand()*1024,r=5+rand()*44;
   const g=ctx.createRadialGradient(x-r*.2,y-r*.25,r*.05,x,y,r);
   g.addColorStop(0,'#080d16aa');g.addColorStop(.58,b.colors[1]+'55');g.addColorStop(.78,b.colors[2]+'a0');g.addColorStop(.9,b.colors[1]+'45');g.addColorStop(1,b.colors[1]+'00');
   ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  }
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
 }
 function makePlanet(b,r,pos){
  const mesh=new THREE.Mesh(new THREE.SphereGeometry(r,96,72),new THREE.MeshStandardMaterial({map:texture(b),roughness:.92,metalness:.015}));
  mesh.position.set(...pos);root.add(mesh);animated.push(mesh);
  const halo=new THREE.Mesh(new THREE.SphereGeometry(r*1.045,64,48),new THREE.MeshBasicMaterial({color:b.colors[2],transparent:true,opacity:.055,side:THREE.BackSide,depthWrite:false}));mesh.add(halo);
  return mesh;
 }
 if(system){
  const sun=new THREE.Mesh(new THREE.SphereGeometry(1.75,96,72),new THREE.MeshBasicMaterial({color:0xffc66e}));root.add(sun);
  const corona=new THREE.Mesh(new THREE.SphereGeometry(2.15,64,48),new THREE.MeshBasicMaterial({color:0xffa04a,transparent:true,opacity:.13,side:THREE.BackSide}));sun.add(corona);
  const ids=['mercury','venus','earth','mars','jupiter','saturn','uranus','neptune'];
  const distances=[3.5,5.2,7.2,9.3,12.4,15.7,18.6,21.5],sizes=[.23,.38,.42,.32,.94,.78,.62,.6];
  ids.forEach((id,i)=>{
   const b=byId(id),x=distances[i],z=i%2?-.7:.7,m=makePlanet(b,sizes[i],[x*.92,Math.sin(i*.7)*.35,z]);
   const orbit=new THREE.Mesh(new THREE.TorusGeometry(x*.92,.008,5,180),new THREE.MeshBasicMaterial({color:0x79c6d1,transparent:true,opacity:.2}));orbit.rotation.x=Math.PI/2;root.add(orbit);
   if(id==='saturn'||id==='uranus'){
    const ring=new THREE.Mesh(new THREE.RingGeometry(sizes[i]*1.25,sizes[i]*2.05,128),new THREE.MeshStandardMaterial({color:id==='saturn'?0xd7c39e:0x80b9bb,side:THREE.DoubleSide,transparent:true,opacity:.68,roughness:.85}));
    ring.rotation.x=Math.PI/2.35;ring.rotation.y=id==='uranus'?.35:0;m.add(ring);
   }
   if(id==='earth'){
    const cloud=new THREE.Mesh(new THREE.SphereGeometry(sizes[i]*1.012,48,36),new THREE.MeshStandardMaterial({color:0xd8f4f2,transparent:true,opacity:.12,roughness:1}));m.add(cloud);
   }
  });
  camera.position.set(0,8,37);
 }else{
  // A true side-on terrain viewport: a wide, height-displaced planetary surface.
  const seeded=(n)=>{let v=(n*1664525+1013904223)>>>0;return()=>{v=(v*1664525+1013904223)>>>0;return v/4294967296;};};
  const rand=seeded(body.id.length*92821+Math.round(body.radius/1000));
  const craters=Array.from({length:34},(_,i)=>({x:(rand()-.5)*88,z:(rand()-.5)*38,r:.35+rand()*2.2,d:.08+rand()*.32}));
  const terrainHeight=(x,z)=>{
   let h=.075*Math.sin(x*.31+z*.17)+.055*Math.sin(x*.83-z*.29)+.025*Math.sin(x*2.4+z*.7);
   h+=.12*Math.sin(x*.075+Math.sin(z*.12)*2.1)+.055*Math.cos(x*.17-z*.11);
   for(const cr of craters){const dx=x-cr.x,dz=z-cr.z,dist=Math.hypot(dx,dz),q=dist/cr.r;if(q<2.2){h-=cr.d*Math.exp(-(q*q)*2.4);h+=cr.d*.36*Math.exp(-Math.pow((q-1)/.13,2));}}
   return h;
  };
  const surfaceGeo=new THREE.PlaneGeometry(100,52,compact?260:500,compact?96:180);surfaceGeo.rotateX(-Math.PI/2);
  const surfacePos=surfaceGeo.attributes.position,terrainColors=[];
  const low=new THREE.Color(body.colors[1]),mid=new THREE.Color(body.colors[0]),high=new THREE.Color(body.colors[2]);
  for(let i=0;i<surfacePos.count;i++){
   const x=surfacePos.getX(i),z=surfacePos.getZ(i),h=terrainHeight(x,z);
   surfacePos.setY(i,h);
   const slope=Math.min(1,Math.abs(h)*1.8),shade=THREE.MathUtils.clamp(.43+h*.85+slope*.12,.16,.9);
   const col=low.clone().lerp(mid,shade).lerp(high,Math.max(0,h)*.45);
   const grain=(rand()-.5)*.045;col.r=THREE.MathUtils.clamp(col.r+grain,0,1);col.g=THREE.MathUtils.clamp(col.g+grain,0,1);col.b=THREE.MathUtils.clamp(col.b+grain,0,1);
   terrainColors.push(col.r,col.g,col.b);
  }
  surfaceGeo.setAttribute('color',new THREE.Float32BufferAttribute(terrainColors,3));surfaceGeo.computeVertexNormals();
  const ground=new THREE.Mesh(surfaceGeo,new THREE.MeshStandardMaterial({map:texture(body),vertexColors:true,roughness:1,metalness:0}));ground.position.y=-.36;ground.receiveShadow=true;root.add(ground);
  // Distant atmospheric veil and a soft horizon band give the terrain real depth.
  const hazeCanvas=document.createElement('canvas');hazeCanvas.width=8;hazeCanvas.height=256;
  const hazeCtx=hazeCanvas.getContext('2d'),hazeGrad=hazeCtx.createLinearGradient(0,0,0,256);
  hazeGrad.addColorStop(0,'rgba(0,0,0,0)');hazeGrad.addColorStop(.45,body.colors[2]+'12');hazeGrad.addColorStop(1,body.colors[2]+'88');hazeCtx.fillStyle=hazeGrad;hazeCtx.fillRect(0,0,8,256);
  const hazeTex=new THREE.CanvasTexture(hazeCanvas);
  const horizon=new THREE.Mesh(new THREE.PlaneGeometry(100,7),new THREE.MeshBasicMaterial({map:hazeTex,transparent:true,depthWrite:false,side:THREE.DoubleSide}));
  horizon.position.set(0,1.45,-17);root.add(horizon);
  const pad=new THREE.Group();pad.position.set(0,-.34,0);root.add(pad);
  const padRing=new THREE.Mesh(new THREE.RingGeometry(.72,.86,128),new THREE.MeshBasicMaterial({color:0x8cf5ed,side:THREE.DoubleSide,transparent:true,opacity:.9}));padRing.rotation.x=-Math.PI/2;pad.add(padRing);
  const padInner=new THREE.Mesh(new THREE.RingGeometry(.36,.39,96),new THREE.MeshBasicMaterial({color:0xffb86f,side:THREE.DoubleSide,transparent:true,opacity:.85}));padInner.rotation.x=-Math.PI/2;pad.add(padInner);
  for(let i=0;i<4;i++){const a=i*Math.PI/2,line=new THREE.Mesh(new THREE.BoxGeometry(.4,.012,.025),new THREE.MeshBasicMaterial({color:0x9cf7ed}));line.position.set(Math.cos(a)*.56,.012,Math.sin(a)*.56);line.rotation.y=-a;pad.add(line);}
  lander=new THREE.Group();root.add(lander);
  const alloy=new THREE.MeshStandardMaterial({color:0xd9e4e6,metalness:.78,roughness:.25});
  const dark=new THREE.MeshStandardMaterial({color:0x1b2b35,metalness:.68,roughness:.32});
  const gold=new THREE.MeshStandardMaterial({color:0xdcae6e,metalness:.82,roughness:.25});
  const foil=new THREE.MeshStandardMaterial({color:0xb38a5a,metalness:.72,roughness:.4});
  const glass=new THREE.MeshPhysicalMaterial({color:0x64d9e8,emissive:0x0b3542,metalness:.38,roughness:.12,clearcoat:1,clearcoatRoughness:.08});
  const add=(geo,mat,x,y,z,rx=0,ry=0,rz=0,parent=lander)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);parent.add(o);return o;};
  // Reusable vertical descent rocket: stainless tank, heat shield, engine cluster and landing gear.
  const hull=new THREE.MeshStandardMaterial({color:0xcbd3d4,metalness:.82,roughness:.29});
  const hullBright=new THREE.MeshStandardMaterial({color:0xf0f2ed,metalness:.76,roughness:.22});
  const heat=new THREE.MeshStandardMaterial({color:0x171e25,metalness:.38,roughness:.78});
  const darkMetal=new THREE.MeshStandardMaterial({color:0x303b43,metalness:.78,roughness:.34});
  const copper=new THREE.MeshStandardMaterial({color:0xb8794e,metalness:.78,roughness:.3});
  const engineMat=new THREE.MeshStandardMaterial({color:0x687780,metalness:.9,roughness:.24});
  const strut=(a,b,r,mat,parent=lander)=>{const d=new THREE.Vector3().subVectors(b,a),m=new THREE.Mesh(new THREE.CylinderGeometry(r*.78,r,d.length(),10),mat);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());parent.add(m);return m;};
  // Main pressure hull and tapered aerodynamic nose.
  add(new THREE.CylinderGeometry(.405,.435,2.72,48,1),hull,0,-.02,0);
  add(new THREE.ConeGeometry(.405,.76,48,1),hullBright,0,1.72,0);
  add(new THREE.SphereGeometry(.09,24,16),heat,0,2.08,0);
  // Dark thermal-protection band and reinforced aft skirt.
  add(new THREE.CylinderGeometry(.438,.438,.68,48),heat,0,-.98,0);
  add(new THREE.CylinderGeometry(.455,.455,.16,48),darkMetal,0,-1.34,0);
  add(new THREE.CylinderGeometry(.442,.442,.075,48),copper,0,1.24,0);
  add(new THREE.TorusGeometry(.414,.025,10,64),hullBright,0,.98,0);
  add(new THREE.TorusGeometry(.438,.035,10,64),darkMetal,0,-1.28,0);
  // Subtle longitudinal tank seams and external access panels.
  for(let i=0;i<12;i++){const a=i*Math.PI/6;const seam=add(new THREE.BoxGeometry(.012,2.42,.012),darkMetal,Math.cos(a)*.407,.02,Math.sin(a)*.407);seam.rotation.y=-a;}
  for(let i=0;i<4;i++){const a=i*Math.PI/2;const panel=add(new THREE.BoxGeometry(.22,.38,.025),darkMetal,Math.cos(a)*.414,.35,Math.sin(a)*.414);panel.rotation.y=-a;}
  // Four swept aerodynamic fins around the aft section.
  for(let i=0;i<4;i++){const a=i*Math.PI/2,fin=new THREE.Group();fin.position.set(0,-.78,0);fin.rotation.y=a;lander.add(fin);
   add(new THREE.BoxGeometry(.055,.72,.48),darkMetal,0,-.05,.48,0,0,-.12,fin);
   add(new THREE.BoxGeometry(.075,.12,.5),copper,0,-.38,.49,0,0,-.12,fin);
  }
  // Four deployable landing legs with hydraulic braces and wide footpads.
  for(let i=0;i<4;i++){
   const a=Math.PI/4+i*Math.PI/2,dir=new THREE.Vector3(Math.cos(a),0,Math.sin(a));
   const hinge=new THREE.Vector3(dir.x*.34,-.88,dir.z*.34);
   const foot=new THREE.Vector3(dir.x*1.03,-2.02,dir.z*1.03);
   const knee=new THREE.Vector3(dir.x*.76,-1.38,dir.z*.76);
   add(new THREE.SphereGeometry(.105,18,14),copper,hinge.x,hinge.y,hinge.z);
   strut(hinge,foot,.052,hullBright);
   strut(new THREE.Vector3(dir.x*.3,-1.02,dir.z*.3),knee,.027,copper);
   strut(knee,foot,.024,darkMetal);
   const pad=add(new THREE.BoxGeometry(.42,.075,.27),darkMetal,foot.x,-2.02,foot.z,0,-a,0);
   add(new THREE.BoxGeometry(.36,.018,.22),copper,foot.x,-1.976,foot.z,0,-a,0);
  }
  // Five-engine cluster with realistic bell nozzles and gimbal collars.
  const enginePositions=[[0,0],[.19,.19],[-.19,.19],[.19,-.19],[-.19,-.19]];
  enginePositions.forEach(([x,z],i)=>{
   const r=i===0?.17:.105,y=-1.48;
   add(new THREE.CylinderGeometry(r*1.12,r*.78,.24,24),darkMetal,x,y,z);
   add(new THREE.ConeGeometry(r,.42,24),engineMat,x,y-.31,z,Math.PI,0,0);
   add(new THREE.TorusGeometry(r*.88,.018,8,24),copper,x,y-.08,z);
  });
  // Small attitude-control thruster pods near the nose.
  for(let i=0;i<4;i++){const a=i*Math.PI/2,x=Math.cos(a)*.39,z=Math.sin(a)*.39;add(new THREE.BoxGeometry(.12,.22,.13),darkMetal,x,1.05,z,0,-a,0);add(new THREE.CylinderGeometry(.035,.035,.12,12),engineMat,x,1.05,z,Math.PI/2,0,0);}
  const beacon=add(new THREE.SphereGeometry(.055,18,14),new THREE.MeshBasicMaterial({color:0x8fffe8}),0,.42,.57);
  const beaconLight=new THREE.PointLight(0x66ffe0,1.5,3);beaconLight.position.copy(beacon.position);lander.add(beaconLight);
  const navRed=add(new THREE.SphereGeometry(.045,16,12),new THREE.MeshBasicMaterial({color:0xff6d65}),-.82,.1,0);
  const navGreen=add(new THREE.SphereGeometry(.045,16,12),new THREE.MeshBasicMaterial({color:0x79ffad}),.82,.1,0);
  const navLight=new THREE.PointLight(0x7affad,.65,2);navLight.position.copy(navGreen.position);lander.add(navLight);
  flame=new THREE.Mesh(new THREE.ConeGeometry(.24,1.8,28),new THREE.MeshBasicMaterial({color:0x65e7ff,transparent:true,opacity:.82,blending:THREE.AdditiveBlending,depthWrite:false}));flame.rotation.x=Math.PI;flame.position.y=-1.52;flame.visible=hero;lander.add(flame);
  coreFlame=new THREE.Mesh(new THREE.ConeGeometry(.105,1.25,24),new THREE.MeshBasicMaterial({color:0xffd18b,transparent:true,opacity:.96,blending:THREE.AdditiveBlending,depthWrite:false}));coreFlame.rotation.x=Math.PI;coreFlame.position.y=-1.58;coreFlame.visible=hero;lander.add(coreFlame);
  engineLight=new THREE.PointLight(0x57dfff,hero?3.2:0,12);engineLight.position.y=-1.45;lander.add(engineLight);
  lander.scale.setScalar(.78);
  lander.position.set(0,1.22,0);
  lander.traverse(o=>{if(o.isMesh)o.castShadow=true;});
  // Foreground boulders and eroded crater rims, placed on the height field.
  const terrain=new THREE.Group();root.add(terrain);
  const rockCount=compact?100:190,rockGeo=new THREE.IcosahedronGeometry(1,0),rockMat=new THREE.MeshStandardMaterial({color:0x786456,roughness:1,flatShading:true}),rocks=new THREE.InstancedMesh(rockGeo,rockMat,rockCount),rockDummy=new THREE.Object3D();
  for(let i=0;i<rockCount;i++){
   const x=(rand()-.5)*34,z=2+(rand()-.5)*12,size=.035+rand()*.16;
   rockDummy.position.set(x,-.36+terrainHeight(x,z)+size*.35,z);
   rockDummy.scale.set(size*(.8+rand()*1.8),size*(.38+rand()*.7),size*(.7+rand()*1.5));
   rockDummy.rotation.set(rand()*.5,rand()*Math.PI,rand()*.5);rockDummy.updateMatrix();rocks.setMatrixAt(i,rockDummy.matrix);
  }
  rocks.instanceMatrix.needsUpdate=true;terrain.add(rocks);
  for(const cr of craters.slice(0,18)){
   const rimMesh=new THREE.Mesh(new THREE.TorusGeometry(cr.r,.035+cr.r*.025,8,48),new THREE.MeshStandardMaterial({color:body.colors[1],roughness:1,transparent:true,opacity:.55}));
   rimMesh.rotation.x=Math.PI/2;rimMesh.position.set(cr.x,-.34+terrainHeight(cr.x,cr.z)+.025,cr.z);rimMesh.scale.set(1,.72,1);terrain.add(rimMesh);
  }
  const marker=new THREE.Group();marker.position.set(-3.7,-.34+terrainHeight(-3.7,-1.7),-1.7);root.add(marker);
  add(new THREE.CylinderGeometry(.018,.03,1.15,8),gold,0,.57,0,0,0,0,marker);
  add(new THREE.SphereGeometry(.075,16,12),new THREE.MeshBasicMaterial({color:0xffb36b}),0,1.17,0,0,0,0,marker);
  const markerGlow=new THREE.PointLight(0xffa95e,1.7,4);markerGlow.position.y=1.15;marker.add(markerGlow);
  const dg=new THREE.BufferGeometry(),dp=new Float32Array(720*3);
  for(let i=0;i<720;i++){dp[i*3]=(Math.random()-.5)*12;dp[i*3+1]=-1+Math.random()*4;dp[i*3+2]=(Math.random()-.5)*9;}
  dg.setAttribute('position',new THREE.BufferAttribute(dp,3));dust=new THREE.Points(dg,new THREE.PointsMaterial({color:body.colors[2],size:.025,transparent:true,opacity:.16,depthWrite:false}));root.add(dust);
  if(hero)camera.position.set(8.2,4.7,12.8);
 }
 const controls=new OrbitControls(camera,renderer.domElement);
 controls.enableDamping=true;
 controls.dampingFactor=.055;
 controls.enablePan=false;
 controls.minDistance=system?11:hero?7:8;
 controls.maxDistance=system?48:hero?24:22;
 if(!system)controls.target.set(0,hero?1.5:1,0);
 const resizeScene=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);};
 const resize=typeof ResizeObserver==='function'?new ResizeObserver(resizeScene):null;
 if(resize)resize.observe(el);else window.addEventListener('resize',resizeScene);
 let isVisible=true,visibilityObserver=null,raf=0,disposed=false;
 const animate=()=>{raf=0;if(disposed||document.hidden||!isVisible)return;clock+=.016;animated.forEach(o=>o.rotation.y+=.00055);if(lander){lander.rotation.y=Math.sin(clock*.34)*.025;lander.rotation.z+=0;}
  if(flame){flame.scale.set(.9+Math.sin(clock*13)*.09,.82+Math.sin(clock*19+.7)*.18,.9);coreFlame.visible=flame.visible;coreFlame.scale.y=.9+Math.sin(clock*23+1.2)*.2;if(engineLight)engineLight.intensity=flame.visible?3.6+Math.sin(clock*17)*.55:0;}
  if(dust)dust.rotation.y+=.00022;if(controls)controls.update();renderer.render(scene,camera);raf=requestAnimationFrame(animate);
 };
 const startAnimation=()=>{if(!disposed&&!document.hidden&&isVisible&&!raf)raf=requestAnimationFrame(animate);};
 const onVisibilityChange=()=>{if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0;}else startAnimation();};
 document.addEventListener('visibilitychange',onVisibilityChange);
 if('IntersectionObserver' in window){isVisible=false;visibilityObserver=new IntersectionObserver(entries=>{isVisible=entries.some(entry=>entry.isIntersecting);if(isVisible)startAnimation();else if(raf){cancelAnimationFrame(raf);raf=0;}},{rootMargin:'120px'});visibilityObserver.observe(el);}
 startAnimation();
 return{
  update(state){
   if(!lander)return;
   const altitudeRatio=THREE.MathUtils.clamp(state.altitude/8000,0,1);
   lander.position.y=1.22+Math.pow(altitudeRatio,.48)*7.2;
   lander.position.x=THREE.MathUtils.clamp((state.x||0)/2600,-4.8,4.8);
   lander.rotation.z=-state.pitch*.72;
   lander.rotation.x=0;
   const active=state.throttle>0&&state.status==='running';
   flame.visible=active;coreFlame.visible=active;
   if(dust)dust.material.opacity=state.altitude<1600?.48:state.altitude<4500?.22:.1;
  },
  destroy(){disposed=true;if(raf)cancelAnimationFrame(raf);raf=0;document.removeEventListener('visibilitychange',onVisibilityChange);if(resize)resize.disconnect();else window.removeEventListener('resize',resizeScene);if(visibilityObserver)visibilityObserver.disconnect();if(controls)controls.dispose();const disposedGeometries=new Set(),disposedMaterials=new Set(),disposedTextures=new Set();scene.traverse(o=>{if(o.geometry&&!disposedGeometries.has(o.geometry)){disposedGeometries.add(o.geometry);o.geometry.dispose();}const mats=Array.isArray(o.material)?o.material:o.material?[o.material]:[];for(const m of mats){if(disposedMaterials.has(m))continue;disposedMaterials.add(m);for(const value of Object.values(m)){if(value&&value.isTexture&&!disposedTextures.has(value)){disposedTextures.add(value);value.dispose();}}m.dispose();}});renderer.dispose();renderer.domElement.remove();starGeo.dispose();}
 };
}
const WORLD_TK={
mercury:['Merkuriý','Daşly planeta','Howasyz, kraterli dünýä; gündiz bilen gijäniň temperaturasy örän tapawutlanýar.'],
venus:['Wenera','Daşly planeta','Kömürturşy gazdan ybarat gür atmosfera, güýçli basyş we ýokary temperatura.'],
earth:['Ýer','Daşly planeta','Suwuk okeanly, azot-kislorod atmosferaly planeta.'],
moon:['Aý','Tebigy hemra','Wakuuma golaý şertler; tizligi peseltmek üçin hereketlendiriji zerur.'],
mars:['Mars','Daşly planeta','Inçe kömürturşy gaz atmosferasy; aerotormoz üçin peýdaly, paraşýut üçin kyn.'],
jupiter:['Ýupiter','Gaz ägirdi','Elýeterli gaty ýüzi ýok; düşüş atmosfera zondynyň çäginde tamamlanýar.'],
saturn:['Saturn','Gaz ägirdi','Çuň atmosferaly we ajaýyp halkaly gaz ägirdi.'],
uranus:['Uran','Buz ägirdi','Sowuk wodorod-geliý atmosferaly buz ägirdi.'],
neptune:['Neptun','Buz ägirdi','Güýçli ýelli, uzakdaky buz ägirdi.'],
titan:['Titan','Tebigy hemra','Azot baý gür atmosfera bilen örtülen Saturnyň iň uly hemrasy.'],
europa:['Ýewropa','Tebigy hemra','Ýarylan buzly ýüzli, seýrek kislorod atmosferaly hemra.'],
io:['Io','Tebigy hemra','Wulkan taýdan işjeň, örän seýrek atmosferaly hemra.'],
enceladus:['Enselad','Tebigy hemra','Buzly, ýagty ýüzli we gowşak plýumly kiçi hemra.'],
ganymede:['Ganimed','Tebigy hemra','Gün ulgamynyň iň uly hemrasy.'],
callisto:['Kallisto','Tebigy hemra','Kraterlerden doly buzly hemra.'],
triton:['Triton','Tebigy hemra','Neptunyň ters ugurda aýlanýan, inçe azot atmosferaly hemrasy.'],
pluto:['Pluton','Kiçi planeta','Möwsümleýin örän seýrek atmosferaly buzly planeta.'],
ceres:['Serera','Kiçi planeta','Asteroid guşagynyň iň uly jisimi; agyrlyk güýji örän pes.']
};
const COPY={
en:{
nav:['Simulator','Planetary atlas','Physics lab','Missions','Methodology'],
hero:['ORBITAL FLIGHT SYSTEMS','Touch down.<br><em>Anywhere.</em>','Command atmospheric entry and powered descent across the Solar System. Every trajectory emerges from forces, changing mass, and your decisions.','Launch simulator ↗','Explore the physics →','WORLDS','MAX INTEGRATION STEP','NATIVE UNITS'],
atlas:['CELESTIAL DATABASE / 003','18 worlds.<br><em>18 conditions.</em>','From the near-vacuum stillness of the Moon to Titan’s dense amber haze, the same spacecraft demands a different descent strategy.'],
sim:['FLIGHT OPERATIONS / 002','Mission<br><em>control.</em>','Configure a vehicle, choose a destination, then manage throttle and attitude. The simulation advances from a fixed-step numerical model.','LIVE SIMULATION','MISSION CONFIGURATION','DESTINATION','ENGINE','Chemical / high thrust','Efficient / low thrust','PROPELLANT','THROTTLE','PITCH','Start descent','Pause','EXTERNAL CAMERA / FOLLOW','SIMULATED VIEW','ALTITUDE','VERTICAL SPEED','GROUND SPEED','GRAVITY','VEHICLE MASS','PROPELLANT','DOWNRANGE','AIR DENSITY','DYNAMIC PRESSURE','FLIGHT EVENTS'],
physics:['FLIGHT ACADEMY / 004','Feel the<br><em>physics.</em>','Connect the equation on the page to the vehicle in the sky. Change a parameter. Understand the consequence.','GRAVITY','Gravity changes with altitude.','A planet’s gravitational pull weakens with distance from its centre. G is the gravitational constant, M the body’s mass, R its mean radius, and h altitude.','PROPULSION','Thrust consumes propellant.','As fuel burns, vehicle mass decreases and the same thrust creates more acceleration. F is thrust, ṁ propellant mass flow, Isp specific impulse, and g₀ standard gravity.','ATMOSPHERE','Drag depends on the air.','Atmospheric density and relative velocity determine aerodynamic drag. D is drag force, ρ density, v air-relative speed, Cd drag coefficient, and A reference area.','LANDING','Every manoeuvre has a cost.','The rocket equation links propellant mass to velocity change. Δv is the velocity change, m₀ initial mass, and m₁ final mass; Isp and g₀ describe engine performance.','DYNAMIC PRESSURE','Pressure rises fast.','Dynamic pressure depends on atmospheric density and the square of relative speed. q is dynamic pressure, ρ density, and v air-relative speed.'],
mission:['MISSION 01 / ARES FIRST LIGHT','Mars is waiting.<br><em>Are you ready?</em>','Attempt a controlled powered descent to the Martian surface. Keep vertical speed low, manage lateral drift, and preserve a fuel reserve.','Begin guided mission ↗'],
method:['ENGINEERING NOTES / 005','Science before<br><em>spectacle.</em>','World parameters are approximate reference values. The model exposes its assumptions rather than presenting a simplified simulation as mission-grade engineering.','Reference constants','Gravity uses GM/(R+h)² for a spherical body. Oblateness and rotational reduction of effective surface gravity are excluded.','Numerical integration','The display updates at 60 Hz; the semi-implicit Euler physics solver uses bounded internal steps no longer than 1/120 s.','Honest destinations','Gas and ice giants have no accessible solid surface. They use atmospheric probe-loss limits rather than a fictional touchdown.','Control assumptions','Pitch is an idealized direct input. Angular rate, moment of inertia and actuator dynamics are not modelled.','Analytical checks','Regression tests check the inverse-square gravity limit, one e-fold of density per scale height, dynamic pressure proportional to speed squared, and the analytic free-fall limit on airless Moon. These checks do not certify the model for real missions.']
},
tk:{
nav:['Simulýator','Planetalar atlasy','Fizika laboratoriýasy','Wezipeler','Usulyýet'],
hero:['ORBITAL UÇUŞ ULGAMLARY','Äleme<br><em>gon.</em>','Gün ulgamynyň dürli dünýälerinde atmosfera gatlaklaryndan geçişi we hereketlendirijili düşüşi dolandyr. Her bir traýektoriýa fiziki kanunlara we seniň saýlawlaryňa bagly.','Simulýatory başlat ↗','Fizikany öwren →','DÜNÝÄLER','IŇ ULY FIZIKI ÄDIM','SI BIRLIKLERI'],
atlas:['ASMAN JISIMLERI / 003','18 dünýä.<br><em>18 şert.</em>','Aýyň howasyz ýüzünden Titanyň gür atmosferasyna çenli her bir dünýä başga düşüş usulyny talap edýär.'],
sim:['UÇUŞ OPERASIÝALARY / 002','Missiýa<br><em>dolandyryşy.</em>','Gäminiň sazlamalaryny saýla, barjak dünýäňi kesgitle we hereketlendirijiniň itiş güýjüni dolandyr. Hasaplama ýönekeýleşdirilen fiziki model boýunça ýerine ýetirilýär.','JANLY SIMULÝASIÝA','WEZIPE SAZLAMALARY','BARJAK ÝERIŇ','HEREKETLENDIRIJINIŇ GÖRNÜŞI','Himiki / ýokary itiş','Netijeli / pes itiş','ÝANGYÇ MUKDARY','ITIŞ DEREJESI','GÄMINIŇ EGILIŞ BURÇY','Düşüşi başlat','Wagtlaýyn duruz','DAŞKY KAMERA / GÖZEGÇILIK','SIMULÝASIÝA GÖRNÜŞI','BEÝIKLIK','DIK TIZLIK','ÝERE GÖRÄ GAPDAL TIZLIK','AGYRLYK TIZLENMESI','GÄMINIŇ MASSASY','ÝANGYÇ MUKDARY','GAPDAL SÜÝŞME','ATMOSFERA DYKYZLYGY','DINAMIKI BASYŞ','UÇUŞ WAKALARY'],
physics:['UÇUŞ AKADEMIÝASY / 004','Fizikany<br><em>duý.</em>','Formulalary uçuşdaky gämi bilen baglanyşdyr. Parametri üýtget we netijesini gör.','AGYRLYK TIZLENMESI','Agyrlyk beýiklik bilen üýtgeýär.','Planetanyň merkezinden uzaklaşdygyňça agyrlyk güýji peselýär. G — ähliumumy gravitasion hemişelik, M — jisimiň massasy, R — ortaça radius, h — beýiklik.','HEREKETLENDIRIŞ','Itiş güýji ýangyjy sarp edýär.','Ýangyç sarp edilende gäminiň massasy azalýar we şol bir itiş has köp tizlenme döredýär. F — itiş güýji, ṁ — ýangyç sarp ediş tizligi, Isp — udel impuls, g₀ — standart agyrlyk tizlenmesi.','ATMOSFERA','Howa garşylygy atmosfera bagly.','Atmosferanyň dykyzlygy we otnositel tizlik aerodinamiki garşylygy kesgitleýär. D — garşylyk güýji, ρ — dykyzlyk, v — atmosfera görä tizlik, Cd — garşylyk koeffisiýenti, A — salgylanma meýdany.','GONUŞ','Her hereketiň öz bahasy bar.','Raketa deňlemesi ýangyç massasyny gazanylýan tizlik üýtgemesi bilen baglanyşdyrýar. Δv — tizlik üýtgemesi, m₀ — başlangyç massa, m₁ — soňky massa; Isp we g₀ hereketlendirijiniň häsiýetlerini görkezýär.','DINAMIKI BASYŞ','Tizlik basyşy güýçli ýokarlandyrýar.','Dinamiki basyş atmosfera dykyzlygyna we otnositel tizligiň kwadratyna bagly. q — dinamiki basyş, ρ — dykyzlyk, v — atmosfera görä tizlik.'],
mission:['WEZIPE 01 / ARES ILKINJI ŞÖHLESI','Mars garaşýar.<br><em>Sen taýynmy?</em>','Marsyň ýüzüne dolandyrylýan düşüşi ýerine ýetir. Dik tizligi we gapdal hereketi gözegçilikde sakla, ýangyç ätiýaçlygyny tygşytla.','Dolandyrylýan wezipä başla ↗'],
method:['INŽENERÇILIK BELLIKLERI / 005','Gözellikden öň<br><em>ylym.</em>','Dünýä parametrleri takmynan salgylanma bahalarydyr. Model ýönekeýleşdirilen simulýasiýany hakyky inženerçilik hökmünde görkezmeýär.','Salgylanma hemişelikleri','Agyrlyk güýji şar görnüşli jisim üçin GM/(R+h)² boýunça hasaplanýar. Tekiz däl şekil we aýlanmanyň netijesinde täsirli agyrlygyň peselmegi hasaba alynmaýar.','Sanly integrasiýa','Ekran 60 Hz täzelenýär; ýarym-implisit Euler fizika hasaplamasy iň köp 1/120 sekuntlyk çäkli ädimleri ulanýar.','Hakyky ugurlar','Gaz we buz äpetleriniň gonup boljak anyk gaty ýüzi ýok. Şonuň üçin olarda gonuş däl-de, atmosfera zondynyň çäkleri modellenýär.','Dolandyryş çaklamalary','Gäminiň egiliş burçy göni berilýän ideal girişdir. Burç tizligi, inersiýa momenti we hereketlendirijileriň dinamikasy hasaplanmaýar.','Analitiki barlaglar','Regresiýa synaglary ters-kare agyrlyk çägini, eksponensial atmosferanyň bir ölçeg beýikligindäki e-kat azalmasyny, dinamiki basyşyň tizlik kwadratyna baglylygyny we howasyz Aýdaky erkin gaçyşyň analitiki çägini barlaýar. Bu synaglar modeli hakyky missiýa üçin tassyklamaýar.']
}
};
let currentLanguage='tk';
function renderLanguageWorlds(){
 document.querySelectorAll('.planet-card').forEach((card,i)=>{const b=byId(card.dataset.world),t=WORLD_TK[b.id];card.querySelector('h3').textContent=currentLanguage==='tk'?t[0]:b.name;card.querySelector('.type').textContent=currentLanguage==='tk'?(b.solid===false?'Atmosfera zondunyň düşüşi':b.atmosphere?'Atmosferada hereketlendirijili düşüş':'Hereketlendirijili düşüş'):(b.solid===false?'Atmospheric probe descent':b.atmosphere?'Atmospheric / powered descent':'Powered descent');card.querySelector('p').textContent=currentLanguage==='tk'?t[2]:b.description;card.querySelector('.planet-card-top span').textContent=String(i+1).padStart(2,'0')+' / '+(currentLanguage==='tk'?t[1]:b.kind).toUpperCase();});
 [...$('body-select').options].forEach(o=>{const b=byId(o.value),t=WORLD_TK[b.id];o.textContent=(currentLanguage==='tk'?t[0]:b.name)+(b.solid===false?(currentLanguage==='tk'?' · zond':' · probe'):'');});
 const b=flight.body,t=WORLD_TK[b.id];$('scene-world').textContent=(currentLanguage==='tk'?t[0]:b.name).toUpperCase()+' / '+(b.solid===false?(currentLanguage==='tk'?'ATMOSFERA ZONDY':'ATMOSPHERIC PROBE'):(currentLanguage==='tk'?'ÝÜZE DÜŞÜŞ':'SURFACE APPROACH'));
 $('body-facts').innerHTML=(currentLanguage==='tk'?'ŞAR MODEL AGYRLYGY':'SPHERICAL MODEL GRAVITY')+'&nbsp; '+b.g.toFixed(2)+' m/s²<br>'+(currentLanguage==='tk'?'ORTAÇA RADIUS':'MEAN RADIUS')+'&nbsp; '+(b.radius/1000).toFixed(0)+' km<br>'+(currentLanguage==='tk'?'ATMOSFERA':'ATMOSPHERE')+'&nbsp; '+(b.atmosphere?(currentLanguage==='tk'?'BAR':'PRESENT'):(currentLanguage==='tk'?'ÝOK':'NEAR VACUUM'))+'<br>'+(currentLanguage==='tk'?'SALGY TEMPERATURASY':'REFERENCE TEMP')+'&nbsp; '+b.temp+' K';
}
function updatePhysicsExperiment(){
 const select=$('experiment-world'),slider=$('experiment-altitude');
 if(!select||!slider||!select.value)return;
 const body=byId(select.value),altitude=Number(slider.value),g=gravityAt(body,altitude),rho=densityAt(body,altitude),surfaceG=gravityAt(body,0),change=(g/surfaceG-1)*100;
 $('experiment-altitude-value').textContent=(altitude/1000).toFixed(1)+' km';
 $('experiment-gravity').textContent=g.toFixed(4)+' m/s²';
 $('experiment-density').textContent=rho.toExponential(3)+' kg/m³';
 $('experiment-change').textContent=(change>0?'+':'')+change.toFixed(2)+'%';
}
function checkGravityAnswer(){
 const answer=$('gravity-answer').value,feedback=$('gravity-check-feedback');
 if(!answer){feedback.textContent=currentLanguage==='tk'?'Ilki jogaby saýla.':'Choose an answer first.';return;}
 const correct=answer==='quarter';
 feedback.textContent=correct?(currentLanguage==='tk'?'Dogry. g = GM/(2R)² = g₀/4, ýagny ýüzdäki bahanyň dörtden biri.':'Correct. g = GM/(2R)² = g₀/4, one quarter of the surface value.'):(currentLanguage==='tk'?'Täzeden synanyş. Agyrlyk aralygyň kwadratyna ters proporsionaldyr.':'Try again. Gravity is inversely proportional to the square of distance.');
 feedback.dataset.result=correct?'correct':'incorrect';
}
function applyLanguage(lang){
 currentLanguage=lang==='en'?'en':'tk';document.querySelectorAll('.scene-fallback').forEach(node=>{node.textContent=currentLanguage==='tk'?node.dataset.fallbackTk:node.dataset.fallbackEn;});const t=COPY[currentLanguage],set=(s,v,html=false)=>{const n=document.querySelector(s);if(n){if(html)n.innerHTML=v;else if(n.querySelector('.eyebrow-line')){const line=n.querySelector('.eyebrow-line'),idx=n.querySelector('.eyebrow-index');n.textContent=v;n.prepend(line);if(idx)n.append(idx);}else n.textContent=v;}};
 document.documentElement.lang=currentLanguage;
 document.querySelectorAll('#main-nav a').forEach((n,i)=>{if(t.nav[i])n.textContent=t.nav[i];});
 set('.system-status','<i></i>'+(currentLanguage==='tk'?'ULGAMLAR TAÝÝAR':'SYSTEMS NOMINAL'),true);set('.launch-link',currentLanguage==='tk'?'Başlat ↗':'Launch ↗');set('.visual-hint',currentLanguage==='tk'?'AÝLA · ÝAKYNLAŞDYR':'DRAG TO ORBIT · SCROLL TO ZOOM');set('.hero-bottom span:first-child',currentLanguage==='tk'?'UÇUŞ DINAMIKASY / OKUW MODELI':'FLIGHT DYNAMICS / EDUCATIONAL MODEL');set('.keyboard-note',currentLanguage==='tk'?'BOŞLUK: BAŞLAT / DURUZ · ↑ ↓: ITIŞ DEREJESI · R: GAÝTALA':'SPACE: START / PAUSE · ↑ ↓: THROTTLE · R: RESET');set('.model-note',currentLanguage==='tk'?'<b>MODEL BARADA</b> 3D görnüş bilen görkezilýän okuw maksatly 2D nokat-massa uçuş modeli. Hakyky missiýa simulýatory däl; aerodinamika, relýef, gurluş ýükleri we dolandyryş ýönekeýleşdirilen.':'<b>MODEL NOTE</b> Educational 2D point-mass flight model with a 3D visual layer. Not a certified flight simulator; aerodynamics, terrain, structural loads and guidance are simplified.',true);set('.source-links span',currentLanguage==='tk'?'YLMY SALGYLANMALAR':'REFERENCE STARTING POINTS');set('footer p',currentLanguage==='tk'?'Bilesigelijiler üçin uçuş dinamikasy laboratoriýasy.':'A flight-dynamics laboratory for curious minds.');set('.footer-tag',currentLanguage==='tk'?'OKUW MODELI · V1.0':'EDUCATIONAL MODEL · V1.0');
 set('.hero .eyebrow',t.hero[0]);set('.hero-kicker',currentLanguage==='tk'?'PLANETAR DÜŞÜŞ PROGRAMMASY':'PLANETARY DESCENT PROGRAM');set('.hero h1',t.hero[1],true);set('.hero-lede',t.hero[2]);document.querySelectorAll('.hero-buttons a').forEach((n,i)=>n.textContent=t.hero[3+i]);document.querySelectorAll('.hero-stats small').forEach((n,i)=>n.textContent=t.hero[5+i]);
 const setGroup=(sel,arr)=>document.querySelectorAll(sel).forEach((n,i)=>{if(arr[i]!==undefined)n.innerHTML=arr[i];});
 set('#atlas .eyebrow',t.atlas[0]);set('#atlas h2',t.atlas[1],true);set('#atlas .section-lede',t.atlas[2]);
 set('#simulator .eyebrow',t.sim[0]);set('#simulator h2',t.sim[1],true);set('#simulator .section-lede',t.sim[2]);set('.live-pill',t.sim[3]);set('.panel-topline span',t.sim[4]);
 document.querySelectorAll('.control-panel .field-label').forEach((n,i)=>{const ix=[5,6,9,10,11][i];if(t.sim[ix]){const marker=n.querySelector('span');n.textContent=t.sim[ix];if(marker)n.prepend(marker);}});
 document.querySelectorAll('#engine-select option').forEach((n,i)=>n.textContent=t.sim[7+i]);set('#start-btn',t.sim[12]);set('#pause-btn',flight.status==='paused'?(currentLanguage==='tk'?'Dowam et':'Resume'):t.sim[13]);
 const displayLabel=document.querySelector('.display-top span');if(displayLabel)displayLabel.innerHTML='<i class="display-live"></i> '+t.sim[14];document.querySelectorAll('.scene-overlay span')[1].textContent=t.sim[15];
 document.querySelectorAll('.telemetry-grid small').forEach((n,i)=>n.textContent=t.sim[16+i]);set('.altitude-marker span',currentLanguage==='tk'?'BEÝIKLIK':'ALTITUDE');set('.camera-hint',currentLanguage==='tk'?'AÝLAMAK ÜÇIN SÜÝŞÜR · ÝAKYNLAŞDYRMAK ÜÇIN TEKER':'DRAG TO ORBIT · SCROLL TO ZOOM');set('.event-log .panel-title span',t.sim[25]);
 set('#physics .eyebrow',t.physics[0]);set('#physics h2',t.physics[1],true);set('#physics .section-lede',t.physics[2]);document.querySelectorAll('.lesson').forEach((n,i)=>{const k=3+i*3;n.querySelector('span').textContent='0'+(i+1)+' / '+t.physics[k];n.querySelector('h3').textContent=t.physics[k+1];n.querySelector('p').textContent=t.physics[k+2];});
 set('#missions .eyebrow',t.mission[0]);set('#missions h2',t.mission[1],true);set('#missions .mission-card p:not(.eyebrow)',t.mission[2]);set('#mars-mission',t.mission[3]);set('.mission-graphic span',currentLanguage==='tk'?'SALGYLANDYRYŞ GONUŞ ZOLAGY':'REFERENCE LANDING ZONE');
 set('#gravity-check-title',currentLanguage==='tk'?'Barlag: beýiklik radiusa deň bolsa, agyrlyk näçe bolar?':'Quick check: what happens to gravity when altitude equals the radius?');set('#gravity-check-description',currentLanguage==='tk'?'Şar görnüşli modelde h = R bolanda merkezden aralyk 2R bolýar. Netijäni saýla.':'In the spherical model, h = R means the distance from the centre is 2R. Choose the result.');set('#gravity-answer-label',currentLanguage==='tk'?'Jogabyňy saýla':'SELECT YOUR ANSWER');const gravityOptions=$('gravity-answer').options;gravityOptions[0].textContent=currentLanguage==='tk'?'Saýla...':'Choose...';gravityOptions[1].textContent=currentLanguage==='tk'?'½ — ýarysyna düşýär':'½ — falls to one half';gravityOptions[2].textContent=currentLanguage==='tk'?'¼ — dörtden birine düşýär':'¼ — falls to one quarter';gravityOptions[3].textContent=currentLanguage==='tk'?'⅛ — sekizden birine düşýär':'⅛ — falls to one eighth';$('gravity-check-button').textContent=currentLanguage==='tk'?'Jogaby barla':'Check answer';$('gravity-check-feedback').textContent='';set('#experiment-title',currentLanguage==='tk'?'Beýiklik agyrlyk güýjüni we atmosferany nähili üýtgedýär?':'How does altitude change gravity and atmosphere?');set('#experiment-description',currentLanguage==='tk'?'Bir dünýäni saýla we beýikligi üýtget. Modeliň matematiki netijelerini derrew deňeşdir; bu hakyky atmosfera ölçegi däl-de, ulanylýan ýönekeýleşdirilen formulalaryň netijesidir.':'Choose a world and change altitude. Compare the model outputs immediately; these are results of the simplified equations, not measured atmospheric profiles.');set('#experiment-world-label',currentLanguage==='tk'?'Dünýä':'WORLD');$('experiment-altitude-label').childNodes[0].textContent=currentLanguage==='tk'?'Beýiklik: ':'ALTITUDE: ';set('#experiment-gravity-label',currentLanguage==='tk'?'Agyrlyk tizlenmesi':'GRAVITATIONAL ACCELERATION');set('#experiment-density-label',currentLanguage==='tk'?'Atmosfera dykyzlygy':'ATMOSPHERIC DENSITY');set('#experiment-change-label',currentLanguage==='tk'?'Ýüz derejesinden üýtgeşme':'CHANGE FROM REFERENCE LEVEL');updatePhysicsExperiment();set('#method .eyebrow',t.method[0]);set('#method h2',t.method[1],true);set('#method .section-lede',t.method[2]);document.querySelectorAll('.method-grid h3,.method-grid p').forEach((n,i)=>{if(t.method[i+3])n.textContent=t.method[i+3];});
 set('.text-link',currentLanguage==='tk'?'Planetalar atlasyna geç ↗':'Explore planetary atlas ↗');set('.label-two',currentLanguage==='tk'?'GÜN ULGAMY':'SOLAR SYSTEM');
 const sw=$('language-switch');sw.dataset.language=currentLanguage;sw.setAttribute('aria-checked',String(currentLanguage==='tk'));sw.setAttribute('aria-label',currentLanguage==='en'?'Switch to Turkmen':'Switch to English');sw.querySelector('.tm').classList.toggle('active',currentLanguage==='tk');sw.querySelector('.en').classList.toggle('active',currentLanguage==='en');renderLanguageWorlds();updateTelemetry();
}
$('language-switch').addEventListener('click',e=>{const side=e.target.closest('.language-option');if(side)applyLanguage(side.classList.contains('en')?'en':'tk');else applyLanguage($('language-switch').dataset.language==='tk'?'en':'tk');});

const atlas=$('atlas-grid');WORLDS.forEach((b,i)=>{const card=document.createElement('article');card.className='planet-card';card.dataset.world=b.id;card.setAttribute('role','button');card.tabIndex=0;card.setAttribute('aria-label',`Select ${b.name} for the landing simulation`);card.innerHTML=`<div class="planet-card-top"><span>${String(i+1).padStart(2,'0')} / ${b.kind.toUpperCase()}</span><span aria-hidden="true">↗</span></div><div class="planet-orb-wrap"><div class="planet-orb" aria-hidden="true" style="background:radial-gradient(circle at 32% 26%,${b.colors[2]},${b.colors[0]} 42%,${b.colors[1]} 85%,#060b12 100%)"></div></div><h3>${b.name}</h3><div class="type">${b.solid===false?'Atmospheric probe descent':b.atmosphere?'Atmospheric / powered descent':'Powered descent'}</div><p>${b.description}</p>`;const choose=()=>{$('body-select').value=b.id;selectBody();location.hash='simulator';};card.addEventListener('click',choose);card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose();}});atlas.append(card);});
const experimentSelect=$('experiment-world');WORLDS.forEach(b=>{const option=document.createElement('option');option.value=b.id;option.textContent=b.name;experimentSelect.append(option);});experimentSelect.value='mars';experimentSelect.addEventListener('change',updatePhysicsExperiment);$('experiment-altitude').addEventListener('input',updatePhysicsExperiment);$('gravity-check-button').addEventListener('click',checkGravityAnswer);
const bodySelect=$('body-select');WORLDS.forEach(b=>{const o=document.createElement('option');o.value=b.id;o.textContent=b.name+(b.solid===false?' · probe':'');bodySelect.append(o);});bodySelect.value='mars';
let flight=createFlight(byId('mars')),flightRaf=0,last=0,scene3d=null;
function logEvent(message,type=''){
 const tkMessages={
  'Flight computer ready · SI units · bounded 120 Hz maximum integration step':'Uçuş kompýuteri taýýar · SI birlikleri · iň köp 1/120 s integrasiýa ädimi',
  'Descent clock started · manual throttle is live':'Düşüş başlady · itiş güýji el bilen dolandyrylýar',
  'Flight computer reset · vehicle ready':'Uçuş kompýuteri täzelendi · gämi taýýar',
  'Soft touchdown confirmed':'Ýumşak gonuş üstünlikli tamamlandy',
  'Impact outside landing limits':'Gonuş çäklerinden daşarda ýere degildi',
  'Probe limit reached · no accessible solid surface':'Zondyň çäk bahasyna ýetildi · elýeterli gaty ýüz ýok',
  'Probe limit reached · dynamic pressure limit exceeded':'Zondyň dinamiki basyş çäginden geçildi',
  'Probe depth limit reached · no accessible solid surface':'Zondyň çuňluk çägine ýetildi · elýeterli gaty ýüz ýok'
 };
 const p=document.createElement('p');p.className='event '+type;
 const dot=document.createElement('i');p.append(dot);
 p.append(document.createTextNode(currentLanguage==='tk'?(tkMessages[message]||message):message));
 $('events').prepend(p);while($('events').children.length>5)$('events').lastChild.remove();
}
function updateTelemetry(){const b=flight.body,lat=flight.vx-surfaceVelocityAt(b,flight.altitude),g=gravityAt(b,flight.altitude),rho=densityAt(b,flight.altitude),relativeSpeed=Math.hypot(lat,flight.vy),dynamicPressure=dynamicPressureAt(b,flight.altitude,relativeSpeed);$('altitude').innerHTML=fmt(Math.max(0,flight.altitude),0)+' <i>m</i>';$('vertical-speed').innerHTML=fmt(flight.vy)+' <i>m/s</i>';$('horizontal-speed').innerHTML=fmt(lat)+' <i>m/s</i>';$('gravity').innerHTML=fmt(g,2)+' <i>m/s²</i>';$('mass').innerHTML=fmt(flight.mass,0)+' <i>kg</i>';$('fuel').innerHTML=fmt(flight.fuel,0)+' <i>kg</i>';$('downrange').innerHTML=fmt(flight.x||0,0)+' <i>m</i>';$('air-density').innerHTML=rho.toExponential(2)+' <i>kg/m³</i>';$('dynamic-pressure').innerHTML=fmt(dynamicPressure/1000,2)+' <i>kPa</i>';$('scene-altitude').innerHTML=fmt(Math.max(0,flight.altitude)/1000,2)+' <small>km</small>';$('sim-time').textContent='T+'+String(Math.floor(flight.time/60)).padStart(2,'0')+':'+String(Math.floor(flight.time%60)).padStart(2,'0');$('flight-state').textContent=currentLanguage==='tk'?({ready:'TAÝÝAR',running:'IŞLEÝÄR',paused:'DURUZYLDY',landed:'GONULDY',crashed:'ÝERE DEGDİ', 'probe-lost':'ZOND ÝITDI'}[flight.status]||flight.status.toUpperCase()):flight.status.toUpperCase().replace('-',' ');$('flight-state').className='state-chip '+(flight.status==='running'?'running':flight.status==='landed'?'landed':'');}
function reconfigureFlight(fuel,engine){stopFlightLoop();flight=createFlight(flight.body,fuel,engine);if(scene3d)scene3d.update(flight);$('start-btn').disabled=false;$('pause-btn').disabled=true;$('pause-btn').textContent=currentLanguage==='tk'?'Duruz':'Pause';updateTelemetry();}
function selectBody(){stopFlightLoop();const b=byId(bodySelect.value);flight=createFlight(b,Number($('fuel-range').value),$('engine-select').value);$('start-btn').disabled=false;$('pause-btn').disabled=true;$('pause-btn').textContent=currentLanguage==='tk'?'Duruz':'Pause';$('throttle-range').value=0;$('throttle-output').textContent='0%';if(scene3d)scene3d.destroy();scene3d=initScene($('lander-canvas'),{body:b});if(scene3d)scene3d.update(flight);updateTelemetry();renderLanguageWorlds();}
function frame(t){flightRaf=0;if(flight.status!=='running'){last=0;return;}if(!last)last=t;const dt=Math.min((t-last)/1000,.12);last=t;advanceFlight(flight,dt);updateTelemetry();if(scene3d)scene3d.update(flight);if(flight.status!=='running'){logEvent(flight.events[0],flight.status==='landed'?'success':'warning');$('start-btn').disabled=true;$('pause-btn').disabled=true;last=0;return;}flightRaf=requestAnimationFrame(frame);}
function startFlightLoop(){if(!flightRaf&&flight.status==='running'){last=0;flightRaf=requestAnimationFrame(frame);}}
function stopFlightLoop(){if(flightRaf)cancelAnimationFrame(flightRaf);flightRaf=0;last=0;}
$('body-select').addEventListener('change',selectBody);$('fuel-range').addEventListener('input',e=>{$('fuel-output').textContent=Number(e.target.value).toLocaleString()+' kg';if(flight.status!=='running')reconfigureFlight(Number(e.target.value),$('engine-select').value);});$('engine-select').addEventListener('change',()=>{if(flight.status!=='running')reconfigureFlight(Number($('fuel-range').value),$('engine-select').value);});$('throttle-range').addEventListener('input',e=>{flight.throttle=Number(e.target.value)/100;$('throttle-output').textContent=e.target.value+'%';});$('pitch-range').addEventListener('input',e=>{flight.pitch=Number(e.target.value)*Math.PI/180;$('pitch-output').textContent=e.target.value+'°';});
$('start-btn').addEventListener('click',()=>{if(flight.status==='ready'){flight.status='running';$('start-btn').disabled=true;$('pause-btn').disabled=false;logEvent('Descent clock started · manual throttle is live');startFlightLoop();}});$('pause-btn').addEventListener('click',()=>{if(flight.status==='running'){flight.status='paused';stopFlightLoop();$('pause-btn').textContent=currentLanguage==='tk'?'Dowam et':'Resume';$('start-btn').disabled=true;}else if(flight.status==='paused'){flight.status='running';$('pause-btn').textContent=currentLanguage==='tk'?'Duruz':'Pause';$('start-btn').disabled=true;startFlightLoop();}updateTelemetry();});$('reset-btn').addEventListener('click',()=>{stopFlightLoop();flight=createFlight(byId(bodySelect.value),Number($('fuel-range').value),$('engine-select').value);if(scene3d)scene3d.update(flight);$('events').innerHTML='';logEvent('Flight computer reset · vehicle ready');$('start-btn').disabled=false;$('pause-btn').disabled=true;$('pause-btn').textContent=currentLanguage==='tk'?'Duruz':'Pause';updateTelemetry();renderLanguageWorlds();});$('mars-mission').addEventListener('click',()=>{bodySelect.value='mars';selectBody();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(flight.status==='running'){flight.status='paused';stopFlightLoop();$('pause-btn').disabled=false;$('pause-btn').textContent=currentLanguage==='tk'?'Dowam et':'Resume';$('start-btn').disabled=true;updateTelemetry();logEvent('Simulation paused because the page is hidden','warning');}}else{last=0;}});
document.addEventListener('keydown',e=>{if(e.target.matches('input,select,textarea'))return;if(e.code==='Space'){e.preventDefault();if(flight.status==='ready')$('start-btn').click();else $('pause-btn').click();}if(e.code==='KeyR')$('reset-btn').click();if(e.code==='ArrowUp'||e.code==='ArrowDown'){const el=$('throttle-range');el.value=Math.max(0,Math.min(100,Number(el.value)+(e.code==='ArrowUp'?5:-5)));el.dispatchEvent(new Event('input'));}});
$('menu-toggle').addEventListener('click',()=>{const open=$('main-nav').classList.toggle('open');$('menu-toggle').setAttribute('aria-expanded',String(open));$('menu-toggle').setAttribute('aria-label',open?(currentLanguage==='tk'?'Menýuny ýap':'Close menu'):(currentLanguage==='tk'?'Menýuny aç':'Open menu'));});document.querySelectorAll('#main-nav a').forEach(a=>a.addEventListener('click',()=>{$('main-nav').classList.remove('open');$('menu-toggle').setAttribute('aria-expanded','false');}));
const heroScene=initScene($('solar-canvas'),{body:byId('mars'),hero:true});selectBody();applyLanguage('tk');