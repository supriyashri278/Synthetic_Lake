/**
 * Premium Loading States
 * Calm, professional, enterprise-grade
 */

import { motion } from "framer-motion";
import { Loader2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { skeleton, spinner, pulseGlow, durations } from "@/lib/animations";

// ============================================================
// SKELETON LOADER - Smooth, premium pulse
// ============================================================

interface SkeletonProps {
  className?: string;
  count?: number;
}

export const PremiumSkeleton: React.FC<SkeletonProps> = ({ className, count = 1 }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          className={cn(
            "rounded-lg bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 dark:from-gray-800 dark:via-gray-700 dark:to-gray-800",
            className
          )}
          variants={skeleton}
          initial="initial"
          animate="animate"
          style={{ animationDelay: `${i * 0.1}s` }}
        />
      ))}
    </>
  );
};

// ============================================================
// SPINNER - Confident rotation
// ============================================================

interface SpinnerProps {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

export const PremiumSpinner: React.FC<SpinnerProps> = ({ size = "md", className }) => {
  const sizes = {
    sm: "w-4 h-4",
    md: "w-6 h-6",
    lg: "w-8 h-8",
    xl: "w-12 h-12",
  };

  return (
    <motion.div
      className={cn(sizes[size], className)}
      variants={spinner}
      animate="animate"
    >
      <Loader2 className="w-full h-full text-blue-600 dark:text-blue-400" />
    </motion.div>
  );
};

// ============================================================
// FULL PAGE LOADER - Sophisticated entrance
// ============================================================

interface FullPageLoaderProps {
  message?: string;
}

export const PremiumFullPageLoader: React.FC<FullPageLoaderProps> = ({ 
  message = "Loading..." 
}) => {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-white/95 dark:bg-gray-950/95 backdrop-blur-xl"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: durations.normal }}
    >
      <div className="text-center space-y-6">
        {/* Animated logo/icon */}
        <motion.div
          className="relative inline-block"
          variants={pulseGlow}
          animate="animate"
        >
          <motion.div
            animate={{
              rotate: 360,
              scale: [1, 1.1, 1],
            }}
            transition={{
              rotate: {
                duration: 2,
                repeat: Infinity,
                ease: "linear",
              },
              scale: {
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut",
              }
            }}
          >
            <Sparkles className="w-16 h-16 text-blue-600 dark:text-blue-400" />
          </motion.div>
        </motion.div>

        {/* Loading message */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: durations.smooth }}
        >
          <p className="text-lg font-medium text-gray-700 dark:text-gray-300">
            {message}
          </p>
          
          {/* Loading bar */}
          <motion.div 
            className="mt-4 w-48 h-1 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden mx-auto"
          >
            <motion.div
              className="h-full bg-gradient-to-r from-blue-600 to-purple-600"
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
};

// ============================================================
// CARD SKELETON - For dashboard cards
// ============================================================

export const PremiumCardSkeleton: React.FC = () => {
  return (
    <div className="rounded-2xl border border-gray-200 dark:border-gray-800 p-6 space-y-4">
      <PremiumSkeleton className="h-12 w-3/4" />
      <PremiumSkeleton className="h-24 w-full" />
      <div className="flex gap-2">
        <PremiumSkeleton className="h-8 w-20" />
        <PremiumSkeleton className="h-8 w-20" />
      </div>
    </div>
  );
};

// ============================================================
// TABLE SKELETON - For data tables
// ============================================================

interface TableSkeletonProps {
  rows?: number;
  cols?: number;
}

export const PremiumTableSkeleton: React.FC<TableSkeletonProps> = ({ 
  rows = 5, 
  cols = 4 
}) => {
  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex gap-4">
        {Array.from({ length: cols }).map((_, i) => (
          <PremiumSkeleton key={i} className="h-10 flex-1" />
        ))}
      </div>
      
      {/* Rows */}
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4">
          {Array.from({ length: cols }).map((_, j) => (
            <PremiumSkeleton key={j} className="h-16 flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
};

// ============================================================
// INLINE LOADER - For buttons and small areas
// ============================================================

interface InlineLoaderProps {
  text?: string;
}

export const PremiumInlineLoader: React.FC<InlineLoaderProps> = ({ text = "Loading" }) => {
  return (
    <div className="inline-flex items-center gap-2">
      <PremiumSpinner size="sm" />
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-sm text-gray-600 dark:text-gray-400"
      >
        {text}
        <motion.span
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          ...
        </motion.span>
      </motion.span>
    </div>
  );
};
