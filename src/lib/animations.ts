/**
 * Premium Animation System
 * World-class motion design for enterprise SaaS
 */

// ============================================================
// CUSTOM EASING CURVES - Never use defaults
// ============================================================

export const easings = {
  // Smooth, confident entrances
  easeOutQuart: [0.25, 1, 0.5, 1],
  easeOutExpo: [0.16, 1, 0.3, 1],
  easeOutCirc: [0, 0.55, 0.45, 1],
  
  // Precise, snappy interactions
  easeInOutCubic: [0.65, 0, 0.35, 1],
  easeInOutQuart: [0.76, 0, 0.24, 1],
  
  // Premium spring physics
  spring: { type: "spring", stiffness: 300, damping: 30 },
  springGentle: { type: "spring", stiffness: 200, damping: 25 },
  springSnappy: { type: "spring", stiffness: 400, damping: 35 },
  
  // Magnetic and fluid
  magnetic: [0.34, 1.56, 0.64, 1],
  fluid: [0.45, 0, 0.15, 1],
} as const;

// ============================================================
// DURATIONS - Precise timing for every context
// ============================================================

export const durations = {
  instant: 0.15,
  fast: 0.25,
  normal: 0.35,
  smooth: 0.5,
  cinematic: 0.8,
  slow: 1.2,
} as const;

// ============================================================
// PAGE TRANSITIONS - Soft, authoritative
// ============================================================

export const pageTransition = {
  initial: { opacity: 0, y: 8 },
  animate: { 
    opacity: 1, 
    y: 0,
    transition: {
      duration: durations.smooth,
      ease: easings.easeOutQuart,
    }
  },
  exit: { 
    opacity: 0, 
    y: -8,
    transition: {
      duration: durations.fast,
      ease: easings.easeInOutCubic,
    }
  }
};

// ============================================================
// STAGGERED CHILDREN - Hierarchical reveals
// ============================================================

export const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    }
  }
};

export const staggerItem = {
  initial: { opacity: 0, y: 12 },
  animate: { 
    opacity: 1, 
    y: 0,
    transition: {
      duration: durations.normal,
      ease: easings.easeOutQuart,
    }
  }
};

// ============================================================
// SCROLL-LINKED REVEALS - Cinematic, guided
// ============================================================

export const scrollReveal = {
  offscreen: { 
    opacity: 0, 
    y: 40,
    scale: 0.98,
  },
  onscreen: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: durations.smooth,
      ease: easings.easeOutExpo,
    }
  }
};

export const scrollRevealLeft = {
  offscreen: { opacity: 0, x: -30 },
  onscreen: {
    opacity: 1,
    x: 0,
    transition: {
      duration: durations.smooth,
      ease: easings.easeOutQuart,
    }
  }
};

export const scrollRevealRight = {
  offscreen: { opacity: 0, x: 30 },
  onscreen: {
    opacity: 1,
    x: 0,
    transition: {
      duration: durations.smooth,
      ease: easings.easeOutQuart,
    }
  }
};

// ============================================================
// CARD & PANEL ANIMATIONS - Depth and weight
// ============================================================

export const cardHover = {
  rest: { 
    scale: 1, 
    y: 0,
    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
  },
  hover: { 
    scale: 1.02,
    y: -4,
    boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.15)",
    transition: {
      duration: durations.normal,
      ease: easings.easeOutQuart,
    }
  },
  tap: {
    scale: 0.98,
    transition: {
      duration: durations.instant,
      ease: easings.easeInOutCubic,
    }
  }
};

export const cardEntrance = {
  initial: { 
    opacity: 0, 
    y: 20,
    scale: 0.95,
  },
  animate: { 
    opacity: 1, 
    y: 0,
    scale: 1,
    transition: {
      duration: durations.smooth,
      ease: easings.easeOutExpo,
    }
  }
};

// ============================================================
// BUTTON INTERACTIONS - Magnetic, premium
// ============================================================

export const buttonHover = {
  rest: { 
    scale: 1,
    boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1)",
  },
  hover: { 
    scale: 1.02,
    boxShadow: "0 4px 12px 0 rgba(0, 0, 0, 0.15)",
    transition: {
      duration: durations.fast,
      ease: easings.easeOutQuart,
    }
  },
  tap: {
    scale: 0.96,
    transition: {
      duration: durations.instant,
      ease: easings.easeInOutCubic,
    }
  }
};

export const buttonMagnetic = {
  whileHover: { scale: 1.05 },
  whileTap: { scale: 0.95 },
  transition: easings.springSnappy,
};

// ============================================================
// MODAL & OVERLAY ANIMATIONS - Anchored, intentional
// ============================================================

export const modalBackdrop = {
  initial: { opacity: 0 },
  animate: { 
    opacity: 1,
    transition: {
      duration: durations.normal,
    }
  },
  exit: { 
    opacity: 0,
    transition: {
      duration: durations.fast,
    }
  }
};

