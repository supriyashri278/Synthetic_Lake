import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface DatasetTypeCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  gradient: string;
  onClick?: () => void;
  selected?: boolean;
  delay?: number;
}

export function DatasetTypeCard({
  title,
  description,
  icon: Icon,
  gradient,
  onClick,
  selected = false,
  delay = 0,
}: DatasetTypeCardProps) {
  return (
    <motion.button
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, delay }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={cn(
        "glass-card p-6 text-left w-full transition-all duration-300 cursor-pointer group",
        selected && "ring-2 ring-primary shadow-glow"
      )}
    >
      <div
        className={cn(
          "w-14 h-14 rounded-xl flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110",
          gradient
        )}
      >
        <Icon className="w-7 h-7 text-foreground" />
      </div>
      <h3 className="text-lg font-display font-semibold text-foreground mb-2">
        {title}
      </h3>
      <p className="text-sm text-muted-foreground leading-relaxed">
        {description}
      </p>
    </motion.button>
  );
}
