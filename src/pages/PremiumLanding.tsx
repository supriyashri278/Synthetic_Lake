/**
 * Premium Landing Page
 * World-class animations, 3-second wow effect, enterprise-grade polish
 */

import { motion, useInView } from "framer-motion";
import { Link } from "react-router-dom";
import { useRef } from "react";
import {
  ArrowRight,
  Database,
  Shield,
  Zap,
  LineChart,
  Lock,
  Sparkles,
  Check,
  Brain,
  TrendingUp,
  Boxes,
} from "lucide-react";
import { PremiumButton } from "@/components/ui/premium-button";
import { PremiumCard, PremiumGlassCard } from "@/components/ui/premium-card";
import {
  pageTransition,
  staggerContainer,
  staggerItem,
  scrollReveal,
  durations,
  easings,
} from "@/lib/animations";

const features = [
  {
    icon: Brain,
    title: "AI-Powered Generation",
    description: "Natural language to dataset—type your requirements, Groq AI handles the rest. No sliders, no guesswork.",
    gradient: "from-blue-500 to-cyan-500",
  },
  {
    icon: Shield,
    title: "Fraud Intelligence",
    description: "XGBoost-powered fraud scoring with configurable patterns. Train detection models on edge cases.",
    gradient: "from-red-500 to-pink-500",
  },
  {
    icon: TrendingUp,
    title: "TimeGAN Markets",
    description: "Generate crypto-like or stable market time-series with precise volatility control. Backtest at scale.",
    gradient: "from-green-500 to-emerald-500",
  },
  {
    icon: Lock,
    title: "Zero Real Data",
    description: "100% synthetic, GDPR/CCPA compliant. Share freely, train confidently, deploy without risk.",
    gradient: "from-purple-500 to-indigo-500",
  },
  {
    icon: Zap,
    title: "Instant Analytics",
    description: "Real-time visualizations, correlation heatmaps, and distribution insights. Understand your data immediately.",
    gradient: "from-orange-500 to-yellow-500",
  },
  {
    icon: Boxes,
    title: "ML-Ready Exports",
    description: "Export vectors, embeddings, and scorecards. Drop directly into your ML pipelines with zero preprocessing.",
    gradient: "from-teal-500 to-cyan-500",
  },
];

const stats = [
  { value: "97.8%", label: "AI Accuracy", suffix: "" },
  { value: "0.5", label: "Avg Response", suffix: "s" },
  { value: "$0", label: "AI Cost", suffix: "/mo" },
  { value: "100%", label: "Synthetic Data", suffix: "" },
];

