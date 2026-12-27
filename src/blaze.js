/*BLAZE: loads Blaze Carter (rigid-bone glTF with 30 animation clips) into three.js and plays his clips*/
const AM_BLAZE_FACE_DEFAULT={idle:'confident',stance:'serious',entrance:'entrance',selection:'confident',match_start:'serious',victory:'victory',defeat:'sad',wave:'confident',nod:'confident',chess_enter:'serious',chess_idle:'serious',ludo_enter:'excited',dice_react:'excited',pool_enter:'serious',pool_aim:'serious',mafia_enter:'suspicious',mafia_suspect:'suspicious',arena_stance:'serious',arena_run:'serious',arena_attack:'excited',arena_hit:'surprised'};
const AM_BLAZE_LOOP=new Set(['idle','stance','chess_idle','arena_stance','arena_run']);
const amBlazeCache={};
function amGlb(b64){const u=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)),d=new DataView(u.buffer);
 if(d.getUint32(0,true)!==0x46546C67)throw new Error('not a glb');const jl=d.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(u.subarray(20,20+jl)));j.bin=u.buffer.slice(28+jl);j.cache={};return j}
function amGlbRead(j,i){if(j.cache[i])return j.cache[i];const a=j.accessors[i],v=j.bufferViews[a.bufferView],n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],T={5126:Float32Array,5123:Uint16Array,5125:Uint32Array}[a.componentType],start=(v.byteOffset||0)+(a.byteOffset||0);
 return j.cache[i]=new T(j.bin.slice(start,start+a.count*n*T.BYTES_PER_ELEMENT))}
// how a glTF colour (linear) looks on screen: the app's plain renderers show values as they are, so convert to sRGB
function amGlbMat(m){const p=m.pbrMetallicRoughness||{},f=p.baseColorFactor||[1,1,1,1],c=new THREE.Color(f[0],f[1],f[2]);c.convertLinearToSRGB();const o=new THREE.MeshStandardMaterial({color:c,metalness:p.metallicFactor==null?0:p.metallicFactor,roughness:p.roughnessFactor==null?1:p.roughnessFactor});o.name=m.name||'';
 if(m.emissiveFactor){o.emissive=new THREE.Color(m.emissiveFactor[0],m.emissiveFactor[1],m.emissiveFactor[2]).convertLinearToSRGB()}return o}
function amGlbBuild(b64){const j=amGlb(b64),mats=j.materials.map(amGlbMat),geos={},nodes=[];
 j.nodes.forEach((n,i)=>{const o=n.mesh!=null?new THREE.Group():new THREE.Object3D();o.name=n.name||('n'+i);if(n.translation)o.position.fromArray(n.translation);if(n.rotation)o.quaternion.fromArray(n.rotation);if(n.scale)o.scale.fromArray(n.scale);
  if(n.mesh!=null)for(const p of j.meshes[n.mesh].primitives){const key=n.mesh+':'+JSON.stringify(p.attributes),g=geos[key]||(geos[key]=(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(amGlbRead(j,p.attributes.POSITION),3));if(p.attributes.NORMAL!=null)g.setAttribute('normal',new THREE.BufferAttribute(amGlbRead(j,p.attributes.NORMAL),3));else{}
   if(p.indices!=null)g.setIndex(new THREE.BufferAttribute(amGlbRead(j,p.indices),1));if(p.attributes.NORMAL==null)g.computeVertexNormals();return g})()),m=new THREE.Mesh(g,mats[p.material]);m.castShadow=true;o.add(m)}
  nodes[i]=o});
 j.nodes.forEach((n,i)=>(n.children||[]).forEach(c=>nodes[i].add(nodes[c])));
 const clips={};(j.animations||[]).forEach(a=>{const tracks=[];for(const ch of a.channels){const s=a.samplers[ch.sampler],t=amGlbRead(j,s.input),v=amGlbRead(j,s.output),name=nodes[ch.target.node].name,step=s.interpolation==='STEP',path=ch.target.path,
   Tr=path==='rotation'?THREE.QuaternionKeyframeTrack:THREE.VectorKeyframeTrack,tr=new Tr(name+'.'+(path==='rotation'?'quaternion':path==='translation'?'position':'scale'),Array.from(t),Array.from(v),step?THREE.InterpolateDiscrete:THREE.InterpolateLinear);tracks.push(tr)}
  clips[a.name]=new THREE.AnimationClip(a.name,-1,tracks)});
 return{root:nodes[j.scenes[0].nodes[0]],clips,nodes}}
