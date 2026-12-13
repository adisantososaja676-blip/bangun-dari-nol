// Pasca-proses "sinematik" (opt-in per episode):
//   import { enablePost } from '/engine/post.js';  enablePost(kit, { ... });
// - cahaya lingkungan (RoomEnvironment) → material lebih hidup
// - ambient occlusion (GTAO): bayangan lembut di sudut & sela
// - bloom: lampu, kilat, pijar berpendar
// - grading: kontras, saturasi, hangat/dingin, vignette, butiran halus
// - tone mapping ACES
// Semua deterministik (butiran memakai seed dari waktu t, bukan acak).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const Grade = {
  uniforms: {
    tDiffuse: { value: null }, uTime: { value: 0 }, uVig: { value: 0.32 }, uSat: { value: 1.12 }, uCon: { value: 1.08 },
    uWarm: { value: 0.04 }, uGrain: { value: 0.025 }, uLift: { value: new THREE.Color('#1a1020') },
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uTime, uVig, uSat, uCon, uWarm, uGrain; uniform vec3 uLift; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uTime*17.0) * 43758.5453); }
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      vec3 col = c.rgb;
      float l = dot(col, vec3(0.2126,0.7152,0.0722));
      col = mix(vec3(l), col, uSat);                       // saturasi
      col = (col - 0.18) * uCon + 0.18;                     // kontras (linear, sebelum tone map)
      col *= vec3(1.0 + uWarm, 1.0, 1.0 - uWarm);           // suhu warna
      col += uLift * 0.04 * (1.0 - smoothstep(0.0, 0.4, l)); // bayangan sedikit ungu-hangat
      vec2 d = vUv - vec2(0.5, 0.47); d.x *= 0.62;
      col *= 1.0 - uVig * smoothstep(0.18, 0.62, length(d)); // vignette
      col += (h(vUv * 931.0) - 0.5) * uGrain * (0.4 + l);   // butiran halus
      gl_FragColor = vec4(max(col, 0.0), c.a);
    }`,
};

export function enablePost(kit, { ao = true, bloom = { strength: 0.55, radius: 0.55, threshold: 0.82 }, envIntensity = 0.35, exposure = 1.05, grade = {} } = {}) {
  const { renderer, scene, camera } = kit;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = envIntensity;

  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.setPixelRatio(1); composer.setSize(size.x, size.y);
  composer.addPass(new RenderPass(scene, camera));
  let aoPass = null;
  if (ao) {
    aoPass = new GTAOPass(scene, camera, size.x, size.y);
    aoPass.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.4, thickness: 1.2, scale: 1.0, samples: 12 });
    aoPass.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
    aoPass.blendIntensity = 0.85;
    composer.addPass(aoPass);
  }
  let bloomPass = null;
  if (bloom) { bloomPass = new UnrealBloomPass(new THREE.Vector2(size.x, size.y), bloom.strength, bloom.radius, bloom.threshold); composer.addPass(bloomPass); }
  const gradePass = new ShaderPass(Grade);
  Object.entries(grade).forEach(([k, v]) => { if (gradePass.uniforms[k]) gradePass.uniforms[k].value = v; });
  composer.addPass(gradePass);
  composer.addPass(new OutputPass());

  const api = {
    composer, aoPass, bloomPass, gradePass,
    setTime(t) { gradePass.uniforms.uTime.value = Math.round(t * 30) / 30; },
    set(o = {}) { for (const [k, v] of Object.entries(o)) { if (k === 'bloom' && bloomPass) bloomPass.strength = v; else if (gradePass.uniforms[k]) gradePass.uniforms[k].value = v; } },
  };
  kit.render = () => composer.render();
  kit.post = api;
  return api;
}
