/**
 * Instanced tapered planes and layered sine wind adapted from Grass Card,
 * Daria Dzisko (MIT). See ../vendor/GRASS-REFERENCE-LICENSE.txt.
 * Adaptation: seeded CPU scatter, curved geometry, pointer bending, depth fog,
 * palette controls, context-loss recovery and local Three.js r160.
 */
import * as THREE from '../vendor/three.module.js';
import {scatterField} from './grass-field.js';

const vertex = /* glsl */`
attribute vec3 aOffset;
attribute vec4 aShape;
attribute vec2 aShade;
uniform float uTime;
uniform float uWind;
uniform vec2 uPointer;
uniform float uStrength;
varying float vHeight;
varying float vShade;
varying float vDepth;
varying float vAcross;
mat2 rot2(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
void main() {
  float h = uv.y;
  vec3 pos = position;
  pos.x *= aShape.y * pow(max(0.0, 1.0 - h), 0.85);
  pos.y = h * aShape.x * (1.0 - h * h * 0.065);
  pos.z = h * h * aShape.z;
  pos.xz = rot2(aShape.w + h * 0.22) * pos.xz;
  vec3 worldPos = aOffset + pos;
  float wind = sin(uTime * 1.2 + aOffset.x * 0.5 + aOffset.z * 0.7) * 0.16
             + sin(uTime * 2.3 + aOffset.x * 1.1 - aOffset.z * 0.3 + aShade.y) * 0.045;
  worldPos.x += wind * h * h * uWind;
  worldPos.z += wind * 0.42 * h * h * uWind;
  vec2 delta = aOffset.xz - uPointer;
  float distanceToPointer = length(delta);
  float push = (1.0 - smoothstep(0.05, 1.35, distanceToPointer)) * uStrength;
  vec2 direction = delta / max(0.08, distanceToPointer);
  worldPos.xz += direction * push * h * h * 0.98;
  worldPos.y -= push * h * h * 0.30;
  vec4 viewPosition = viewMatrix * vec4(worldPos, 1.0);
  gl_Position = projectionMatrix * viewPosition;
  vHeight = h; vShade = aShade.x; vDepth = -viewPosition.z; vAcross = uv.x;
}
`;

