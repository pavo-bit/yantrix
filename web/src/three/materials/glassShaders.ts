export const glassVertexShader = `
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;
varying vec3 vViewPosition;
varying float vNoise;

uniform float uTime;

// Simple 3D noise function moved to vertex shader for performance
float mod289(float x){return x - floor(x * (1.0 / 289.0)) * 289.0;}
vec4 mod289(vec4 x){return x - floor(x * (1.0 / 289.0)) * 289.0;}
vec4 perm(vec4 x){return mod289(((x * 34.0) + 1.0) * x);}
float noise(vec3 p){
    vec3 a = floor(p);
    vec3 d = p - a;
    d = d * d * (3.0 - 2.0 * d);
    vec4 b = a.xxyy + vec4(0.0, 1.0, 0.0, 1.0);
    vec4 k1 = perm(b.xyxy);
    vec4 k2 = perm(k1.xyxy + b.zzww);
    vec4 c = k2 + a.zzzz;
    vec4 k3 = perm(c);
    vec4 k4 = perm(c + 1.0);
    vec4 o1 = fract(k3 * (1.0 / 41.0));
    vec4 o2 = fract(k4 * (1.0 / 41.0));
    vec4 o3 = o2 * d.z + o1 * (1.0 - d.z);
    vec2 o4 = o3.yw * d.x + o3.xz * (1.0 - d.x);
    return o4.y * d.y + o4.x * (1.0 - d.y);
}

void main() {
  vUv = uv;
  vNormal = normalize(normalMatrix * normal);
  
  // Subtle geometric breathing
  vNoise = noise(position * 1.5 + uTime * 0.2);
  vec3 newPosition = position + normal * (vNoise * 0.05);
  
  vec4 mvPosition = modelViewMatrix * vec4(newPosition, 1.0);
  vPosition = mvPosition.xyz;
  vViewPosition = -mvPosition.xyz;
  
  gl_Position = projectionMatrix * mvPosition;
}
`;

export const glassFragmentShader = `
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;
varying vec3 vViewPosition;
varying float vNoise;

uniform float uTime;
uniform vec3 uColor1; // Violet
uniform vec3 uColor2; // Cyan
uniform sampler2D uEnvMap; // Use the environment map for refractions

// Matcap UV conversion for fake environment mapping
vec2 matcap(vec3 eye, vec3 normal) {
  vec3 reflected = reflect(eye, normal);
  float m = 2.8284271247461903 * sqrt(reflected.z + 1.0);
  return reflected.xy / m + 0.5;
}

void main() {
  // Normalize vectors
  vec3 normal = normalize(vNormal);
  vec3 viewDir = normalize(vViewPosition);

  // High IOR (Index of Refraction) for crystal/glass
  float ior = 1.45;
  
  // Fresnel effect for edge highlights
  float fresnel = 1.0 - max(dot(viewDir, normal), 0.0);
  fresnel = pow(fresnel, 3.0);
  
  // Chromatic Aberration / Dispersion (Refracting RGB separately)
  vec3 refractVecR = refract(-viewDir, normal, 1.0 / ior);
  vec3 refractVecG = refract(-viewDir, normal, 1.0 / (ior * 1.02));
  vec3 refractVecB = refract(-viewDir, normal, 1.0 / (ior * 1.04));

  // Convert refraction vectors to envMap UV coordinates using MatCap-like spherical mapping
  // We approximate the environment by mapping the refraction vector to a 2D spherical coordinate
  vec2 uvR = matcap(-viewDir, normal) + (refractVecR.xy * 0.05);
  vec2 uvG = matcap(-viewDir, normal) + (refractVecG.xy * 0.05);
  vec2 uvB = matcap(-viewDir, normal) + (refractVecB.xy * 0.05);

  // Sample the environment map
  float r = texture2D(uEnvMap, uvR).r;
  float g = texture2D(uEnvMap, uvG).g;
  float b = texture2D(uEnvMap, uvB).b;
  
  // Base glass transmission color
  vec3 refractionColor = vec3(r, g, b);
  
  // Inject our brand colors into the internal reflections based on noise
  vec3 brandColor = mix(uColor1, uColor2, vNoise * 0.5 + 0.5);
  
  // Combine refraction with brand color and fresnel edge glow
  vec3 finalColor = mix(refractionColor, brandColor, 0.25) + (fresnel * brandColor * 0.8);
  
  // Add specular highlight
  vec3 reflectVec = reflect(-viewDir, normal);
  float spec = pow(max(dot(reflectVec, viewDir), 0.0), 32.0);
  finalColor += spec * vec3(1.0);

  // Semi-transparent deep glass
  gl_FragColor = vec4(finalColor, 0.95);
}
`;
