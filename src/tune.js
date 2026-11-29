/*TUNE*/
// 3D games watch their own frame rate and give up sharpness, then shadows, on phones that cannot keep up
(()=>{const Real=THREE.WebGLRenderer;THREE.WebGLRenderer=function(options){const r=new Real(options),draw=r.render.bind(r);let last=0,sum=0,n=0,skip=3,level=0;
 r.render=(scene,camera)=>{draw(scene,camera);r.userLevel=level;if(level>1)return;const now=performance.now(),gap=now-last;last=now;if(gap>2500)return;if(skip>0){skip--;return}sum+=gap;n++;
  if(n<12&&sum<1500)return;const slow=sum/n>34;sum=0;n=0;if(!slow)return;level++;skip=2;
  r.setPixelRatio(Math.min(r.getPixelRatio(),level===1?1.25:1));
  if(level===2&&r.shadowMap.enabled){r.shadowMap.enabled=false;scene.traverse(o=>{for(const m of[].concat(o.material||[]))m.needsUpdate=true})}};
 return r}})();
