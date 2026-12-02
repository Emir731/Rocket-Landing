export const G0=9.80665;
export const MAX_INTEGRATION_STEP=1/120;
export const DRAG_COEFFICIENT=1.35;
export const REFERENCE_AREA=2.2;
export const PROBE_DYNAMIC_PRESSURE_LIMIT=2_000_000;
export const PROBE_DEPTH_LIMIT=50_000;
export const LANDING_LIMITS={verticalSpeed:3,horizontalSpeed:2,pitch:12*Math.PI/180};
export const ATTITUDE_MODEL={momentInertia:900,proportionalGain:1000,derivativeGain:900,maxTorque:1800,maxCommand:20*Math.PI/180};
export const ENGINES={chemical:{name:'Chemical / high thrust',thrust:42000,isp:320},efficient:{name:'Efficient / low thrust',thrust:18000,isp:450}};
export const WORLDS=[
{id:'mercury',name:'Mercury',kind:'Rocky planet',radius:2439700,mu:2.2032e13,rotation:5067030,g:3.7015,atmosphere:false,density:0,scaleHeight:1,temp:440,colors:['#a9a39a','#5c5a58','#d6c9b8'],description:'An airless, cratered world with extreme day-night temperature swings.'},
{id:'venus',name:'Venus',kind:'Rocky planet',radius:6051800,mu:3.24859e14,rotation:-20996760,g:8.8700,atmosphere:true,density:65,scaleHeight:15900,temp:737,colors:['#d4a36a','#7f5235','#f1d5a4'],description:'A dense carbon-dioxide atmosphere, crushing pressure and intense heat.'},
{id:'earth',name:'Earth',kind:'Rocky planet',radius:6371000,mu:3.986004e14,rotation:86164,g:9.8202,atmosphere:true,density:1.225,scaleHeight:8500,temp:288,colors:['#3b83ad','#164a72','#86c8dd'],description:'A nitrogen-oxygen atmosphere with liquid-water oceans and familiar gravity.'},
{id:'moon',name:'Moon',kind:'Natural satellite',radius:1737400,mu:4.90487e12,rotation:2360590,g:1.6249,atmosphere:false,density:0,scaleHeight:1,temp:250,colors:['#b9b8b2','#62646a','#e6e2d9'],description:'A near-vacuum environment where engines must provide almost all braking.'},
{id:'mars',name:'Mars',kind:'Rocky planet',radius:3389500,mu:4.282837e13,rotation:88642.7,latitude:25,g:3.7279,atmosphere:true,density:.020,scaleHeight:11100,temp:210,colors:['#d77b55','#713c32','#f2b28b'],description:'A thin carbon-dioxide atmosphere: useful for aerobraking, but challenging for parachutes.'},
{id:'jupiter',name:'Jupiter',kind:'Gas giant',radius:69911000,mu:1.2668653e17,rotation:35730,g:25.9203,atmosphere:true,density:.16,scaleHeight:27000,temp:165,solid:false,colors:['#d7ad87','#815a49','#f1d3b1'],description:'Atmospheric probe descent ends at illustrative pressure or depth limits; no solid landing surface is available.'},
{id:'saturn',name:'Saturn',kind:'Gas giant',radius:58232000,mu:3.7931187e16,rotation:38362,g:11.1860,atmosphere:true,density:.19,scaleHeight:59000,temp:134,solid:false,colors:['#e4c99b','#9c805e','#f5e1b8'],description:'Atmospheric probe descent ends at illustrative pressure or depth limits; no solid landing surface is available.'},
{id:'uranus',name:'Uranus',kind:'Ice giant',radius:25362000,mu:5.793939e15,rotation:-62064,g:9.0076,atmosphere:true,density:.42,scaleHeight:27000,temp:76,solid:false,colors:['#9bd9dd','#3f899d','#c3f1ec'],description:'Atmospheric probe descent ends at illustrative pressure or depth limits; no solid landing surface is available.'},
{id:'neptune',name:'Neptune',kind:'Ice giant',radius:24622000,mu:6.836529e15,rotation:57996,g:11.2769,atmosphere:true,density:.45,scaleHeight:19000,temp:72,solid:false,colors:['#3b76d1','#142c75','#8bb7fa'],description:'Atmospheric probe descent ends at illustrative pressure or depth limits; no solid landing surface is available.'},
{id:'titan',name:'Titan',kind:'Natural satellite',radius:2575000,mu:8.978e12,rotation:1377648,g:1.3540,atmosphere:true,density:5.3,scaleHeight:40000,temp:94,colors:['#d69b4d','#80552c','#f3c477'],description:'Saturn’s largest moon, wrapped in a thick nitrogen-rich atmosphere.'},
{id:'europa',name:'Europa',kind:'Natural satellite',radius:1560800,mu:3.2027e12,rotation:306822,g:1.3147,atmosphere:true,density:1e-10,scaleHeight:1000,temp:102,colors:['#d8cbb1','#81725e','#eee5d3'],description:'An icy moon with a tenuous oxygen atmosphere and a fractured frozen surface.'},
{id:'io',name:'Io',kind:'Natural satellite',radius:1821600,mu:5.9599e12,rotation:152853,g:1.7961,atmosphere:true,density:1e-8,scaleHeight:5000,temp:130,colors:['#e5c76a','#a35e30','#f4e3a0'],description:'A volcanically active moon with a very tenuous sulfur-dioxide atmosphere.'},
{id:'enceladus',name:'Enceladus',kind:'Natural satellite',radius:252100,mu:7.2104e9,rotation:118386,g:.1135,atmosphere:true,density:1e-11,scaleHeight:1000,temp:75,colors:['#e9edf0','#9eaab6','#ffffff'],description:'A bright icy moon with a faint plume-fed exosphere.'},
{id:'ganymede',name:'Ganymede',kind:'Natural satellite',radius:2634100,mu:9.8878e12,rotation:618192,g:1.4251,atmosphere:true,density:1e-10,scaleHeight:1000,temp:110,colors:['#9b9285','#504d4b','#c7b9a5'],description:'The Solar System’s largest moon, with a tenuous oxygen atmosphere.'},
{id:'callisto',name:'Callisto',kind:'Natural satellite',radius:2410300,mu:7.1793e12,rotation:1441930,g:1.2358,atmosphere:true,density:1e-10,scaleHeight:1000,temp:134,colors:['#8e8279','#4c4542','#c0b3a5'],description:'A heavily cratered icy moon with a near-vacuum exosphere.'},
{id:'triton',name:'Triton',kind:'Natural satellite',radius:1353400,mu:1.4276e12,rotation:-507773,g:.7794,atmosphere:true,density:1e-5,scaleHeight:8000,temp:38,colors:['#d5c9b8','#716b69','#f4e8d8'],description:'Neptune’s retrograde moon, with a very thin nitrogen atmosphere.'},
{id:'pluto',name:'Pluto',kind:'Dwarf planet',radius:1188300,mu:8.71e11,rotation:-551856,g:.6168,atmosphere:true,density:1e-5,scaleHeight:17000,temp:44,colors:['#c9b2a1','#77645b','#ead9c9'],description:'A distant icy dwarf planet with a tenuous atmosphere that changes seasonally.'},
{id:'ceres',name:'Ceres',kind:'Dwarf planet',radius:469700,mu:6.263e10,rotation:32668,g:.2839,atmosphere:false,density:0,scaleHeight:1,temp:167,colors:['#8c8984','#49494a','#c8c3bc'],description:'The largest object in the asteroid belt, with extremely weak surface gravity.'}
];
export const byId=id=>WORLDS.find(w=>w.id===id)||WORLDS.find(w=>w.id==='mars');
const finiteAltitude=h=>Number.isFinite(h)?h:0;
export const surfaceVelocityAt=(b,h)=>{const raw=finiteAltitude(h),altitude=b.solid===false?raw:Math.max(0,raw);return 2*Math.PI*(b.radius+altitude)/b.rotation*Math.cos((b.latitude||0)*Math.PI/180);};
export const gravityAt=(b,h)=>{const raw=finiteAltitude(h),altitude=b.solid===false?Math.max(-b.radius+1,raw):Math.max(0,raw);return b.mu/Math.pow(b.radius+altitude,2);};
export const densityAt=(b,h)=>{if(!b.atmosphere)return 0;const raw=finiteAltitude(h),altitude=b.solid===false?raw:Math.max(0,raw);const exponent=Math.max(-50,Math.min(50,-altitude/Math.max(1,b.scaleHeight)));return b.density*Math.exp(exponent);};
export const dynamicPressureAt=(b,h,speed)=>{const v=Number.isFinite(speed)?Math.max(0,speed):0;return .5*densityAt(b,h)*v*v;};
export const dragForceAt=(b,h,speed)=>dynamicPressureAt(b,h,speed)*DRAG_COEFFICIENT*REFERENCE_AREA;
export function createFlight(body,fuel=1200,engine='chemical'){const safeFuel=Number.isFinite(fuel)?Math.max(0,fuel):1200,selectedEngine=ENGINES[engine]?engine:'chemical';return{body,engine:selectedEngine,status:'ready',time:0,altitude:8000,vx:surfaceVelocityAt(body,8000),vy:-75,mass:800+safeFuel,fuel:safeFuel,throttle:0,pitch:0,attitude:0,angularVelocity:0,x:0,events:['Flight computer ready · SI units · bounded 120 Hz maximum integration step'],touchdown:null};}
function integrateStep(s,h){
 if(s.status!=='running'||h<=0)return s;
 s.throttle=Number.isFinite(s.throttle)?Math.max(0,Math.min(1,s.throttle)):0;
 s.pitch=Number.isFinite(s.pitch)?Math.max(-ATTITUDE_MODEL.maxCommand,Math.min(ATTITUDE_MODEL.maxCommand,s.pitch)):0;
 s.attitude=Number.isFinite(s.attitude)?s.attitude:0;
 s.angularVelocity=Number.isFinite(s.angularVelocity)?s.angularVelocity:0;
 const b=s.body,e=ENGINES[s.engine]||ENGINES.chemical;
 const attitudeError=s.pitch-s.attitude;
 const commandedTorque=ATTITUDE_MODEL.proportionalGain*attitudeError-ATTITUDE_MODEL.derivativeGain*s.angularVelocity;
 const torque=Math.max(-ATTITUDE_MODEL.maxTorque,Math.min(ATTITUDE_MODEL.maxTorque,commandedTorque));
 const angularAcceleration=torque/ATTITUDE_MODEL.momentInertia;
 s.angularVelocity+=angularAcceleration*h;
 s.attitude+=s.angularVelocity*h;
 const g=gravityAt(b,s.altitude),rho=densityAt(b,s.altitude);
 const surfaceVx=s.vx-surfaceVelocityAt(b,s.altitude);
 const speed=Math.hypot(surfaceVx,s.vy);
 const drag=dragForceAt(b,s.altitude,speed);
 const dragX=speed>0?-drag*surfaceVx/speed/s.mass:0;
 const dragY=speed>0?-drag*s.vy/speed/s.mass:0;
 const initialMass=s.mass;
 const burnRate=e.thrust*s.throttle/(e.isp*G0);
 const burn=Math.min(s.fuel,burnRate*h);
 s.fuel=Math.max(0,s.fuel-burn);
 s.mass=Math.max(800,s.mass-burn);
 const propulsiveDeltaV=burn>0?e.isp*G0*Math.log(initialMass/s.mass):0;
 const propulsiveAcceleration=propulsiveDeltaV/h;
 const ax=dragX+propulsiveAcceleration*Math.sin(s.attitude);
 const ay=dragY+propulsiveAcceleration*Math.cos(s.attitude)-g;
 s.vx+=ax*h;
 s.vy+=ay*h;
 s.x=(s.x||0)+surfaceVx*h;
 s.altitude+=s.vy*h;
 s.time+=h;
 if(s.fuel<=0){s.fuel=0;s.throttle=0;}
 if(b.solid!==false&&s.altitude<=0){
  s.altitude=0;s.throttle=0;
  const lateral=s.vx-surfaceVelocityAt(b,0);
  s.touchdown=Math.hypot(lateral,s.vy);
  s.status=Math.abs(s.vy)<=LANDING_LIMITS.verticalSpeed&&Math.abs(lateral)<=LANDING_LIMITS.horizontalSpeed&&Math.abs(s.attitude)<=LANDING_LIMITS.pitch?'landed':'crashed';
  s.events.unshift(s.status==='landed'?'Soft touchdown confirmed':'Impact outside landing limits');
 }
 if(b.solid===false){
  const relativeSpeedAfter=Math.hypot(s.vx-surfaceVelocityAt(b,s.altitude),s.vy);
  const dynamicPressure=dynamicPressureAt(b,s.altitude,relativeSpeedAfter);
  if(dynamicPressure>PROBE_DYNAMIC_PRESSURE_LIMIT||s.altitude< -PROBE_DEPTH_LIMIT){
   s.status='probe-lost';
   s.events.unshift(dynamicPressure>PROBE_DYNAMIC_PRESSURE_LIMIT?'Probe limit reached · dynamic pressure limit exceeded':'Probe depth limit reached · no accessible solid surface');
  }
 }
 return s;
}
export function stepFlight(s,dt=1/60){if(!s||s.status!=='running'||!Number.isFinite(dt)||dt<=0||dt>10)return s;let remaining=dt;while(remaining>1e-10&&s.status==='running'){const h=Math.min(remaining,MAX_INTEGRATION_STEP);integrateStep(s,h);remaining-=h;}return s;}
export function advanceFlight(s,seconds){if(!s||s.status!=='running'||!Number.isFinite(seconds)||seconds<=0||seconds>10)return s;let left=seconds;while(left>1e-9&&s.status==='running'){const dt=Math.min(1/60,left);stepFlight(s,dt);left-=dt;}return s;}