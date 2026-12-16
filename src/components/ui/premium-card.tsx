/**
 * Premium Card Component
 * Depth, weight, soft elevation, glass effects
 */

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { cardHover, cardEntrance } from "@/lib/animations";

interface PremiumCardProps {
  children: React.ReactNode;
  className?: string;
  glass?: boolean;
  depth?: "sm" | "md" | "lg";
  hover?: boolean;
  clickable?: boolean;
  delay?: number;
  onClick?: () => void;
}

export const PremiumCard: React.FC<PremiumCardProps> = ({
  children,
  className,
  glass = false,
  depth = "md",
  hover = true,
  clickable = false,
  delay = 0,
  onClick,
}) => {
  const depthStyles = {
    sm: "shadow-sm hover:shadow-md",
    md: "shadow-md hover:shadow-xl",
    lg: "shadow-xl hover:shadow-2xl",
  };

  return (
    <motion.div
      className={cn(
        "relative rounded-2xl overflow-hidden",
        "border border-gray-200/50 dark:border-gray-800/50",
        "transition-all duration-300",
        depthStyles[depth],
        glass && "backdrop-blur-xl bg-white/5 dark:bg-gray-900/5",
        !glass && "bg-white dark:bg-gray-900",
        clickable && "cursor-pointer",
        className
      )}
      initial="initial"
      animate="animate"
      variants={cardEntrance}
      transition={{ delay }}
      {...(hover && { variants: cardHover, initial: "rest", whileHover: "hover", whileTap: clickable ? "tap" : undefined })}
      onClick={onClick}
    >
      {/* Noise texture for premium feel */}
      <div
        className="absolute inset-0 opacity-[0.015] dark:opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='4.5' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />
      
      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </motion.div>
  );
};

export const PremiumGlassCard: React.FC<PremiumCardProps> = (props) => {
  return <PremiumCard {...props} glass />;
};
