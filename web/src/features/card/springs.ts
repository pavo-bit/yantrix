export type SpringConfig = {
  stiffness: number;
  damping: number;
  mass: number;
};

export type SpringState = {
  x: number;
  v: number;
};

export const SPRING_TRAVEL: SpringConfig = { stiffness: 120, damping: 20, mass: 1 };
export const SPRING_SPLIT: SpringConfig = { stiffness: 170, damping: 22, mass: 1 };
export const SPRING_TILT: SpringConfig = { stiffness: 220, damping: 24, mass: 1 };

const FIXED_DT = 1 / 120;

/** Fixed 1/120s integrator so motion matches on 60 Hz and 120 Hz displays. */
export function stepSpring(
  state: SpringState,
  target: number,
  config: SpringConfig,
  frameDt: number
): boolean {
  let remaining = Math.min(frameDt, 0.05);
  const { stiffness: k, damping: c, mass: m } = config;

  while (remaining > 0) {
    const dt = Math.min(remaining, FIXED_DT);
    const accel = (-k * (state.x - target) - c * state.v) / m;
    state.v += accel * dt;
    state.x += state.v * dt;
    remaining -= dt;
  }

  if (Math.abs(state.v) < 0.001 && Math.abs(state.x - target) < 0.001) {
    state.x = target;
    state.v = 0;
    return true;
  }
  return false;
}
