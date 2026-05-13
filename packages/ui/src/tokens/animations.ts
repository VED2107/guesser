export const animations = {
  cardFlip: { damping: 15, stiffness: 150, mass: 1 },
  buttonPress: { damping: 20, stiffness: 300, mass: 1 },
  modalEnter: { damping: 20, stiffness: 200, mass: 1 },
  modalExit: { duration: 200 },
  screenTransition: { damping: 25, stiffness: 200, mass: 1 },
  scoreUpdate: { damping: 12, stiffness: 180, mass: 1 },
  glowPulse: { duration: 2000 },
} as const;

export type Animations = typeof animations;
