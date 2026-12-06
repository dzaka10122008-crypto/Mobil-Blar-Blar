import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// STREET RUSH 3D — enhanced visual edition
const loading=document.getElementById('loading');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9ccfe8);
scene.fog=new THREE.FogExp2(0xa8c9d8,0.00165);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,1000);
camera.position.set(0,7,14);

const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.22;
document.body.appendChild(renderer.domElement);

const hemi=new THREE.HemisphereLight(0xdff5ff,0x59634b,2.05);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffedcf,3.2);
sun.position.set(-65,100,35);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-95;sun.shadow.camera.right=95;sun.shadow.camera.top=95;sun.shadow.camera.bottom=-95;
sun.shadow.camera.near=1;sun.shadow.camera.far=250;
sun.shadow.bias=-0.00025;
scene.add(sun);
const fill=new THREE.DirectionalLight(0x9dcfff,.7);fill.position.set(50,30,-80);scene.add(fill);

const mat=(color,roughness=.82,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const world=new THREE.Group();scene.add(world);
function box(parent,w,h,d,material,x,y,z,cast=true,receive=true){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
 m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=receive;parent.add(m);return m;
}
function cyl(parent,rt,rb,h,material,x,y,z,segments=16){
 const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,segments),material);
 m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function sphere(parent,r,material,x,y,z,sx=1,sy=1,sz=1){
 const m=new THREE.Mesh(new THREE.SphereGeometry(r,18,12),material);
 m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;parent.add(m);return m;
}

// Procedural asphalt texture: subtle aggregate and worn patches.
function makeRoadTexture(){
 const c=document.createElement('canvas');c.width=512;c.height=512;
 const g=c.getContext('2d');g.fillStyle='#343a42';g.fillRect(0,0,512,512);
 for(let i=0;i<18000;i++){
  const v=35+Math.random()*55;g.fillStyle=`rgba(${v},${v+2},${v+5},${Math.random()*.22})`;
  const s=Math.random()*2.4;g.fillRect(Math.random()*512,Math.random()*512,s,s);
 }
 for(let i=0;i<20;i++){g.strokeStyle='rgba(12,17,22,.12)';g.lineWidth=1+Math.random()*2;g.beginPath();g.moveTo(Math.random()*512,Math.random()*512);g.lineTo(Math.random()*512,Math.random()*512);g.stroke()}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,22);t.colorSpace=THREE.SRGBColorSpace;return t;
}
const asphalt=new THREE.MeshStandardMaterial({map:makeRoadTexture(),roughness:.96});
const sidewalk=mat(0x9a9b96),curb=mat(0xc7c4b7),grass=mat(0x608653);
const road=box(world,19,.22,620,asphalt,0,0,-125,false);
box(world,5,.32,620,sidewalk,-12,0.04,-125,false);
box(world,5,.32,620,sidewalk,12,0.04,-125,false);
box(world,620,.22,19,asphalt,0,0,-125,false);
box(world,620,.32,5,sidewalk,0,.04,-137,false);
box(world,620,.32,5,sidewalk,0,.04,-113,false);
box(world,900,.2,900,grass,0,-.25,-125,false);
for(const s of [-1,1]){
 box(world,.28,.14,620,curb,s*9.65,.2,-125,false);
 box(world,.28,.14,620,curb,s*14.35,.2,-125,false);
}
const line=mat(0xf4e8c5,.7);
for(let z=-430;z<190;z+=15)box(world,.16,.035,7,line,0,.145,z,false);
for(let x=-420;x<420;x+=15)box(world,7,.035,.16,line,x,.145,-125,false);
const crossMat=mat(0xe9e7d8);
for(let z=-75;z< -55;z+=4)box(world,18,.04,1.2,crossMat,0,.16,z,false);

// Sky sun and soft clouds
const sunDisc=new THREE.Mesh(new THREE.SphereGeometry(13,24,16),new THREE.MeshBasicMaterial({color:0xffedc2}));
sunDisc.position.set(-115,95,-330);scene.add(sunDisc);
const cloudMat=new THREE.MeshStandardMaterial({color:0xf3f7f5,roughness:1});
for(let i=0;i<24;i++){
 const cloud=new THREE.Group();cloud.position.set((Math.random()-.5)*500,48+Math.random()*45,-360+Math.random()*500);scene.add(cloud);
 const n=3+Math.floor(Math.random()*4);
 for(let j=0;j<n;j++)sphere(cloud,3+Math.random()*3,cloudMat,(j-(n-1)/2)*4,Math.random()*2,Math.random()*3,1.5,.55,1);
}

