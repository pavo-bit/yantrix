const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

// GGX + Smith + Schlick Fresnel PBR for silver frame (F0 0.91,0.92,0.94, rough 0.26)
// and midnight dielectric body (F0 0.04, rough 0.38, faint clear coat).
const FRAG = `
precision mediump float;
varying vec2 vUv;
uniform vec2 uRes;
uniform vec2 uTilt;

const float PI = 3.14159265;

float sdRoundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float dGGX(float ndh, float r) {
  float a = r * r;
  float a2 = a * a;
  float d = ndh * ndh * (a2 - 1.0) + 1.0;
  return a2 / max(PI * d * d, 0.0001);
}

float gSmith(float ndv, float ndl, float r) {
  float k = (r + 1.0);
  k = (k * k) / 8.0;
  float gv = ndv / (ndv * (1.0 - k) + k);
  float gl = ndl / (ndl * (1.0 - k) + k);
  return gv * gl;
}

vec3 evalLight(vec3 N, vec3 V, vec3 L, vec3 lCol, vec3 F0, float rough, float metal, vec3 albedo) {
  vec3 H = normalize(V + L);
  float ndl = max(dot(N, L), 0.0);
  float ndv = max(dot(N, V), 0.001);
  float ndh = max(dot(N, H), 0.0);
  float hdv = max(dot(H, V), 0.0);

  vec3 F = F0 + (1.0 - F0) * pow(1.0 - hdv, 5.0);
  float D = dGGX(ndh, rough);
  float G = gSmith(ndv, ndl, rough);
  vec3 spec = (D * G * F) / max(4.0 * ndv * ndl, 0.001);
  vec3 kD = (1.0 - F) * (1.0 - metal);
  return (kD * albedo / PI + spec) * lCol * ndl;
}

void main() {
  vec2 px = (vUv - 0.5) * uRes;
  vec2 halfSize = uRes * 0.5 - 1.0;
  float dist = sdRoundedBox(px, halfSize, 26.0);
  if (dist > 0.5) discard;

  float rim = smoothstep(-2.4, -0.4, dist);
  float bevel = smoothstep(-8.0, -1.5, dist) * (1.0 - smoothstep(-1.5, 0.5, dist));
  vec2 grad = normalize(px + vec2(0.0001));

  // Fine horizontal brushing on the silver rim
  float brush = sin(vUv.y * uRes.y * 0.7) * 0.02;
  vec3 N = normalize(vec3(uTilt.y * 0.45 + grad.x * bevel * 0.35, -uTilt.x * 0.45 + grad.y * bevel * 0.35, 1.0));
  vec3 V = vec3(0.0, 0.0, 1.0);

  float metal = rim;
  float rough = mix(0.38, 0.26 + brush, rim);
  vec3 F0 = mix(vec3(0.04), vec3(0.91, 0.92, 0.94), rim);
  vec3 albedo = mix(vec3(0.018, 0.025, 0.045), vec3(0.84, 0.87, 0.93), rim);

  // Cool key upper-left, blue-grey rim right, dim fill below
  vec3 col = vec3(0.0);
  col += evalLight(N, V, normalize(vec3(-0.6, 0.7, 0.8)), vec3(1.15, 1.18, 1.25), F0, rough, metal, albedo);
  col += evalLight(N, V, normalize(vec3(0.85, 0.1, 0.45)), vec3(0.55, 0.63, 0.78), F0, rough, metal, albedo);
  col += evalLight(N, V, normalize(vec3(0.0, -0.8, 0.5)), vec3(0.18, 0.22, 0.32), F0, rough, metal, albedo);

  // Faint clear coat glint sliding with tilt
  vec3 R = reflect(-V, N);
  float glint = pow(max(dot(R, normalize(vec3(-0.35 + uTilt.y, 0.45 - uTilt.x, 0.8))), 0.0), 28.0);
  col += vec3(0.84, 0.87, 0.93) * glint * mix(0.11, 0.34, rim);

  // Base ambient midnight tone
  col += albedo * 0.35;
  float alpha = 1.0 - smoothstep(-0.6, 0.5, dist);
  gl_FragColor = vec4(col, alpha);
}
`;

export type CardShaderRenderer = {
  draw: (tiltXDeg: number, tiltYDeg: number) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
};

export function createCardShader(
  canvas: HTMLCanvasElement,
  onContextLost: () => void
): CardShaderRenderer | null {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!gl) return null;

  const compile = (type: number, src: string) => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  };

  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;

  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  const aPos = gl.getAttribLocation(prog, "aPos");
  const uRes = gl.getUniformLocation(prog, "uRes");
  const uTilt = gl.getUniformLocation(prog, "uTilt");

  let w = 1;
  let h = 1;

  const handleLost = (e: Event) => {
    e.preventDefault();
    onContextLost();
  };
  canvas.addEventListener("webglcontextlost", handleLost);

  const resize = (width: number, height: number) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, width);
    h = Math.max(1, height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  const draw = (tiltXDeg: number, tiltYDeg: number) => {
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(uRes, w, h);
    gl.uniform2f(uTilt, tiltXDeg / 8, tiltYDeg / 8);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  const dispose = () => {
    canvas.removeEventListener("webglcontextlost", handleLost);
    gl.deleteBuffer(buf);
    gl.deleteProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
  };

  return { draw, resize, dispose };
}