// one Blaze: his own copy of the node tree (geometry and materials are shared), a mixer, and helpers to play a body clip with a face clip on top
const AM_BLAZE_SLOTS=[['Jacket',['jkt']],['Jacket trim',['jkt2']],['Pants',['pant']],['Accent',['or']],['Skin',['skin','skin2']],['Hair',['hair','stub']]];
const AM_BLAZE_SWATCH={Jacket:['#26282f','#1b3a6b','#7a1f1f','#1f5a3a','#5a2a7a','#8a8f99','#d9d2c0','#c26a00'],'Jacket trim':['#3a3d48','#2b5ca8','#b03030','#2f8a56','#8a4fb5','#aab0ba','#f4f1ea','#ffb400'],Pants:['#1e2028','#14305a','#3a1c1c','#17402a','#2b1c3d','#5c6068','#c9c0a8','#2a2a2a'],Accent:['#f26a14','#18b4ff','#e02814','#38d27a','#c24dff','#ffd400','#f4f1ea','#ff4fa0'],Skin:['#f1c9a5','#e0ac82','#ca8b5d','#a56a43','#7d4a2c','#5a3320','#3d2316','#f7dcc4'],Hair:['#160f0a','#3a2414','#6b4423','#b8872b','#d9d2c0','#7a1f1f','#1b3a6b','#38d27a']};
function amBlazeLook(){try{return JSON.parse(localStorage.getItem('am-blaze-look')||'{}')||{}}catch(e){return{}}}
function amBlazeSaveLook(l){try{localStorage.setItem('am-blaze-look',JSON.stringify(l))}catch(e){}}
function amBlazePaint(root,look){const map={};AM_BLAZE_SLOTS.forEach(([n,ms])=>{if(look[n])ms.forEach(m=>map[m]=look[n])});if(!Object.keys(map).length&&!root.userData.painted)return;root.userData.painted=true;
 root.traverse(o=>{if(!o.isMesh||!o.material)return;const m=o.material,orig=o.userData.origColor||(o.userData.origColor=m.color.clone());if(!o.userData.own){o.material=m.clone();o.userData.own=true;o.userData.mname=m.name}const nm=o.userData.mname;o.material.color.copy(map[nm]?new THREE.Color(map[nm]):orig)})}
function amBlaze(opts={}){const proto=amBlazeCache.body||(amBlazeCache.body=amGlbBuild(AM_BLAZE_GLB)),root=proto.root.clone(true);
 root.traverse(o=>{if(o.isMesh){o.castShadow=true}});
 if(!opts.plain)amBlazePaint(root,amBlazeLook());
 const mixer=new THREE.AnimationMixer(root),act={};let body=null,faceAct=null;
 const hide=n=>{const o=root.getObjectByName(n);if(o)o.visible=false};
 const B={group:root,clips:proto.clips,names:Object.keys(proto.clips),mixer,
  play(name,o={}){const clip=proto.clips[name];if(!clip)return null;const a=act[name]||(act[name]=mixer.clipAction(clip));a.reset();a.setLoop(o.once||!AM_BLAZE_LOOP.has(name)?THREE.LoopOnce:THREE.LoopRepeat,Infinity);a.clampWhenFinished=true;
   if(body&&body!==a)body.fadeOut(o.fade==null?.25:o.fade);a.fadeIn(o.fade==null?.25:o.fade).play();body=a;
   const f='face_'+(o.face||AM_BLAZE_FACE_DEFAULT[name]||'neutral');if(proto.clips[f]){if(faceAct&&faceAct.getClip().name!==f)faceAct.fadeOut(.2);faceAct=act[f]||(act[f]=mixer.clipAction(proto.clips[f]));faceAct.reset();faceAct.setLoop(THREE.LoopRepeat,Infinity);faceAct.fadeIn(.2).play()}return a},
  update(dt){mixer.update(dt)},
  duration:n=>proto.clips[n]?proto.clips[n].duration:0,
  dispose(){mixer.stopAllAction()}};
 if(!opts.props){hide('HelmetWorn');hide('HelmetHeld');hide('Baton');hide('Cue')}
 B.repaint=l=>amBlazePaint(root,l);B.show=(n,v=true)=>{const o=root.getObjectByName(n);if(o)o.visible=v};
 B.play(opts.clip||'idle');return B}
function amBlazeBike(){const p=amBlazeCache.bike||(amBlazeCache.bike=amGlbBuild(AM_BLAZE_BIKE)),root=p.root.clone(true),mixer=new THREE.AnimationMixer(root);return{group:root,clips:p.clips,mixer,play(){const a=mixer.clipAction(p.clips.entrance_ride);a.reset();a.setLoop(THREE.LoopOnce);a.clampWhenFinished=true;a.play()},update:dt=>mixer.update(dt)}}
