'use strict';

// Small WebGL scene, in the pixel coordinates of the 2172 x 724 panorama.
// The camera looks along -Z, with positive Y down. The offline cover renderer
// also calls this function so the resting pose and the first frame coincide.
function sharkModel(canvas) {
  const gl = canvas.getContext('webgl', {alpha:true, antialias:true, premultipliedAlpha:true});
  if (!gl) return null;
  const vertex = `
    attribute vec3 aPosition, aNormal;
    uniform mat4 model;
    uniform mat3 normal;
    varying vec3 N, P, local;
    void main(){
      local = aPosition;
      P = (model * vec4(local, 1.)).xyz;
      N = normal * aNormal;
      float w = 1. - P.z / 2180.;
      gl_Position = vec4((P.x-1700.) / 380., (355.-P.y) / 311., -P.z/650., w);
    }`;
  const fragment = `
    precision highp float;
    varying vec3 N, P, local;
    uniform vec3 base;
    uniform float night, material, blush, chin;
    void main(){
      vec3 n = normalize(N);
      vec3 v = normalize(vec3(1700.,355.,2180.) - P);
      float facing = clamp(dot(v,n),0.,1.);
      float rim = pow(1.-facing, 2.5);
      vec3 albedo = base;
      float ao = 1.;
      // Painted belly and the curved white patch on the snout.
      if (material==1.) {
        float line = 22.+.00179*local.x*local.x+.09*max(0.,100.-local.z);
        albedo=mix(albedo,vec3(.992,.998,1.),smoothstep(line-1.,line+1.,local.y));
        float d = length(vec2(abs(local.x)-106., (local.y-23.)*1.5));
        albedo=mix(albedo,vec3(1.,.53,.61),(.06+.82*blush)*(1.-smoothstep(5.,26.,d)));
        float cup=length(vec2(local.y+2.,local.z+46.));
        ao*=mix(.55,1.,smoothstep(46.,86.,cup));
        ao*=mix(.70,1.,smoothstep(10.,36.,abs(local.z+46.)));
      }
      if(material==2.) {
        float line=local.z-.65*max(0.,local.y);
        albedo=mix(albedo,vec3(.95,.98,1.),smoothstep(57.,59.,line));
        ao *= .66+.34*smoothstep(chin-42.,chin+45.,P.y+.0018*pow(abs(P.x-1685.),2.));
        float arm=length((P.xy-vec2(1707.,497.))*vec2(.35,.84));
        ao*=mix(.77,1.,smoothstep(24.,46.,arm));
        ao*=mix(.65,1.,smoothstep(51.,82.,length(P.xy-vec2(1630.,594.))));
      }
      // Warm key, soft sky fill, and blue bounce from the water.
      vec3 light=normalize(vec3(-.55,-.82,.54));
      float d = dot(light,n);
      float wrap=smoothstep(-.68,.98,d);
      vec3 color=albedo*mix(vec3(.34,.5,.74),vec3(1.08,1.055,1.015),wrap);
      color+=vec3(.014,.048,.097)*max(n.x,0.);
      if(material==1.) color+=vec3(.43,.37,.235)*smoothstep(25.,85.,local.y)*(1.-smoothstep(0.,141.,abs(local.x)));
      float gloss=pow(max(0.,dot(n,normalize(light+v))), material==3. ? 45. : 19.);
      color+=gloss*(material==3. ? .33 : .18)*vec3(.84,.95,1.);
      color+=vec3(.61,.9,1.)*rim*(.18+.47*max(-n.y,0.));
      color+=vec3(.3,.65,1.)*.47*pow(max(0.,dot(n,normalize(vec3(.9,-.4,-.2)))),5.);
      color*=mix(1.,.7,smoothstep(596.,646.,P.y));
      if(night>.5) {
        float screen=1.-smoothstep(104.,348.,distance(P,vec3(1540.,475.,157.)));
        float glow=screen*(.33+.67*max(0.,dot(n,normalize(vec3(1540.,474.,190.)-P))));
        vec3 moon=normalize(vec3(-.72,-.65,-.36));
        float m=max(0.,dot(n,moon));
        color=color*vec3(.34,.51,.86)+m*m*vec3(.16,.39,.78);
        color+=albedo*glow*vec3(.87,.72,.5)+vec3(.085,.14,.28)*glow;
        color+=rim*vec3(.07,.39,.72)*max(0.,-n.y);
      }
      if(material==7.) color*=.85+.15*smoothstep(446.,523.,P.y);
      if(material==8.) color*=.80+.20*smoothstep(531.,585.,P.y);
      if(material==9.) color+=vec3(.15,.15,.14)*(.72-.58*night)*max(0.,.5-local.y/120.);
      color*=mix(vec3(.81,.88,1.),vec3(1.),ao)*ao*(1.-.45*pow(1.-facing,4.));
      if(material==4.) {
        // Glass eyes have a dark pupil, a blue lower iris and two reflections.
        color=vec3(.018,.043,.112)+vec3(.018,.14,.24)*smoothstep(.05,.68,n.y);
        color+=vec3(.1,.17,.21)*rim;
        vec2 uv=(local.xy-vec2(90.,-6.))/vec2(15.,22.);
        float shine=1.-smoothstep(.2,.26,length(uv-vec2(-.27,-.38)));
        shine+=1.-smoothstep(.08,.14,length(uv-vec2(.28,.35)));
        color=mix(color,vec3(1.),shine);
      }
      if(material==5.) color=base*mix(1.,.87,night);
      if(material==6.) color=base*(.83+.17*wrap);
      gl_FragColor=vec4(color,1.);
    }`;
  const program = gl.createProgram();
  function shader(type, source) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    gl.attachShader(program, s);
    gl.deleteShader(s);
  }
  shader(gl.VERTEX_SHADER, vertex);
  shader(gl.FRAGMENT_SHADER, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const uniform = key => gl.getUniformLocation(program, key);
  const model = uniform('model'), normal = uniform('normal'), base = uniform('base');
  const chin=uniform('chin');
  const material = uniform('material'), night = uniform('night'), blush = uniform('blush');
  const {sin, cos, PI, hypot, sqrt, max, min} = Math;
  const TAU = 2*PI;
  const sub = (a,b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit = a => {const s = hypot(...a)||1; return a.map(k=>k/s);};
  const T=(x,y,z)=>[1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1];
  const X=a=>[1,0,0,0, 0,cos(a),sin(a),0, 0,-sin(a),cos(a),0, 0,0,0,1];
  const Y=a=>[cos(a),0,-sin(a),0, 0,1,0,0, sin(a),0,cos(a),0, 0,0,0,1];
  const Z=a=>[cos(a),sin(a),0,0, -sin(a),cos(a),0,0, 0,0,1,0, 0,0,0,1];
  const S=(x,y,z)=>[x,0,0,0, 0,y,0,0, 0,0,z,0, 0,0,0,1];
  function mul(a,b) {
    const r=new Float32Array(16);
    for(let j=0;j<16;j+=4) for(let i=0;i<4;i++)
      r[i+j]=a[i]*b[j]+a[i+4]*b[j+1]+a[i+8]*b[j+2]+a[i+12]*b[j+3];
    return r;
  }
  const place=(...ms)=>ms.reduce(mul);

  // All the indexed surfaces share one vertex buffer and one index buffer.
  // Their normals come from the tangent plane, including on the tapered fins.
  const data=[], indices=[];
  function surface(cols, rows, sample, flip=1) {
    const start=indices.length, first=data.length/6;
    for(let j=0;j<=rows;j++) for(let i=0;i<=cols;i++){
      const u=i/cols, v=j/rows, s=min(.99999,max(.00001,v)), e=.00001;
      const du=sub(sample(u+e,s),sample(u-e,s));
      const dv=sub(sample(u,s+e),sample(u,s-e));
      const n=unit(cross(du,dv));
      data.push(...sample(u,v),...n.map(a=>a*flip));
      if(i<cols && j<rows){
        const k=first+j*(cols+1)+i, b=k+cols+1;
        indices.push(k,k+1,b,b,k+1,b+1);
      }
    }
    return {offset:start*2, count:indices.length-start};
  }
  function loft(profile, slices=32) {
    return surface(slices,profile.length-1,(u,v)=>{
      const t=v*(profile.length-1), i=min(profile.length-2,Math.floor(t));
      const [y,rx,rz=rx,x=0,z=0]=profile[i].map((a,k)=>a+(profile[i+1][k]-a)*(t-i));
      return [x+rx*sin(u*TAU),y,z+rz*cos(u*TAU)];
    });
  }
  function oval(rx,ry,rz,bulge=()=>0,cols=32,rows=20){
    return surface(cols,rows,(u,v)=>{
      const a=TAU*u,b=PI*(v-.5);
      return [rx*cos(b)*sin(a),ry*sin(b),rz*cos(b)*cos(a)+bulge(sin(b))];
    });
  }
  function tube(curve,r,steps=20,sides=8,hint=[0,0,1]){
    return surface(sides,steps,(u,v)=>{
      const p=curve(v), t=unit(sub(curve(v+.0001),curve(v-.0001)));
      const a=unit(cross(t,hint)), b=cross(a,t);
      const radius=typeof r==='number'?r:r(v);
      return p.map((value,i)=>value+radius*(a[i]*sin(TAU*u)+b[i]*cos(TAU*u)));
    });
  }
  function box(w,h,depth,r){
    const edge=min(depth*.48,2.7);
    return surface(36,12,(u,v)=>{
      const t=(min(1,max(0,(v*12-1)/10))-.5)*PI;
      const shrink=edge*(1-cos(t)), scale=min(1,(1-v)*12,v*12);
      u=(u+1)%1;
      const k=Math.floor(u*4), a=(k+min(1,(u*36-k*9)/8))*PI/2;
      const x=[1,-1,-1,1][k]*(w/2-r), y=[1,1,-1,-1][k]*(h/2-r);
      return [(x+cos(a)*(r-shrink))*scale,(y+sin(a)*(r-shrink))*scale,
        Math.sign(v-.5)*(depth/2-edge)+edge*sin(t)];
    });
  }
  const ball=oval(1,1,1);
  function disk(radius,depth,edge=2){
    const end=depth*.5, bevel=min(edge,end*.96);
    return loft([[-end,.01],[-end,radius-bevel],[-end+bevel*.3,radius-bevel*.25],
      [-end+bevel,radius],[end-bevel,radius],[end-bevel*.3,radius-bevel*.25],
      [end,radius-bevel],[end,.01]],48);
  }
  const ink=0x0a1f40, blue=0x49adfb, navy=0x16284e, white=0xfafcff;
  const HEAD=1, BELLY=2, GLOSS=3, EYE=4, LIGHT=5, INK=6, ARM=7, FOOT=8, METAL=9;
  const nm=new Float32Array(9);
  function draw(obj,m,c,kind=0){
    // All matrices are rotations with per-axis scales. Use the cofactors
    // for normals so the light still wraps correctly when the cheeks squash.
    const det=m[0]*(m[5]*m[10]-m[6]*m[9])+m[1]*(m[6]*m[8]-m[4]*m[10])+m[2]*(m[4]*m[9]-m[5]*m[8]);
    const sign=det<0?-1:1;
    for(let k=0;k<3;k++){
      const i=(k+1)%3*4, j=(k+2)%3*4;
      nm[3*k]=sign*(m[i+1]*m[j+2]-m[i+2]*m[j+1]);
      nm[3*k+1]=sign*(m[i+2]*m[j]-m[i]*m[j+2]);
      nm[3*k+2]=sign*(m[i]*m[j+1]-m[i+1]*m[j]);
    }
    gl.uniformMatrix4fv(model,false,m);
    gl.uniformMatrix3fv(normal,false,nm);
    gl.uniform3f(base,(c>>16)/255,((c>>8)&255)/255,(c&255)/255);
    gl.uniform1f(material,kind);
    gl.drawElements(gl.TRIANGLES,obj.count,gl.UNSIGNED_SHORT,obj.offset);
  }
  const bead=(parent,x,y,z,rx,ry,rz,c,kind)=>draw(ball,place(parent,T(x,y,z),S(rx,ry,rz)),c,kind);


  // A slightly pear-shaped muzzle. The pupils, smile and gill slits sit on
  // the same surface and rotate around the same pivot as the headphones.
  const nose = s => 17*(1-s*s)*(1+s);
  const head = oval(146,115,171,nose,64,40);
  const shell = oval(150,130,146,()=>0,48,28);
  function face(x,y,offset=1){
    return [x,y,171*sqrt(max(0,1-(x/146)**2-(y/115)**2))+nose(y/115)+offset];
  }
  const wink=tube(t=>face(79+t*28,-1-10*sin(t*PI),2),t=>3.8*(.48+.52*sin(PI*t)**2));
  const eyeCap=surface(32,12,(u,v)=>{
    const a=TAU*u,r=v*1.52;
    return face(90+15*sin(r)*cos(a),-6+22*sin(r)*sin(a),.6+3.3*cos(r));
  },-1);
  const smile=tube(t=>face(64*t-21,41+9*sin(PI*t),3.2),3);
  const open=surface(24,6,(u,v)=>face(64*u-21,41+(9+v*21)*sin(u*PI),3.3));
  const tongue=surface(14,5,(u,v)=>face(22*u-1,66-6*sin(PI*u)+v*8*sin(u*PI),5));
  const fang=surface(8,6,(u,v)=>face((14+24*u)*(1-v)+13*v,(51-6*u)*(1-v)+63*v,5));
  const whiteFang=surface(8,4,(u,v)=>face((20+12*u)*(1-v)+18*v,(52-4*u)*(1-v)+58*v,6.2));
  const gills=[0,1,2].map(i=>tube(t=>{
    const a=1.05+i*.121-.095*t+.055*sin(PI*t), y=6+t*29+i*2;
    const r=sqrt(1-(y/115)**2);
    return [(146*r+1.4)*sin(a),y,(171*r+1.4)*cos(a)+nose(y/115)];
  },t=>.6+2.15*sin(PI*t),12));
  const dorsal=loft([
    [-182,1,1,0,-167],[-181,7,12,0,-163],[-174,13,23,0,-157],[-157,19,37,0,-145],
    [-130,22,44,0,-123],[-103,29,57,0,-103],[-78,38,70,0,-83],[-43,43,73,0,-72]
  ]);
  const band=surface(16,42,(u,v)=>{
    const a=PI*(v-.5), r=cos(TAU*u)*10;
    return [(144+r)*sin(a),-(116+r)*cos(a)-3,-46+18*sin(TAU*u)];
  },-1);
  const trim=tube(t=>[150*sin((t-.5)*PI),-122*cos((t-.5)*PI)-3,-33],2,40);
  const cushion=disk(60,33,15), phones=disk(55,22,7), ring=disk(48,11,4), cap=disk(41,10,4);
  const insert=disk(34,3,1);
  function headphones(parent){
    draw(band,parent,navy,GLOSS);
    draw(trim,parent,0x5375a1);
    for(const sign of [-1,1]){
      const pad=place(parent,T(sign*141,-3,-46),Y(-sign*.115),Z(-sign*1.51));
      draw(cushion,pad,ink);
      draw(phones,mul(pad,T(0,19,0)),0x263c64,GLOSS);
      draw(ring,mul(pad,T(0,32,0)),0x29c4ff,GLOSS);
      draw(cap,mul(pad,T(0,38,0)),0x104881,GLOSS);
      draw(insert,mul(pad,T(0,43,0)),navy);
      for(const i of [-1,0,1]) bead(pad,0,45,i*9,i===0?14:8,1.8,2.8,0x66dfff,LIGHT);
    }
  }
  function faceParts(parent,p){
    draw(dorsal,parent,blue);
    draw(head,parent,blue,HEAD);
    for(const sign of [-1,1]){
      const side=mul(parent,S(sign,1,1));
      const turn=.63*p.look+.32*p.x;
      const socket=sign===1 ? side : mul(side,T(0,0,min(0,48*turn-12)));
      if (p.wink) draw(wink,socket,ink,INK);
      else draw(eyeCap,socket,ink,EYE);
      bead(side,...face(17,13,1),3.3,2.5,2,ink,INK);
      gills.forEach(g=>draw(g,side,0x103c74,INK));
    }
    draw(smile,parent,ink,INK);
    if(p.happy){
      draw(open,parent,ink,INK);
      draw(tongue,parent,0xff8092);
    }
    draw(fang,parent,ink,INK);
    draw(whiteFang,parent,white,LIGHT);
    headphones(parent);
  }

  // Tapered paired tail lobes pivot behind the torso. The forefins rest
  // on the keyboard while the spring can move the neck independently.
  const fluke=loft([
    [-102,.6,.6,119,0],[-100,10,6,116,0],[-95,18,10,110,0],[-81,34,16,92,0],
    [-57,46,21,69,0],[-29,50,23,48,0],[-11,44,24,36,0],[-4,40,24,32,0],
    [0,40,24,31,0],[6,42,24,31,0],[24,49,23,38,0],[46,45,20,56,0],
    [68,34,15,74,0],[80,20,11,88,0],[85,10,6,94,0],[86,.1,.1,95,0]
  ]);
  const paw=loft([[-101,1,1,0,0],[-99,9,8,0,0],[-95,14,12,0,0],[-87,19,15,1,0],[-62,25,20,5,0],[-29,30,27,8,0],
    [5,35,31,7,0],[31,37,32,5,0],[50,35,30,3,0],[65,28,25,0,0],[75,16,14,0,0],[79,1,1,-2,0]]);
  const keyboard=box(188,119,13,10), lid=box(188,124,10,10);
  const bezel=box(186,122,6,9);
  const fishTail=surface(3,5,(u,v)=>[19-u*16,(v-.5)*(23-u*18),0],1);
  function computer(){
    const laptop=place(T(1553,535,127),Y(-.73),X(-.03));
    draw(keyboard,place(laptop,X(-PI/2)),0x687c99,GLOSS);
    const screen=place(laptop,T(0,-5,54),X(-.45),T(0,-60,0));
    draw(lid,screen,0x516078,GLOSS);
    draw(bezel,place(screen,T(0,0,3)),0x899fb6,METAL);
    const sticker=mul(screen,T(0,0,7));
    bead(sticker,-3,0,0,18,10,.85,white);
    draw(fishTail,sticker,white,LIGHT);
    bead(sticker,-13,-1,1,1.75,1.75,.5,0x778fb0);
  }
  const cup=loft([[-37,33],[-31,32],[36,25],[39,24],[40,.001]]);
  const sleeve=loft([[-23,33],[-21,33],[18,29],[19,28]]);
  const coffeeLid=loft([[-51,.1],[-51,28],[-50,31],[-43,32],[-41,35],[-39,36],[-33,36],[-32,34]]);
  function coffee(){
    const takeaway=place(T(1774,579,167),X(-.16));
    draw(cup,takeaway,white);
    draw(sleeve,takeaway,0xc78951);
    draw(coffeeLid,takeaway,navy,GLOSS);
  }
  function body(p){
    const tail=place(T(1850,490,-91),Z(p.tail),Y(-.22+p.tail*1.7));
    draw(fluke,tail,blue);
    bead(tail,-28,6,0,77,38,29,blue);
    draw(shell,place(T(1714,502+p.squeeze*6,-23),Y(-.96+p.x*.09),S(1+.045*p.squeeze,1-.045*p.squeeze,1)),blue,BELLY);
    for (const [x,y,z] of [[1528,576,67],[1633,579,138]]){
      const leg=place(T(x,y,z),Y(-.72),X(.11));
      bead(leg,0,0,0,56,54,74,blue,FOOT);
      bead(leg,0,0,42,47,45,32,white,FOOT);
    }
    draw(paw,place(T(1578,491,-18),Z(-2.34)),blue,ARM);
    draw(paw,place(T(1703,486+p.squeeze*6,114),Z(-1.92+p.squeeze*.095),X(-.12)),blue,ARM);
    computer();
    coffee();
  }

  function buffer(target,values){
    gl.bindBuffer(target,gl.createBuffer());
    gl.bufferData(target,values,gl.STATIC_DRAW);
  }
  buffer(gl.ARRAY_BUFFER,new Float32Array(data));
  buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices));
  for(const [name,offset] of [['aPosition',0],['aNormal',12]]){
    const a=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,offset);
  }
  data.length=indices.length=0;
  return function render(p) {
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(night,p.night?1:0);
    gl.uniform1f(blush,p.blush);
    gl.uniform1f(chin,474-p.look*9+p.y*7+p.squeeze*26);
    body(p);
    const k=p.squeeze;
    const headPose=place(
      T(1685+p.x*13+p.look,363-p.look*9+p.y*7+k*31,5+p.look*16),
      Z(p.x*.071+k*(.035+p.point*.048)), Y(-.97+.63*p.look+.32*p.x),
      X(-.025+.08*p.look-.185*p.y), S(1+k*.073,1-k*.108,1+k*.035)
    );
    faceParts(headPose,p);
  };
}