// Textured building facade generated per building.
function buildingTexture(baseColor,lit){
 const c=document.createElement('canvas');c.width=256;c.height=512;const g=c.getContext('2d');
 g.fillStyle=baseColor;g.fillRect(0,0,256,512);
 g.fillStyle='rgba(0,0,0,.12)';g.fillRect(0,0,256,18);
 for(let y=28;y<500;y+=42){
  for(let x=15;x<245;x+=38){
   g.fillStyle=lit?'#b7d8df':'#40596a';g.fillRect(x,y,23,27);
   g.fillStyle='rgba(255,255,255,.22)';g.fillRect(x+2,y+2,3,23);
   g.fillStyle='rgba(18,31,43,.55)';g.fillRect(x+22,y,2,27);
  }
  g.fillStyle='rgba(255,255,255,.12)';g.fillRect(0,y+31,256,3);
 }
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
const facades=[
 ['#788b99',false],['#b5a28b',true],['#667f8b',false],['#c1b8a5',true],
 ['#6e7889',false],['#9aa8a3',true],['#8a8294',false],['#a7a08d',true]
];
function makeBuilding(x,z,w,d,h,index){
 const group=new THREE.Group();group.position.set(x,0,z);world.add(group);
 const [base,lit]=facades[index%facades.length];
 const facade=new THREE.MeshStandardMaterial({map:buildingTexture(base,lit),roughness:.94});
 box(group,w,h,d,facade,0,h/2,0);
 box(group,w+.7,.55,d+.7,mat(0x454f59),0,h+.27,0);
 // Rooftop equipment, parapets and air conditioners
 box(group,w*.78,.45,d*.75,mat(0x59636b),0,h+.72,0);
 for(let k=0;k<2;k++){
  box(group,2.2,1.2,2,mat(0x7f898d),-w*.25+k*w*.5,h+1.25,0);
 }
 // ground floor shop windows
 box(group,w*.82,2.8,.12,mat(0x243b48,.3,.25),0,1.65,d/2+.07);
 box(group,w*.84,.25,.35,mat(index%2?0xd6a56b:0x4d7588),0,3.25,d/2+.2);
 // side trim
 box(group,.18,h,d+.12,mat(0xd1c7b3),-w/2, h/2,d/2+.04,false);
 box(group,.18,h,d+.12,mat(0xd1c7b3),w/2,h/2,d/2+.04,false);
}
const buildingColors=facades;
for(let side of [-1,1]){
 let idx=0;
 for(let z=-390;z<145;z+=48){
  const h=20+Math.random()*38,w=17+Math.random()*10,d=25+Math.random()*8;
  makeBuilding(side*(24+Math.random()*4),z,w,d,h,idx++);
 }
}
// Distant skyline silhouettes
for(let i=0;i<85;i++){
 const x=(Math.random()-.5)*650,z=-440-Math.random()*120,h=15+Math.random()*55;
 box(world,12+Math.random()*17,h,13+Math.random()*18,mat([0x8299a6,0x9aabb0,0x718b99][i%3]),x,h/2,z,false);
}

// Detailed trees and landscaped strips
const trunkMat=mat(0x765039),leafMats=[mat(0x34794b),mat(0x428957),mat(0x286b43)];
for(let z=-390;z<145;z+=18){
 for(let side of [-1,1]){
  const x=side*15.8;
  cyl(world,.28,.42,2.7,trunkMat,x,1.35,z,9);
  const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(2.1,1),leafMats[Math.floor(Math.random()*3)]);
  crown.position.set(x,3.6,z);crown.scale.y=1.25;crown.castShadow=true;world.add(crown);
  // small planter
  box(world,2.1,.45,2.1,mat(0x7e8178),x,.3,z,false);
 }
}
// Street lights with warm lamps
for(let z=-370;z<150;z+=34){
 for(let side of [-1,1]){
  const x=side*9.2;
  cyl(world,.09,.14,7,mat(0x333c46),x,3.5,z,10);
  box(world,1.65,.12,.13,mat(0x333c46),x-side*.72,6.8,z);
  const bulb=new THREE.MeshStandardMaterial({color:0xffe4a5,emissive:0xffc66b,emissiveIntensity:.5});
  box(world,.62,.16,.48,bulb,x-side*1.45,6.65,z);
 }
}
// Roadside signs and billboards
for(let z=-330;z<120;z+=95){
 for(let side of [-1,1]){
  const x=side*18;
  cyl(world,.12,.16,4,mat(0x5b6268),x,2,z,8);
  box(world,3.5,1.8,.18,mat(side===1?0x1f6170:0xa34e43),x,4,z);
  box(world,2.8,.12,.2,mat(0xf4d98a),x,4.7,z-.12);
 }
}

