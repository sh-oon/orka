/**
 * Shared spring transition configs.
 */
const springDefault = { type: 'spring' as const, stiffness: 300, damping: 30 };
const springSnappy = { type: 'spring' as const, stiffness: 400, damping: 30 };
const springBouncy = { type: 'spring' as const, stiffness: 400, damping: 25 };

/**
 * Motion presets — spread directly onto `motion.*` components.
 *
 * @example
 * ```tsx
 * import { motionPreset } from '@orka/ui';
 * <motion.div {...motionPreset.fadeUp}>
 * ```
 */
export const motionPreset = {
  /** Fade in + slide up (y: 12 → 0) */
  fadeUp: {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: springDefault,
  },

  /** Fade in + slide down (y: -12 → 0) */
  fadeDown: {
    initial: { opacity: 0, y: -12 },
    animate: { opacity: 1, y: 0 },
    transition: springDefault,
  },

  /** Fade in only */
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: springDefault,
  },

  /** Slide in from right (x: 20 → 0) */
  slideInRight: {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    transition: springSnappy,
  },

  /** Slide in from left (x: -20 → 0) */
  slideInLeft: {
    initial: { opacity: 0, x: -20 },
    animate: { opacity: 1, x: 0 },
    transition: springSnappy,
  },

  /** Scale in from 95% */
  scaleIn: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    transition: springDefault,
  },

  /** Tap feedback — shrink to 97% */
  tap: {
    whileTap: { scale: 0.97 },
    transition: springBouncy,
  },

  /** Hover lift — move up 2px */
  hoverLift: {
    whileHover: { y: -2 },
  },
} as const;

/**
 * Stagger container variants — use with `variants` prop.
 *
 * @example
 * ```tsx
 * <motion.div variants={staggerContainer} initial="hidden" animate="show">
 *   <motion.div variants={staggerItem}>child</motion.div>
 * </motion.div>
 * ```
 */
export const staggerContainer = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.06 },
  },
} as const;

/** Stagger child item — fade up variant for use inside staggerContainer */
export const staggerItem = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: springDefault,
  },
} as const;

/**
 * Helper to create a stagger-delayed fadeUp preset for list items.
 *
 * @example
 * ```tsx
 * <motion.div {...staggeredFadeUp(index)}>
 * ```
 */
export const staggeredFadeUp = (index: number, staggerDelay = 0.06) => ({
  initial: { opacity: 0, y: 12 } as const,
  animate: { opacity: 1, y: 0 } as const,
  transition: { type: 'spring' as const, stiffness: 300, damping: 30, delay: index * staggerDelay },
});

/**
 * AnimatePresence-compatible variants — include `exit` for mount/unmount transitions.
 *
 * @example
 * ```tsx
 * <AnimatePresence>
 *   {show && <motion.div key="item" {...presencePreset.fadeUp} />}
 * </AnimatePresence>
 * ```
 */
export const presencePreset = {
  /** Fade + slide up with exit */
  fadeUp: {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -8 },
    transition: springDefault,
  },

  /** Fade only with exit */
  fade: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: springDefault,
  },

  /** Scale pop-in with exit */
  pop: {
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.9 },
    transition: springSnappy,
  },
} as const;

/**
 * Stagger child item with exit — for use inside AnimatePresence + staggerContainer.
 */
export const staggerItemWithExit = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: springDefault,
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.15 },
  },
} as const;
