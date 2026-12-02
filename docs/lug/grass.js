/** GPU-instanced blades: deterministic placement, curved geometry, wind and pointer collision. */
const vertex=`#version 300 es
precision highp float;
uniform float time;uniform float wind;uniform float light;uniform float aspect;uniform vec2 mouse;
out vec3 color;out float edge;
float hash(float n){return fract(sin(n*127.1)*43758.5453);}
void main(){float id=float(gl_InstanceID);float depth=id/26000.;float near=pow(depth,1.8);float x=hash(id+1.)*2.7-1.35;float y=.09-near*1.35;float h=(.016+near*.23)*(.55+hash(id+18.)*.8);float t=floor(float(gl_VertexID)/2.)/4.;float side=mod(float(gl_VertexID),2.)*2.-1.;float w=(.0003+near*.0027)/aspect;vec2 root=vec2(x,y+h*.6);vec2 delta=(root-mouse)*vec2(aspect,1.);float collision=(1.-smoothstep(.0,.30,length(delta)))*.32;float sway=(sin(time*1.5+x*4.+depth*6.)+sin(time*.8+x*9.))*.024*wind;float bend=sway+sign(delta.x+.001)*collision;float lean=(hash(id+8.)-.5)*.05;vec2 p=vec2(x+(bend+lean)*t*t+side*w*(1.-t*.98),y+t*h-abs(bend)*t*t*.25);gl_Position=vec4(p,0.,1.);vec3 dark=vec3(.035,.12,.075);vec3 tip=mix(vec3(.21,.36,.13),vec3(.54,.65,.25),hash(id+3.));color=mix(dark,tip,t*.8+.15)*light*(.6+near*.45);edge=t;}`;
const fragment=`#version 300 es
precision highp float;in vec3 color;in float edge;out vec4 outColor;void main(){outColor=vec4(color,1.);}`;

export function makeGrass(canvas){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'});
 const state={wind:.8,light:1.25,mouse:[10,10],paused:reduced,time:0,frame:0};
 let render;
 if(gl){
  const compile=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s};
  const program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error('Не удалось создать графическую сцену');
  gl.useProgram(program);gl.bindVertexArray(gl.createVertexArray());
  const uniforms=Object.fromEntries(['time','wind','light','aspect','mouse'].map(n=>[n,gl.getUniformLocation(program,n)]));
  render=()=>{gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(uniforms.time,state.time);gl.uniform1f(uniforms.wind,state.wind);gl.uniform1f(uniforms.light,state.light);gl.uniform1f(uniforms.aspect,canvas.width/canvas.height);gl.uniform2fv(uniforms.mouse,state.mouse);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,10,26000)};
  canvas.dataset.renderer='webgl2';
 }else{
  const ctx=canvas.getContext('2d');const blades=Array.from({length:1600},(_,i)=>({x:((Math.sin(i*127.1)*43758.54)%1+1)%1,y:i/1600,h:18+(i/1600)*110}));
  render=()=>{const {width:w,height:h}=canvas;ctx.clearRect(0,0,w,h);for(const b of blades){const x=b.x*w,y=h*.49+b.y*h*.65;const mx=(state.mouse[0]+1)/2*w,my=(1-state.mouse[1])/2*h;const force=Math.max(0,1-Math.hypot(x-mx,y-b.h*.5-my)/160);const bend=Math.sin(state.time+b.x*12)*10*state.wind+Math.sign(x-mx)*force*90;ctx.strokeStyle=`hsl(${94+b.x*22} 32% ${10+b.y*22}%)`;ctx.lineWidth=1+b.y*2;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x,y-b.h*.5,x+bend,y-b.h);ctx.stroke()}};
  canvas.dataset.renderer='canvas2d';
 }
 function resize(){const r=canvas.getBoundingClientRect();const dpr=Math.min(devicePixelRatio||1,1.7);canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);render()}
 const observer=new ResizeObserver(resize);observer.observe(canvas);
 canvas.parentElement.addEventListener('pointermove',event=>{const r=canvas.getBoundingClientRect();state.mouse=[(event.clientX-r.left)/r.width*2-1,1-(event.clientY-r.top)/r.height*2];canvas.dataset.interactions=String(+(canvas.dataset.interactions||0)+1);if(state.paused)render()});
 canvas.parentElement.addEventListener('pointerleave',()=>{state.mouse=[10,10];if(state.paused)render()});
 let previous=performance.now();
 function animate(now){if(!state.paused){state.time+=Math.min((now-previous)/1000,.05);render()}previous=now;state.frame=requestAnimationFrame(animate)}
 state.frame=requestAnimationFrame(animate);resize();
 return {setWind(value){state.wind=value;render()},setLight(value){state.light=value;render()},toggle(){state.paused=!state.paused;return state.paused},get paused(){return state.paused}};
}