// The original panorama stays underneath. The stage uses the coordinates of
// the 2172 × 724 illustration, even on the cropped phone composition.
function mountShark(button, input, scriptURL) {
  const canvas = button.nextElementSibling;
  const ctx = canvas.getContext('2d');
  if (!ctx || typeof Path2D !== 'function') return () => {};
  const coast = button.closest('.coast');
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = reduce.matches;
  const still = () => reduced || unavailable;
  const actor = document.createElement('canvas');
  actor.setAttribute('aria-hidden','true');
  actor.className = 'shark-model';
  canvas.after(actor);
  let render, unavailable = false;
  const folder = new URL('../images/', scriptURL);
  let frame = 0, last = 0, clock = 0, hideHeart = 0;
  let scenery, night, ready = false, hasHearts = false;
  let x = 0, y = 0, attention = 0, count = 0;
  let pressed = false, release = -1, love = -10, blink = -10;
  let combo = 0, point = 0;

  // Rotational springs for the tail and neck. Semi-implicit steps stay short
  // enough for fast taps even if the browser misses a couple of frames.
  function spring() {
    return {
      value: 0, speed: 0,
      step(dt, target, k, damping) {
        this.speed += ((target - this.value) * k - this.speed * damping) * dt;
        this.value += this.speed * dt;
        if (Math.abs(this.value - target) < .0008 && Math.abs(this.speed) < .012) {
          this.value = target;
          this.speed = 0;
        }
      }
    };
  }
  const neck = spring();
  const tail = spring();

  function fill(path, color) {
    ctx.fillStyle = color;
    ctx.fill(new Path2D(path));
  }
  function heart(px, py, size) {
    ctx.save();
    ctx.translate(Math.round(px), Math.round(py));
    ctx.scale(size, size);
    fill('M-4 -4H-1V-3H1V-4H4V-3H5V0H4V1H3V2H2V3H1V4H-1V3H-2V2H-3V1H-4V0H-5V-3H-4Z', night ? '#ffe9f5' : '#601a4e');
    fill('M-4 -3H-2V-2H-1V-1H1V-2H2V-3H4V0H3V1H2V2H1V3H-1V2H-2V1H-3V0H-4Z', '#ff527e');
    ctx.fillStyle = '#fff5fc';
    ctx.fillRect(-3, -2, 1, 1);
    ctx.restore();
  }

  function affection() {
    const age = clock - love;
    if (age < 0 || age > 1.05) return;
    for (let i = 0; i < combo; i++) {
      const t = (age - .084 * i) / .87;
      if (t < 0 || t > 1) continue;
      const side = i === 1 ? 1 : i === 2 ? -1 : 0;
      const dx = 13 * Math.sin(5 * t + i) + side * 52 * Math.sqrt(t);
      const rise = 118 * (2 - t) * t;
      ctx.globalAlpha = Math.min(1, (1 - t) * 4);
      heart(1553 + point * 40 + dx, 207 - rise + Math.abs(side) * 25,
        (i ? 3.1 : 4.8) * Math.min(1, t * 10) * (1 + .15 * Math.sin(12 * t)));
    }
    ctx.globalAlpha = 1;
  }

  function draw(opacity = 1) {
    const entering = canvas.hidden;
    if (canvas.style.opacity !== String(opacity)) {
      canvas.style.opacity = actor.style.opacity = opacity;
    }
    if (entering) {
      canvas.hidden = false;
      const density = Math.min(1.5, canvas.getBoundingClientRect().width * devicePixelRatio / 760);
      const w = Math.round(760 * density), h = Math.round(622 * density);
      if (w !== canvas.width || h !== canvas.height) {
        canvas.width = w;
        canvas.height = h;
      }
      if (!still() && (actor.width !== w || actor.height !== h)) {
        actor.width = w;
        actor.height = h;
      }
    }
    const age = clock - love;
    // During ordinary pointer tracking only the 3D canvas changes.
    if (entering || hasHearts || age < 1.05 || still()) {
      ctx.setTransform(canvas.width / 760, 0, 0, canvas.height / 622, 0, 0);
      ctx.clearRect(0, 0, 760, 622);
      ctx.translate(-1320, -44);
      actor.hidden = still();
      if (still()) return heart(1578, 180, 4.8);
      ctx.drawImage(scenery, 1320, 44, 760, 622);
      hasHearts = age < 1.05;
      if (hasHearts) affection();
    }
    render({
      x, y, night, point, look:attention, squeeze:neck.value, tail:tail.value,
      blush:Math.max(0,Math.min(1,Math.max((1-age)*3,neck.value))),
      wink:pressed || age < .44 || clock - blink < .105, happy:age < .62
    });
  }

  function tick(now) {
    frame = 0;
    let dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60;
    last = now;
    clock += dt;
    if (input.down && !pressed) {
      pressed = true;
      point = input.x;
      release = clock + .095;
    }
    if (input.taps !== count) {
      combo = Math.min(3, (clock - love < .92 ? combo : 0) + input.taps - count);
      count = input.taps;
      point = input.x;
      if (!pressed) release = clock + .095;
      pressed = true;
      love = clock;
    }
    if (pressed && !input.down && clock >= release) {
      pressed = false;
      neck.speed = -11 - combo * 1.6;
      tail.speed = -3.8;
    }
    const hover = input.near || input.down || clock - love < .70;
    const ease = 1 - Math.exp(-12 * dt);
    const smooth = (from, to) => Math.abs(from - to) < .003 ? to : from + (to - from) * ease;
    if (hover && !attention) {
      blink = clock;
      tail.speed = -3;
    }
    attention = smooth(attention, hover ? 1 : 0);
    x = smooth(x, hover ? input.x : 0);
    y = smooth(y, hover ? input.y : 0);
    while (dt > 0) {
      const h = Math.min(dt, 1 / 120);
      neck.step(h, pressed ? 1 : 0, pressed ? 820 : 500, pressed ? 32 : 13);
      tail.step(h, .21 * neck.value - .07 * attention + .09 * y, 225, 10);
      dt -= h;
    }
    // Cross-fade the last few nearly motionless frames into the resting art.
    // After a tap, let the floating hearts finish before hiding the canvas.
    const opacity = Math.min(1, Math.max(20 * attention, (1.05 - (clock - love)) * 7));
    if (opacity > 0) draw(opacity);
    else canvas.hidden = true;
    const moving = neck.speed || tail.speed || attention !== Number(hover)
      || x !== (hover ? input.x : 0) || y !== (hover ? input.y : 0) || clock - blink < .13;
    if (moving || (pressed && !input.down) || clock - love < 1.05) wake();
    else last = 0;
  }

  function wake() {
    if (document.hidden) return;
    // Input can arrive after matches changes but before the change event.
    // Apply each transition once so that event cannot erase the first tap.
    if (reduced !== reduce.matches) {
      reduced = reduce.matches;
      reset();
      connect();
    }
    if (still()) {
      if (input.taps === count) return;
      count = input.taps;
      draw();
      clearTimeout(hideHeart);
      hideHeart = setTimeout(() => { canvas.hidden = true; }, 720);
    } else if (ready && !frame) frame = requestAnimationFrame(tick);
  }

  // The WebGL layer sits above a small transparent plate that hides the
  // motionless pose. Keeping the layers separate avoids GPU readbacks.
  function fallback() {
    reset();
    unavailable = true;
    ready = false;
    wake();
  }
  function connect() {
    night = root.dataset.mode === 'dark';
    if (still()) return;
    const url = new URL(night ? 'coast-night-plate.webp' : 'coast-plate.webp', folder).href;
    if (scenery?.src === url && render) return;
    cancelAnimationFrame(frame);
    frame = last = 0;
    canvas.hidden = true;
    ready = false;
    const image = scenery = new Image();
    image.onload = () => {
      if (image !== scenery) return;
      ready = true;
      wake();
    };
    image.onerror = () => { if (image === scenery) fallback(); };
    if (!render) {
      render = sharkModel(actor);
      if (!render) return fallback();
    }
    image.src = url;
  }
  actor.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    render = null;
    fallback();
  });
  actor.addEventListener('webglcontextrestored', () => {
    unavailable = false;
    connect();
  });
  new MutationObserver(connect).observe(root, {attributeFilter: ['data-mode']});
  new ResizeObserver(() => {
    if (!still()) { canvas.hidden = true; wake(); }
  }).observe(coast);
  function reset() {
    cancelAnimationFrame(frame);
    clearTimeout(hideHeart);
    frame = last = attention = x = y = 0;
    neck.value = neck.speed = tail.value = tail.speed = 0;
    pressed = false;
    hasHearts = false;
    love = blink = -10;
    canvas.hidden = true;
  }
  reduce.addEventListener('change', wake);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) reset();
    else wake();
  });
  connect();
  return wake;
}
