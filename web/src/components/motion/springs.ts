// Shared spring physics so every element on the page moves with the same "weight".
export const springs = {
  soft: { type: "spring", stiffness: 90, damping: 20, mass: 1 },
  snappy: { type: "spring", stiffness: 320, damping: 30, mass: 0.8 },
  heavy: { type: "spring", stiffness: 60, damping: 18, mass: 1.2 },
} as const;