const fragment = /* glsl */`
precision highp float;
uniform vec3 uRoot;
uniform vec3 uTip;
uniform vec3 uMist;
uniform float uLight;
varying float vHeight;
varying float vShade;
varying float vDepth;
varying float vAcross;
void main() {
  vec3 color = mix(uRoot, uTip, pow(vHeight, 0.72));
  color *= (0.72 + vShade * 0.48) * uLight;
  float rib = 0.83 + 0.17 * sin(vAcross * 3.141593);
  color *= rib * (gl_FrontFacing ? 1.0 : 0.86);
  color += uTip * pow(vHeight, 5.0) * (0.10 + vShade * 0.12);
  float fog = smoothstep(8.0, 30.0, vDepth);
  color = mix(color, uMist, fog * 0.88);
  gl_FragColor = vec4(color, 1.0 - smoothstep(24.0, 33.0, vDepth));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export function webglMeadow(canvas) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true,
    powerPreference: 'high-performance', failIfMajorPerformanceCaveat: false});
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.debug.onShaderError = () => { throw new Error('Meadow shader compilation failed'); };
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 65);
  camera.position.set(0, 1.65, 5.8);
  camera.lookAt(0, 0.55, -5);
  const count = canvas.clientWidth < 650 ? 28000 : 48000;
  const data = scatterField({count, width: 32, depth: 30});
  const blade = new THREE.PlaneGeometry(1, 1, 1, 7);
  blade.translate(0, 0.5, 0);
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.index = blade.index;
  geometry.attributes.position = blade.attributes.position;
  geometry.attributes.uv = blade.attributes.uv;
  geometry.setAttribute('aOffset', new THREE.InstancedBufferAttribute(data.offsets, 3));
  geometry.setAttribute('aShape', new THREE.InstancedBufferAttribute(data.shapes, 4));
  geometry.setAttribute('aShade', new THREE.InstancedBufferAttribute(data.shades, 2));
  geometry.instanceCount = count;
  const uniforms = {uTime: {value: 0}, uWind: {value: 0.8}, uPointer: {value: new THREE.Vector2(100, 100)},
    uStrength: {value: 0}, uRoot: {value: new THREE.Color('#143722')},
    uTip: {value: new THREE.Color('#99b84e')}, uMist: {value: new THREE.Color('#3f5738')}, uLight: {value: 1.0}};
  const material = new THREE.ShaderMaterial({uniforms, vertexShader: vertex,
    fragmentShader: fragment, side: THREE.DoubleSide, transparent: true});
  const grass = new THREE.Mesh(geometry, material);
  grass.frustumCulled = false;
  scene.add(grass);

  const groundMaterial = new THREE.ShaderMaterial({transparent: true, depthWrite: false,
    uniforms: {uRoot: uniforms.uRoot, uMist: uniforms.uMist},
    vertexShader: `varying float vDepth; varying vec2 vWorld;
      void main(){vec4 world=modelMatrix*vec4(position,1.);vec4 view=viewMatrix*world;
      vDepth=-view.z;vWorld=world.xz;gl_Position=projectionMatrix*view;}`,
    fragmentShader: `uniform vec3 uRoot;uniform vec3 uMist;varying float vDepth;varying vec2 vWorld;
      void main(){float variation=.85+.15*sin(vWorld.x*.8+vWorld.y*.5);
      vec3 color=mix(uRoot*variation,uMist,smoothstep(5.,28.,vDepth)*.8);
      gl_FragColor=vec4(color,1.-smoothstep(15.,32.,vDepth));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`});
  const floorGeometry = new THREE.PlaneGeometry(100, 100);
  floorGeometry.rotateX(-Math.PI / 2);
  const floor = new THREE.Mesh(floorGeometry, groundMaterial);
  floor.position.y = -0.07; floor.renderOrder = -1; scene.add(floor);
  const raycaster = new THREE.Raycaster(), point = new THREE.Vector3();
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.35);
  let lastLight = -1;

  try { renderer.compile(scene, camera); }
  catch (error) { geometry.dispose(); material.dispose(); floorGeometry.dispose(); groundMaterial.dispose(); renderer.dispose(); throw error; }
  return {
    name: renderer.capabilities.isWebGL2 ? 'webgl2' : 'webgl1', count,
    resize(width, height, dpr) {
      renderer.setPixelRatio(dpr); renderer.setSize(width, height, false);
      camera.aspect = width / height; camera.updateProjectionMatrix();
    },
    render(state) {
      uniforms.uTime.value = state.time; uniforms.uWind.value = state.wind;
      raycaster.setFromCamera(state.pointer, camera);
      const hit = raycaster.ray.intersectPlane(plane, point);
      if (hit && point.z > -29 && point.z < 7 && Math.abs(point.x) < 20) {
        uniforms.uPointer.value.set(point.x, point.z);
        uniforms.uStrength.value = state.strength;
      } else uniforms.uStrength.value = 0;
      if (lastLight !== state.light) {
        const colors = state.light > 1.5 ? ['#214d29', '#c4d975', '#7b9256'] :
          state.light < 1 ? ['#152e2b', '#91a66d', '#4c5352'] : ['#143722', '#99b84e', '#3f5738'];
        uniforms.uRoot.value.set(colors[0]); uniforms.uTip.value.set(colors[1]); uniforms.uMist.value.set(colors[2]);
        uniforms.uLight.value = state.light > 1.5 ? 1.12 : state.light < 1 ? 0.8 : 1;
        lastLight = state.light;
      }
      renderer.render(scene, camera);
    },
    dispose() { geometry.dispose(); material.dispose(); floorGeometry.dispose(); groundMaterial.dispose(); renderer.dispose(); },
  };
}