// Player sports car — sculpted body, glass, lights, rims and spoiler
const car=new THREE.Group();scene.add(car);
const paint=new THREE.MeshPhysicalMaterial({color:0xe83b32,metalness:.68,roughness:.24,clearcoat:1,clearcoatRoughness:.16});
const black=mat(0x10151b,.45),glass=new THREE.MeshPhysicalMaterial({color:0x15384a,metalness:.3,roughness:.12,clearcoat:1});
const chrome=new THREE.MeshStandardMaterial({color:0xb8c4cb,metalness:.85,roughness:.22});
const headlight=new THREE.MeshStandardMaterial({color:0xfff0c2,emissive:0xffd47b,emissiveIntensity:1.3});
const tailLight=new THREE.MeshStandardMaterial({color:0xff222c,emissive:0xff0710,emissiveIntensity:1.0});
const bodyShape=new THREE.Shape();
bodyShape.moveTo(-1.12,-2.05);bodyShape.lineTo(1.12,-2.05);bodyShape.lineTo(1.25,-1.35);bodyShape.lineTo(1.18,1.55);bodyShape.lineTo(.9,2.05);bodyShape.lineTo(-.9,2.05);bodyShape.lineTo(-1.18,1.55);bodyShape.lineTo(-1.25,-1.35);bodyShape.closePath();
const bodyGeo=new THREE.ExtrudeGeometry(bodyShape,{depth:.72,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.12,bevelThickness:.1});
bodyGeo.rotateX(-Math.PI/2);
const bodyMesh=new THREE.Mesh(bodyGeo,paint);bodyMesh.position.y=.68;bodyMesh.castShadow=true;bodyMesh.receiveShadow=true;car.add(bodyMesh);
// lower splitter and hood detail
box(car,2.25,.16,.48,black,0,.55,-2.1);
box(car,1.75,.08,1.05,paint,0,1.04,-1.2);
box(car,1.35,.055,.13,mat(0x9b2025),0,1.105,-1.45);
const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.62,.75,2.05),glass);cabin.position.set(0,1.48,-.15);cabin.castShadow=true;car.add(cabin);
const roof=new THREE.Mesh(new THREE.BoxGeometry(1.52,.13,1.55),paint);roof.position.set(0,1.89,-.2);roof.castShadow=true;car.add(roof);
box(car,1.75,.14,.35,paint,0,1.25,1.78);
box(car,2.15,.13,.22,black,0,1.15,2.12);
box(car,2.2,.12,.38,black,0,.55,2.05);
for(const x of [-.82,.82]){
 box(car,.48,.12,.65,headlight,x,.87,-2.06);
 box(car,.48,.13,.28,tailLight,x,.85,2.08);
 // mirrors
 box(car,.25,.16,.35,paint,x*1.48,1.35,-.7);
 // wheels and metallic rims
 for(const z of [-1.28,1.3]){
  const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.3,24),black);
  wheel.rotation.z=Math.PI/2;wheel.position.set(x*1.18,.57,z);wheel.castShadow=true;car.add(wheel);
  const rim=new THREE.Mesh(new THREE.CylinderGeometry(.27,.27,.315,16),chrome);
  rim.rotation.z=Math.PI/2;rim.position.set(x*1.18,.57,z);car.add(rim);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.33,12),black);hub.rotation.z=Math.PI/2;hub.position.set(x*1.18,.57,z);car.add(hub);
  for(let a=0;a<5;a++){
   const spoke=box(car,.045,.34,.055,chrome,x*1.18,.57,z);spoke.rotation.x=a*Math.PI/5;
  }
 }
}
car.position.set(0,0,5);

