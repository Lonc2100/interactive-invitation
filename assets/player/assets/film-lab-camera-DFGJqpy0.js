import{W as ve,A as we,S as xe,O as Me,G as b,M as g,C as Q,g as H,e as ye,s as Se,E as be,T as Re,m as Ce,l as le,a as X,n as Ie,c as Pe,d as Te,H as Ae,f as ke,V as ze}from"./studio_small_03_1k-dHXAKT-i.js";import{R as Ee}from"./RoundedBoxGeometry-BIB0EK0m.js";import{p as De}from"./empty-media-ZRWlx7A8.js";function qe(A,de,pe,{tabletop:O=!1,initialPhoto:me=De,paperPreview:V=!1}={}){const u=new ve({alpha:!0,antialias:!0});u.setPixelRatio(Math.min(devicePixelRatio,1.5)),u.toneMapping=we,u.toneMappingExposure=1.08,A.append(u.domElement);const k=new xe;let z=!1,Y;const r=new Me(-1,1,1,-1,.1,25),a=new b;k.add(a);const s=new g({color:"#c4c7c7",metalness:O?.64:.92,roughness:O?.52:.29,envMapIntensity:.42}),i=new g({color:"#17151a",metalness:.32,roughness:.48,envMapIntensity:.07}),E=document.createElement("canvas");E.width=E.height=160;const Z=E.getContext("2d"),v=Z.createImageData(160,160);let w=41;for(let e=0;e<v.data.length;e+=4)w=1664525*w+1013904223>>>0,v.data[e]=v.data[e+1]=v.data[e+2]=92+(w>>>27),v.data[e+3]=255;Z.putImageData(v,0,0);const $=new Q(E),R=new g({color:"#171718",roughness:.93,bumpMap:$,bumpScale:.013}),D=document.createElement("canvas");D.width=512,D.height=128;const x=D.getContext("2d");x.fillStyle="#8d8b82",x.fillRect(0,0,512,128);for(let e=1;e<128;e+=3)for(let t=1;t<512;t+=3){w=1664525*w+1013904223>>>0;const n=(w>>>28)/10;x.fillStyle="#aaa79b",x.fillRect(t+n,e,1.6,1),x.fillStyle="#6e6d64",x.fillRect(t+n+.3,e+1,1.4,.8)}const F=new Q(D);F.colorSpace=H;const ue=new g({map:F,metalness:.12,roughness:.8,bumpMap:F,bumpScale:.019}),G=document.createElement("canvas");G.width=1024,G.height=96;const c=G.getContext("2d");c.fillStyle="#242422",c.fillRect(0,0,1024,96),c.translate(1024,96),c.rotate(Math.PI),c.textAlign="center",c.textBaseline="middle";const ee=["4","5.6","8","11","16","22"];for(let e=0;e<12;e++){const t=42+85*e;c.fillStyle="#ddd8cd",c.font="25px Arial",c.fillText(ee[e%ee.length],t,65),c.fillRect(t-1,41,2,10),c.fillStyle=e%3===0?"#d9ac63":"#b6b2aa",c.fillRect(t-1,18,2,e%3===0?15:8)}const U=new Q(G);U.colorSpace=H;const fe=new g({map:U,metalness:.19,roughness:.55}),he=new g({color:"#0b0b0e",roughness:1}),L=new g({color:"#363f46",metalness:.65,roughness:.16,envMapIntensity:.14});new ye().load(Se,e=>{if(z){e.dispose();return}Y=e,e.mapping=be,s.envMap=i.envMap=L.envMap=e,s.envMapRotation.y=i.envMapRotation.y=L.envMapRotation.y=.53,s.needsUpdate=i.needsUpdate=L.needsUpdate=!0,y(),A.dataset.studioReady=""});function o(e,t,n,S,h,I,P,T,m){const N=new X(new Ee(n,S,h,3,I),t);return N.position.set(P,T,m),e.add(N),N}function l(e,t,n,S,h,I,P,T="z"){const m=new X(new ke(n,n,S,64),t);return T==="z"&&(m.rotation.x=Math.PI/2),m.position.set(h,I,P),e.add(m),m}o(a,s,2.58,1.42,2.46,.13,0,-.06,.05),o(a,i,2.61,.87,2.48,.115,0,-.13,.04),o(a,R,2.35,.72,.09,.045,0,-.12,1.3),o(a,s,2.44,.09,2.36,.051,0,.681,.06),o(a,i,2.29,.12,2.22,.061,0,.722,.025),o(a,s,1.96,.08,1.96,.038,0,.788,.02),o(a,he,1.83,.09,1.83,.025,0,.795,.02),o(a,i,2.23,.51,.24,.071,0,-.11,1.33),o(a,s,2.43,.44,.59,.062,0,.438,1.36),o(a,ue,2.26,.07,.52,.045,0,.67,1.374);for(const e of[-1,1])l(a,i,.048,.011,e*1.04,.705,1.51,"y"),o(a,s,.059,.014,.01,.004,e*1.04,.712,1.51);o(a,s,.24,.08,.15,.027,0,.73,1.13),o(a,i,.137,.034,.079,.014,0,.778,1.14);for(const e of[-1,1])o(a,R,.047,.7,1.68,.018,e*1.32,-.12,.08);const d=new b;l(a,i,.84,.35,0,.03,-1.31),d.position.z=-.27,a.add(d),l(d,s,.83,.08,0,.03,-1.18),l(d,i,.79,.56,0,.03,-1.46),l(d,s,.77,.06,0,.03,-1.76),l(d,fe,.735,.39,0,.03,-1.93),l(d,L,.61,.038,0,.03,-2.13);for(let e=0;e<44;e++){const t=e*Math.PI*2/44,n=o(d,R,.045,.038,.26,.013,Math.cos(t)*.79,.03+Math.sin(t)*.79,-1.52);n.rotation.z=t}for(let e=0;e<18;e++){const t=e*Math.PI*2/18,n=o(d,s,.019,.014,.058,.004,Math.cos(t)*.738,.03+Math.sin(t)*.738,-2.079);n.rotation.z=t}const M=new b;M.position.set(1.04,.753,1.008),a.add(M),l(M,s,.107,.07,0,0,0,"y"),l(M,i,.076,.015,0,.038,0,"y"),l(M,s,.029,.017,0,.044,0,"y"),l(a,i,.153,.038,1.04,.715,1.008,"y");const p=new b;p.position.set(0,.905,-.884),a.add(p),o(p,s,1.98,.073,1.89,.043,0,0,.913),o(p,R,1.84,.038,1.75,.023,0,.034,.918),o(p,i,1.74,.013,.016,.006,0,.054,1.64),o(p,R,.78,.043,.13,.035,0,.062,1.4),o(p,i,1.82,.03,1.7,.019,0,-.037,.918),o(p,s,.23,.045,.14,.016,0,.043,1.816);const te=[-1,1].map(e=>{const t=new b;return t.position.set(.88*e,.854,.015),o(t,i,.81,.031,1.74,.016,-e*.403,0,0),a.add(t),t}),q=new b;q.position.set(0,.852,.886),o(q,i,1.75,.032,.235,.014,0,0,-.108),a.add(q);const ae=new Re;function oe(e){const{width:t,height:n}=e.image;f.uniforms.drawingScale.value.set(Math.max(1,n/t)/.91,Math.max(1,t/n)/.91)}const ne=ae.load(me,e=>{z||(V&&oe(e),y())});ne.colorSpace=H;const f=new Ce({uniforms:{photo:{value:ne},defocus:{value:0},light:{value:1},paperPreview:{value:V},drawingScale:{value:new le(1,1)}},vertexShader:`
      varying vec2 uvScreen;
      void main() {
        uvScreen=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
      }
    `,fragmentShader:`
      uniform sampler2D photo;
      uniform float defocus;
      uniform float light;
      uniform bool paperPreview;
      uniform vec2 drawingScale;
      varying vec2 uvScreen;
      vec3 sampleImage(vec2 at) {
        if (paperPreview) {
          vec2 coords=(vec2(1.0-at.x,at.y)-0.5)*drawingScale+0.5;
          vec3 sheet=vec3(0.55,0.47,0.34);
          if (any(lessThan(coords,vec2(0.0)))||any(greaterThan(coords,vec2(1.0)))) return sheet;
          vec4 ink=texture2D(photo,coords);
          return mix(sheet,ink.rgb,ink.a);
        }
        return texture2D(photo, vec2(0.5+(0.5-at.x)*0.6664, at.y)).rgb;
      }
      void main() {
        vec2 at=uvScreen;
        vec3 c=sampleImage(at)*0.23;
        for(int i=0;i<12;i++){
          float a=float(i)*0.523599;
          vec2 d=vec2(cos(a),sin(a));
          c+=sampleImage(at+d*defocus*0.027)*0.043;
          c+=sampleImage(at+d*defocus*0.063)*0.0211667;
        }
        vec2 centered=abs(at-0.5);
        float field=1.0-0.59*smoothstep(0.24,0.70,length(centered*vec2(0.94,1.03)));
        float gleam=(1.0-smoothstep(0.004,0.28,abs(at.x*0.87+at.y-1.22)))*
                    smoothstep(0.36,0.97,at.y)*0.055;
        float paper=(fract(sin(dot(floor(at*770.0),vec2(12.9898,78.233)))*43758.5453)-0.5)*0.007;
        vec3 lit=max(vec3(0.0),c*vec3(1.09,1.01,0.92)*field*light+vec3(1.0,0.77,0.47)*gleam+paper);
        gl_FragColor=vec4(lit,1.0);
        #include <colorspace_fragment>
      }
    `}),_=new X(new Ie(1.62,1.62),f);_.rotation.x=-Math.PI/2,_.position.set(0,.849,.025),a.add(_);const j=new Pe(new Te("#fff1d7"),130,22,.75,.82);j.position.set(-3.7,6.4,2.3),k.add(j,j.target,new Ae("#e2e6e4","#64634c",1.25));let C,W=0,se=0;const ge=e=>Math.max(0,Math.min(1,e)),J=e=>1-(1-ge(e))**3;function B(e,t,n){p.rotation.x=-1.54*e,te[0].rotation.z=1.47*t,te[1].rotation.z=-1.47*t,q.rotation.x=1.52*t,M.position.y=.753-.032*n,f.uniforms.defocus.value=n,f.uniforms.light.value=.98-.14*n}function y(){u.render(k,r)}function K(e){const t=(e-se)/(O&&W===1?1.9:1);W===1?(B(J(t/390),J((t-53)/365),0),t<425&&(C=requestAnimationFrame(K))):(B(1,1,J(t/245)),t<250&&(C=requestAnimationFrame(K))),y()}function ie(){const{width:e,height:t}=A.getBoundingClientRect();if(!e||!t)return;const n=e/t,S=Math.max(5.24,3.45/n);r.left=-S*n/2,r.right=-r.left,r.top=S/2,r.bottom=-r.top,r.up.set(0,0,-1),r.position.set(0,8,-.43),r.lookAt(0,0,-.43),r.updateMatrixWorld(),r.updateProjectionMatrix(),u.setSize(e,t,!1),a.updateMatrixWorld(!0);const h=(I,P,T)=>{const m=a.localToWorld(new ze(I,P,T)).project(r);return new le((m.x*.5+.5)*e,(.5-m.y*.5)*t)};de(h(0,.98,.25),h(1.04,.815,1.008),h(0,.85,.025)),y()}const re=new ResizeObserver(ie);re.observe(A),ie();function ce(e){W=e,cancelAnimationFrame(C),se=performance.now(),pe.matches?(B(1,1,W===2?1:0),y()):C=requestAnimationFrame(K)}return{open:()=>ce(1),expose:()=>ce(2),async focusOn(e){const t=await ae.loadAsync(e);if(z){t.dispose();return}t.colorSpace=H,f.uniforms.photo.value.dispose(),f.uniforms.photo.value=t,V&&oe(t),B(1,1,0),y()},dispose(){z=!0,cancelAnimationFrame(C),re.disconnect();const e=new Set;k.traverse(t=>{t.geometry?.dispose(),t.material&&e.add(t.material)}),e.forEach(t=>t.dispose()),Y?.dispose(),f.uniforms.photo.value.dispose(),$.dispose(),F.dispose(),U.dispose(),u.dispose()}}}export{qe as mountCamera};