export const modalContent = {
  initial: { 
    opacity: 0, 
    scale: 0.95,
    y: 20,
  },
  animate: { 
    opacity: 1, 
    scale: 1,
    y: 0,
    transition: {
      duration: durations.smooth,
      ease: easings.easeOutExpo,
    }
  },
  exit: { 
    opacity: 0, 
    scale: 0.95,
    y: 10,
    transition: {
      duration: durations.fast,
      ease: easings.easeInOutCubic,
    }
  }
};

// ============================================================
// DATA VISUALIZATION - Confident, smooth
// ============================================================

export const numberCounter = {
  transition: {
    duration: durations.cinematic,
    ease: easings.easeOutExpo,
  }
};

export const chartEntrance = {
  initial: { pathLength: 0, opacity: 0 },
  animate: { 
    pathLength: 1, 
    opacity: 1,
    transition: {
      pathLength: {
        duration: durations.cinematic,
        ease: easings.easeOutQuart,
      },
      opacity: {
        duration: durations.normal,
      }
    }
  }
};

export const barChartStagger = {
  animate: {
    transition: {
      staggerChildren: 0.05,
    }
  }
};

export const barItem = {
  initial: { scaleY: 0, opacity: 0 },
  animate: { 
    scaleY: 1, 
    opacity: 1,
    transition: {
      duration: durations.smooth,
      ease: easings.easeOutExpo,
    }
  }
};

// ============================================================
// LOADING STATES - Calm, premium
// ============================================================

export const skeleton = {
  initial: { opacity: 0.5 },
  animate: {
    opacity: [0.5, 0.8, 0.5],
    transition: {
      duration: 1.5,
      repeat: Infinity,
      ease: "easeInOut",
    }
  }
};

export const spinner = {
  animate: {
    rotate: 360,
    transition: {
      duration: 1,
      repeat: Infinity,
      ease: "linear",
    }
  }
};

export const pulseGlow = {
  animate: {
    boxShadow: [
      "0 0 0 0 rgba(59, 130, 246, 0.4)",
      "0 0 0 10px rgba(59, 130, 246, 0)",
    ],
    transition: {
      duration: 1.5,
      repeat: Infinity,
      ease: "easeOut",
    }
  }
};

// ============================================================
// SUCCESS & ERROR STATES - Deliberate, clear
// ============================================================

export const successPop = {
  initial: { scale: 0, opacity: 0 },
  animate: { 
    scale: 1, 
    opacity: 1,
    transition: easings.springSnappy,
  }
};

export const errorShake = {
  animate: {
    x: [-4, 4, -4, 4, 0],
    transition: {
      duration: durations.fast,
    }
  }
};

// ============================================================
// NAVIGATION - Smooth, oriented
// ============================================================

export const navItemActive = {
  initial: { x: -4, opacity: 0 },
  animate: { 
    x: 0, 
    opacity: 1,
    transition: {
      duration: durations.normal,
      ease: easings.fluid,
    }
  }
};

export const drawerSlide = {
  initial: { x: "100%", opacity: 0 },
  animate: { 
    x: 0, 
    opacity: 1,
    transition: {
      duration: durations.smooth,
      ease: easings.easeOutQuart,
    }
  },
  exit: { 
    x: "100%", 
    opacity: 0,
    transition: {
      duration: durations.normal,
      ease: easings.easeInOutCubic,
    }
  }
};

// ============================================================
// MICRO-INTERACTIONS - Intelligent, responsive
// ============================================================

export const checkboxCheck = {
  pathLength: { type: "spring", stiffness: 500, damping: 30 },
};

export const switchToggle = {
  x: { type: "spring", stiffness: 700, damping: 40 },
};

export const sliderThumb = {
  scale: { type: "spring", stiffness: 400, damping: 25 },
};

// ============================================================
// PREMIUM EFFECTS - Tasteful, purposeful
// ============================================================

export const glassEffect = {
  backdropFilter: "blur(12px) saturate(180%)",
  background: "rgba(255, 255, 255, 0.05)",
  border: "1px solid rgba(255, 255, 255, 0.1)",
};

export const noiseTexture = {
  backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='4.5' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
  opacity: 0.03,
};

export const premiumGradient = {
  background: "linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(147, 51, 234, 0.1) 100%)",
};

// ============================================================
// UTILITY FUNCTIONS
// ============================================================

export const createStagger = (items: number, delay: number = 0.05) => ({
  animate: {
    transition: {
      staggerChildren: delay,
      delayChildren: 0.1,
    }
  }
});

export const createScrollReveal = (threshold: number = 0.2) => ({
  viewport: { once: true, amount: threshold },
  ...scrollReveal
});

export const createCountUp = (from: number, to: number) => ({
  initial: { value: from },
  animate: { 
    value: to,
    transition: numberCounter.transition,
  }
});