// Decorative parked cars
for(let i=0;i<14;i++){
 const z=-20-i*26;
 for(let side of [-1,1]){
  const parked=new THREE.Group();parked.position.set(side*(15.4+Math.random()),0,z+(Math.random()-.5)*7);world.add(parked);
  const pm=mat([0x2877bd,0xdadbd3,0x252b36,0xe0a23b,0x39836f][i%5],.35,.35);
  box(parked,1.85,.62,3.65,pm,0,.7,0);box(parked,1.42,.58,1.72,glass,0,1.28,-.1);
  for(let wx of [-.92,.92])for(let wz of [-1.1,1.1])box(parked,.28,.62,.68,black,wx,.48,wz);
 }
}

// Driving controls
const keys={},touch={left:false,right:false,gas:false,brake:false};
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==='c')cameraMode=(cameraMode+1)%2;if(e.key==='Escape')togglePause()});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
document.querySelectorAll('[data-control]').forEach(btn=>{
 const k=btn.dataset.control;
 const on=e=>{e.preventDefault();touch[k]=true},off=e=>{e.preventDefault();touch[k]=false};
 btn.addEventListener('pointerdown',on);['pointerup','pointerleave','pointercancel'].forEach(ev=>btn.addEventListener(ev,off));
});
let paused=false,cameraMode=0,velocity=0,steer=0,distance=0,heading=0;
const speedEl=document.getElementById('speed'),distanceEl=document.getElementById('distance');
function togglePause(){paused=!paused;document.getElementById('pauseOverlay').hidden=!paused}
document.getElementById('pauseBtn').onclick=togglePause;
document.getElementById('resumeBtn').onclick=togglePause;
document.getElementById('resetBtn').onclick=()=>{car.position.set(0,0,5);heading=0;velocity=0;steer=0;paused=false;document.getElementById('pauseOverlay').hidden=true};
let prev=performance.now();
const target=new THREE.Vector3();
function animate(now){
 requestAnimationFrame(animate);const dt=Math.min((now-prev)/1000,.04);prev=now;
 if(!paused){
  const forward=keys.w||keys.arrowup||touch.gas,backward=keys.s||keys.arrowdown||touch.brake;
  const left=keys.a||keys.arrowleft||touch.left,right=keys.d||keys.arrowright||touch.right;
  if(forward)velocity=Math.min(velocity+18*dt,44);
  else if(backward)velocity=Math.max(velocity-35*dt,-9);
  else velocity*=Math.pow(.986,dt*60);
  if(keys[' '])velocity*=Math.pow(.9,dt*60);
  steer=THREE.MathUtils.damp(steer,(left?1:0)-(right?1:0),7,dt);
  if(Math.abs(velocity)>.35)heading+=steer*dt*(1.72*Math.min(Math.abs(velocity)/12,1.55))*Math.sign(velocity);
  car.rotation.y=heading;
  car.position.x-=Math.sin(heading)*velocity*dt;car.position.z-=Math.cos(heading)*velocity*dt;
  car.position.x=THREE.MathUtils.clamp(car.position.x,-245,245);car.position.z=THREE.MathUtils.clamp(car.position.z,-390,125);
  distance+=Math.abs(velocity)*dt/1000;
  speedEl.textContent=String(Math.round(Math.abs(velocity)*3.6)).padStart(3,'0');
  distanceEl.innerHTML=distance.toFixed(2)+' <small>KM</small>';
 }
 const offset=cameraMode===0?new THREE.Vector3(0,6.5,13.8):new THREE.Vector3(0,2.4,.25);
 const rotated=offset.clone().applyAxisAngle(new THREE.Vector3(0,1,0),heading);
 target.set(car.position.x,car.position.y+1.05,car.position.z);
 camera.position.lerp(target.clone().add(rotated),cameraMode===0?.065:.18);
 camera.lookAt(target.x,target.y+(cameraMode===0?1.0:.35),target.z);
 renderer.render(scene,camera);
}
requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2))});
loading.style.display='none';