export default function PremiumLanding() {
  const featuresRef = useRef(null);
  const statsRef = useRef(null);
  const isFeaturesInView = useInView(featuresRef, { once: true, amount: 0.2 });
  const isStatsInView = useInView(statsRef, { once: true });

  return (
    <motion.div 
      className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 dark:from-gray-950 dark:via-gray-900 dark:to-blue-950 overflow-hidden"
      initial="initial"
      animate="animate"
      exit="exit"
      variants={pageTransition}
    >
      {/* Premium Aurora Background - Subtle, not distracting */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.15, 0.25, 0.15],
            rotate: [0, 90, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -top-1/2 left-1/4 w-[1000px] h-[1000px] bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.15, 0.25, 0.15],
            rotate: [0, -90, 0],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2,
          }}
          className="absolute -bottom-1/2 right-1/4 w-[1000px] h-[1000px] bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-full blur-3xl"
        />
      </div>

      {/* Navigation - Slides in from top */}
      <motion.nav 
        className="relative z-50 border-b border-gray-200/50 dark:border-gray-800/50 backdrop-blur-xl bg-white/80 dark:bg-gray-900/80"
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: durations.smooth, ease: easings.easeOutQuart }}
      >
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <motion.div 
              className="flex items-center gap-3"
              whileHover={{ scale: 1.02 }}
              transition={easings.springGentle}
            >
              <motion.div
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              >
                <Sparkles className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              </motion.div>
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                SyntheticLake
              </span>
            </motion.div>
            
            <div className="flex items-center gap-4">
              <Link to="/login">
                <PremiumButton variant="ghost" size="md">
                  Sign In
                </PremiumButton>
              </Link>
              <Link to="/register">
                <PremiumButton variant="hero" size="md" glow>
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </PremiumButton>
              </Link>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section - Staggered entrance for wow effect */}
      <section className="relative z-10 container mx-auto px-6 pt-20 pb-32">
        <motion.div 
          className="max-w-5xl mx-auto text-center space-y-8"
          variants={staggerContainer}
          initial="initial"
          animate="animate"
        >
          {/* Badge */}
          <motion.div 
            variants={staggerItem}
            className="inline-block"
          >
            <PremiumGlassCard className="inline-flex items-center gap-2 px-4 py-2" hover={false}>
              <motion.div
                animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-2 h-2 rounded-full bg-green-500"
              />
              <span className="text-sm font-medium">
                AI-Powered • 97.8% Intelligence Score • Production Ready
              </span>
            </PremiumGlassCard>
          </motion.div>

          {/* Main Headline - Hero typography */}
          <motion.h1 
            variants={staggerItem}
            className="text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight"
          >
            <span className="block bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 dark:from-white dark:via-blue-100 dark:to-purple-100 bg-clip-text text-transparent">
              Generate Financial Data
            </span>
            <span className="block bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mt-2">
              Just Describe It
            </span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p 
            variants={staggerItem}
            className="text-xl md:text-2xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto leading-relaxed"
          >
            The first platform where natural language becomes ML-ready datasets. 
            <span className="font-semibold text-gray-900 dark:text-white"> No sliders. No guesswork. Just intelligence.</span>
          </motion.p>

          {/* CTAs */}
          <motion.div 
            variants={staggerItem}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
          >
            <Link to="/register">
              <PremiumButton variant="hero" size="xl" glow className="min-w-[220px]">
                Start Free Today
                <ArrowRight className="w-5 h-5" />
              </PremiumButton>
            </Link>
            <Link to="/dashboard">
              <PremiumButton variant="secondary" size="xl" className="min-w-[220px]">
                <Sparkles className="w-5 h-5" />
                View Live Demo
              </PremiumButton>
            </Link>
          </motion.div>

          {/* Social Proof Stats */}
          <motion.div 
            ref={statsRef}
            variants={staggerContainer}
            animate={isStatsInView ? "animate" : "initial"}
            className="grid grid-cols-2 md:grid-cols-4 gap-8 pt-16 max-w-4xl mx-auto"
          >
            {stats.map((stat, i) => (
              <motion.div key={i} variants={staggerItem}>
                <PremiumGlassCard className="p-6 text-center" depth="sm" hover={false} delay={i * 0.1}>
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={isStatsInView ? { scale: 1, opacity: 1 } : {}}
                    transition={{ delay: i * 0.15, duration: durations.smooth, ease: easings.easeOutExpo }}
                    className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
                  >
                    {stat.value}{stat.suffix}
                  </motion.div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 mt-2">{stat.label}</div>
                </PremiumGlassCard>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* Features Grid - Scroll-linked reveals */}
      <section ref={featuresRef} className="relative z-10 py-32 bg-gradient-to-b from-transparent to-gray-100/50 dark:to-gray-900/50">
        <div className="container mx-auto px-6">
          <motion.div 
            className="text-center space-y-4 mb-16"
            initial="offscreen"
            animate={isFeaturesInView ? "onscreen" : "offscreen"}
            variants={scrollReveal}
          >
            <h2 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent">
              Enterprise-Grade Intelligence
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
              Every feature built for production. Every interaction optimized for speed. Every dataset ready for ML.
            </p>
          </motion.div>

          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            variants={staggerContainer}
            initial="initial"
            animate={isFeaturesInView ? "animate" : "initial"}
          >
            {features.map((feature, i) => (
              <motion.div key={i} variants={staggerItem}>
                <PremiumCard depth="lg" delay={i * 0.1} clickable className="p-8 h-full">
                  <motion.div
                    className={`inline-flex p-4 rounded-2xl bg-gradient-to-br ${feature.gradient} mb-6`}
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={easings.springSnappy}
                  >
                    <feature.icon className="w-8 h-8 text-white" />
                  </motion.div>
                  
                  <h3 className="text-2xl font-bold mb-3 text-gray-900 dark:text-white">
                    {feature.title}
                  </h3>
                  
                  <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                    {feature.description}
                  </p>
                </PremiumCard>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section - Final push */}
      <section className="relative z-10 py-32">
        <div className="container mx-auto px-6">
          <PremiumCard glass className="p-16 text-center max-w-4xl mx-auto" depth="lg">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: durations.smooth, ease: easings.easeOutExpo }}
            >
              <h2 className="text-5xl font-bold mb-6 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                Ready to Generate?
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto">
                Join the future of synthetic data. Start free, scale infinitely.
              </p>
              <Link to="/register">
                <PremiumButton variant="hero" size="xl" glow className="min-w-[280px]">
                  Start Generating Now
                  <ArrowRight className="w-5 h-5" />
                </PremiumButton>
              </Link>
            </motion.div>
          </PremiumCard>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-gray-200/50 dark:border-gray-800/50 py-12 bg-white/50 dark:bg-gray-900/50 backdrop-blur-xl">
        <div className="container mx-auto px-6 text-center text-gray-600 dark:text-gray-400">
          <p>&copy; 2026 SyntheticLake. Built for the future of data.</p>
        </div>
      </footer>
    </motion.div>
  );
}
