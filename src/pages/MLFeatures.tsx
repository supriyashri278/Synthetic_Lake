import { useMemo, useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  Brain,
  Target,
  Zap,
  AlertTriangle,
  TrendingUp,
  Info,
  ChevronDown,
  ChevronUp,
  Settings2,
  Check,
  Database,
  Shield,
  DollarSign,
  Activity,
} from "lucide-react";
import { Link } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/hooks/use-toast";
import { datasetService } from "@/services/dataset.service";
import { authService } from "@/services/auth.service";

// ML Feature Definitions with detailed metadata
const mlFeatures = [
  {
    id: "fraud-scoring",
    title: "Fraud Detection Training Data",
    subtitle: "XGBoost ML-Ready Datasets",
    description:
      "Creates credit card transactions with labeled fraud cases. Configure fraud rate, international transactions, and merchant categories to match your detection model's needs.",
    longDescription:
      "This feature applies advanced machine learning algorithms to detect fraudulent transactions in real-time. Perfect for training fraud detection models, testing security systems, and analyzing payment patterns.",
    icon: Shield,
    gradient: "from-destructive/20 to-aurora-magenta/20",
    iconColor: "text-destructive",
    available: true,
    dataset_type: "credit_card",
    category: "Security & Risk",
    use_cases: [
      "Train fraud detection models",
      "Test payment security systems",
      "Analyze suspicious transaction patterns",
      "Benchmark fraud detection algorithms",
    ],
    outputs: [
      "Transaction records with fraud labels",
      "Risk scores per transaction",
      "Fraud pattern indicators",
      "Merchant category analysis",
    ],
  },
  {
    id: "sdv-copula",
    title: "Correlation-Preserving Bank Data",
    subtitle: "Statistical Data Vault (SDV)",
    description:
      "Generates banking transactions that maintain real-world statistical correlations. Adjust payment channels, merchant types, and weekend patterns while preserving data relationships.",
    longDescription:
      "Leverages Statistical Data Vault's Gaussian Copula algorithm to create synthetic banking transactions that preserve the statistical correlations and distributions of real-world data.",
    icon: Brain,
    gradient: "from-aurora-purple/20 to-aurora-blue/20",
    iconColor: "text-aurora-purple",
    available: true,
    dataset_type: "bank",
    category: "Statistical Modeling",
    use_cases: [
      "Preserve feature correlations",
      "Generate realistic banking data",
      "Privacy-safe data sharing",
      "Statistical analysis testing",
    ],
    outputs: [
      "Correlated transaction records",
      "Channel distribution data",
      "Merchant category splits",
      "Amount distribution profiles",
    ],
  },
  {
    id: "timegan",
    title: "Stock Market Time-Series",
    subtitle: "TimeGAN OHLCV Generator",
    description:
      "Creates realistic minute-level stock market data (Open, High, Low, Close, Volume). Control volatility, trend direction, and market noise for different trading scenarios.",
    longDescription:
      "Uses a TimeGAN-inspired generative adversarial network to produce realistic stock market time-series data with proper temporal correlations and market dynamics.",
    icon: TrendingUp,
    gradient: "from-aurora-cyan/20 to-aurora-teal/20",
    iconColor: "text-aurora-cyan",
    available: true,
    dataset_type: "nse",
    category: "Time-Series AI",
    use_cases: [
      "Train trading algorithms",
      "Backtest investment strategies",
      "Generate market scenarios",
      "Test time-series models",
    ],
    outputs: [
      "OHLCV market data",
      "Volatility patterns",
      "Price movements",
      "Trading volume profiles",
    ],
  },
  {
    id: "scorecard",
    title: "Dataset Quality Validator",
    subtitle: "Automated Quality Reports",
    description:
      "Generates bank data with comprehensive quality metrics. Set fraud rates for testing, define quality thresholds, and control validation depth for integrity verification.",
    longDescription:
      "Produces detailed quality scorecards for banking datasets, including data integrity checks, distribution analysis, and comprehensive validation metrics.",
    icon: Target,
    gradient: "from-aurora-blue/20 to-aurora-purple/20",
    iconColor: "text-aurora-blue",
    available: true,
    dataset_type: "bank",
    category: "Quality Assurance",
    use_cases: [
      "Validate data quality",
      "Generate integrity reports",
      "Audit dataset properties",
      "Verify data distributions",
    ],
    outputs: [
      "Quality score metrics",
      "Integrity hash verification",
      "Distribution breakdowns",
      "Statistical summaries",
    ],
  },
];

// Configuration schemas per feature
interface BaseConfig {
  rows: number;
}

interface FraudScoringConfig extends BaseConfig {
  fraud_rate: number;
  international_rate: number;
  high_value_threshold: number;
  merchant_diversity: number;
}

interface SDVCopulaConfig extends BaseConfig {
  fraud_rate: number;
  channel_diversity: number;
  merchant_concentration: number;
  weekend_spike: number;
}

interface TimeGANConfig extends BaseConfig {
  volatility: number;
  trend_strength: number;
  noise_level: number;
}

interface ScorecardConfig extends BaseConfig {
  fraud_rate: number;
  quality_threshold: number;
  validation_depth: number;
}

type MLConfig = FraudScoringConfig | SDVCopulaConfig | TimeGANConfig | ScorecardConfig;

// Default configurations
const defaultConfigs: Record<string, MLConfig> = {
  "fraud-scoring": {
    rows: 10000,
    fraud_rate: 0.05,
    international_rate: 0.15,
    high_value_threshold: 5000,
    merchant_diversity: 0.6,
  },
  "sdv-copula": {
    rows: 15000,
    fraud_rate: 0.03,
    channel_diversity: 0.7,
    merchant_concentration: 0.4,
    weekend_spike: 1.5,
  },
  timegan: {
    rows: 1000,
    volatility: 0.02,
    trend_strength: 0.3,
    noise_level: 0.1,
  },
  scorecard: {
    rows: 5000,
    fraud_rate: 0.04,
    quality_threshold: 0.95,
    validation_depth: 0.8,
  },
};

export default function MLFeatures() {
  const [configs, setConfigs] = useState<Record<string, MLConfig>>(() =>
    JSON.parse(JSON.stringify(defaultConfigs))
  );
  const [runningFeature, setRunningFeature] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedFeature, setSelectedFeature] = useState<string | null>(null);
  const [datasetName, setDatasetName] = useState("");
  const [authenticated, setAuthenticated] = useState(() => authService.isAuthenticated());
  const [expandedFeature, setExpandedFeature] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const featureById = useMemo(
    () => Object.fromEntries(mlFeatures.map((feature) => [feature.id, feature])),
    []
  );

  const categories = useMemo(() => {
    const cats = new Set(mlFeatures.map((f) => f.category));
    return ["all", ...Array.from(cats)];
  }, []);

  const filteredFeatures = useMemo(() => {
    if (selectedCategory === "all") return mlFeatures;
    return mlFeatures.filter((f) => f.category === selectedCategory);
  }, [selectedCategory]);

  useEffect(() => {
    const handleStorage = () => {
      setAuthenticated(authService.isAuthenticated());
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const handleConfigChange = (featureId: string, field: string, value: number) => {
    setConfigs((prev) => ({
      ...prev,
      [featureId]: {
        ...prev[featureId],
        [field]: value,
      },
    }));
  };

  const handleOpenDialog = (featureId: string) => {
    if (!authenticated) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to run ML features.",
        variant: "destructive",
      });
      return;
    }

    const feature = featureById[featureId];
    if (!feature) return;

    setSelectedFeature(featureId);
    setDatasetName(`${feature.title} - ${new Date().toLocaleDateString()}`);
    setDialogOpen(true);
  };

  const handleSubmitGeneration = async () => {
    if (!selectedFeature || !datasetName.trim()) {
      toast({
        title: "Name Required",
        description: "Please enter a dataset name.",
        variant: "destructive",
      });
      return;
    }

    const feature = featureById[selectedFeature];
    if (!feature) return;

    setDialogOpen(false);
    setRunningFeature(selectedFeature);
    const config = configs[selectedFeature];

    // Build spec based on feature type
    let spec: Record<string, any> = {
      rows: config.rows,
      format: "csv",
      seed: Math.floor(Math.random() * 10000),
      start_date: "2024-01-01",
      end_date: "2024-12-31",
    };

    if (selectedFeature === "fraud-scoring") {
      const fraudConfig = config as FraudScoringConfig;
      spec = {
        ...spec,
        fraud_rate: fraudConfig.fraud_rate,
        merchant_mix: {
          electronics: fraudConfig.merchant_diversity * 0.3,
          luxury: fraudConfig.merchant_diversity * 0.2,
          food: (1 - fraudConfig.merchant_diversity) * 0.4,
          groceries: (1 - fraudConfig.merchant_diversity) * 0.3,
          others: (1 - fraudConfig.merchant_diversity) * 0.3,
        },
        international_rate: fraudConfig.international_rate,
      };
    } else if (selectedFeature === "sdv-copula") {
      const sdvConfig = config as SDVCopulaConfig;
      spec = {
        ...spec,
        fraud_rate: sdvConfig.fraud_rate,
        channels: {
          upi: sdvConfig.channel_diversity * 0.5,
          card: sdvConfig.channel_diversity * 0.3,
          neft: (1 - sdvConfig.channel_diversity) * 0.6,
          imps: (1 - sdvConfig.channel_diversity) * 0.4,
        },
        merchant_mix: {
          food: sdvConfig.merchant_concentration * 0.5,
          groceries: sdvConfig.merchant_concentration * 0.5,
          utilities: (1 - sdvConfig.merchant_concentration) * 0.5,
          others: (1 - sdvConfig.merchant_concentration) * 0.5,
        },
        anomalies: {
          weekend_spike: sdvConfig.weekend_spike > 1.2,
        },
        weekend_intensity: sdvConfig.weekend_spike,
      };
    } else if (selectedFeature === "timegan") {
      const timeganConfig = config as TimeGANConfig;
      spec = {
        ...spec,
        symbol: "SYNX",
        volatility: timeganConfig.volatility,
      };
    } else if (selectedFeature === "scorecard") {
      const scorecardConfig = config as ScorecardConfig;
      spec = {
        ...spec,
        fraud_rate: scorecardConfig.fraud_rate,
        channels: { upi: 0.45, card: 0.3, neft: 0.25 },
        merchant_mix: {
          food: 0.25,
          groceries: 0.25,
          utilities: 0.2,
          others: 0.3,
        },
      };
    }

    try {
      await datasetService.generateDataset({
        dataset_type: feature.dataset_type,
        spec,
        name: datasetName.trim(),
        format: "csv",
      });

      toast({
        title: "Generation Started!",
        description: `${feature.title} is now processing. Check Exports for progress.`,
      });
    } catch (error: any) {
      toast({
        title: "Generation Failed",
        description:
          error?.response?.data?.detail || error?.message || "Unable to run this feature",
        variant: "destructive",
      });
    } finally {
      setRunningFeature(null);
      setSelectedFeature(null);
      setDatasetName("");
    }
  };

  const renderConfigSliders = (feature: typeof mlFeatures[0]) => {
    const config = configs[feature.id];

    if (feature.id === "fraud-scoring") {
      const fraudConfig = config as FraudScoringConfig;
      return (
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm flex items-center gap-2">
                <Database className="w-4 h-4 text-aurora-cyan" />
                Dataset Size
              </Label>
              <span className="text-sm font-semibold">{fraudConfig.rows.toLocaleString()}</span>
            </div>
            <Slider
              value={[fraudConfig.rows]}
              onValueChange={([value]) => handleConfigChange(feature.id, "rows", value)}
              min={1000}
              max={100000}
              step={1000}
              className="[&_[role=slider]]:bg-aurora-cyan [&_[role=slider]]:border-aurora-cyan"
            />
            <p className="text-xs text-muted-foreground">Number of transactions to generate</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm flex items-center gap-2">
                <Shield className="w-4 h-4 text-destructive" />
                Fraud Rate
              </Label>
              <span className="text-sm font-semibold">
                {(fraudConfig.fraud_rate * 100).toFixed(1)}%
              </span>
            </div>
            <Slider
              value={[fraudConfig.fraud_rate]}
              onValueChange={([value]) => handleConfigChange(feature.id, "fraud_rate", value)}
              min={0}
              max={0.3}
              step={0.01}
              className="[&_[role=slider]]:bg-destructive [&_[role=slider]]:border-destructive"
            />
            <p className="text-xs text-muted-foreground">Percentage of fraudulent transactions</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm flex items-center gap-2">
                <Activity className="w-4 h-4 text-aurora-purple" />
                International Rate
              </Label>
              <span className="text-sm font-semibold">
                {(fraudConfig.international_rate * 100).toFixed(0)}%
              </span>
            </div>
            <Slider
              value={[fraudConfig.international_rate]}
              onValueChange={([value]) =>
                handleConfigChange(feature.id, "international_rate", value)
              }
              min={0}
              max={0.5}
              step={0.05}
              className="[&_[role=slider]]:bg-aurora-purple [&_[role=slider]]:border-aurora-purple"
            />
            <p className="text-xs text-muted-foreground">Cross-border transaction percentage</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm flex items-center gap-2">
                <Target className="w-4 h-4 text-aurora-blue" />
                Merchant Diversity
              </Label>
              <span className="text-sm font-semibold">
                {(fraudConfig.merchant_diversity * 100).toFixed(0)}%
              </span>
            </div>
            <Slider
              value={[fraudConfig.merchant_diversity]}
              onValueChange={([value]) =>
                handleConfigChange(feature.id, "merchant_diversity", value)
              }
              min={0}
              max={1}
              step={0.1}
              className="[&_[role=slider]]:bg-aurora-blue [&_[role=slider]]:border-aurora-blue"
            />
            <p className="text-xs text-muted-foreground">
              Higher = more electronics/luxury, Lower = more food/groceries
            </p>
          </div>
        </div>
      );
    } else if (feature.id === "sdv-copula") {
      const sdvConfig = config as SDVCopulaConfig;
      return (
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm flex items-center gap-2">
                <Database className="w-4 h-4 text-aurora-cyan" />
                Dataset Size
              </Label>
              <span className="text-sm font-semibold">{sdvConfig.rows.toLocaleString()}</span>
            </div>
            <Slider
              value={[sdvConfig.rows]}
              onValueChange={([value]) => handleConfigChange(feature.id, "rows", value)}
              min={1000}
              max={100000}
              step={1000}
              className="[&_[role=slider]]:bg-aurora-cyan [&_[role=slider]]:border-aurora-cyan"
            />
            <p className="text-xs text-muted-foreground">Number of bank transactions</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm flex items-center gap-2">
                <Shield className="w-4 h-4 text-destructive" />
                Fraud Rate
              </Label>
              <span className="text-sm font-semibold">
                {(sdvConfig.fraud_rate * 100).toFixed(1)}%
              </span>
            </div>
            <Slider
              value={[sdvConfig.fraud_rate]}
              onValueChange={([value]) => handleConfigChange(feature.id, "fraud_rate", value)}
              min={0}
              max={0.2}
              step={0.01}
              className="[&_[role=slider]]:bg-destructive [&_[role=slider]]:border-destructive"
            />
            <p className="text-xs text-muted-foreground">Banking fraud percentage</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm flex items-center gap-2">
                <Activity className="w-4 h-4 text-aurora-purple" />
                Channel Diversity
              </Label>
              <span className="text-sm font-semibold">
                {(sdvConfig.channel_diversity * 100).toFixed(0)}%
              </span>
            </div>
            <Slider
              value={[sdvConfig.channel_diversity]}
              onValueChange={([value]) =>
                handleConfigChange(feature.id, "channel_diversity", value)
              }
              min={0}
              max={1}
              step={0.1}
              className="[&_[role=slider]]:bg-aurora-purple [&_[role=slider]]:border-aurora-purple"
            />
            <p className="text-xs text-muted-foreground">
              Higher = more UPI/Card, Lower = more NEFT/IMPS
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm flex items-center gap-2">
                <Target className="w-4 h-4 text-aurora-yellow" />
                Merchant Concentration
              </Label>
              <span className="text-sm font-semibold">
                {(sdvConfig.merchant_concentration * 100).toFixed(0)}%
              </span>
            </div>
            <Slider
              value={[sdvConfig.merchant_concentration]}
              onValueChange={([value]) =>
                handleConfigChange(feature.id, "merchant_concentration", value)
              }
              min={0}
              max={1}
              step={0.1}
              className="[&_[role=slider]]:bg-aurora-yellow [&_[role=slider]]:border-aurora-yellow"
            />
            <p className="text-xs text-muted-foreground">
              Concentration in food/groceries vs utilities
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-aurora-magenta" />
                Weekend Spike
              </Label>
              <span className="text-sm font-semibold">{sdvConfig.weekend_spike.toFixed(1)}x</span>
            </div>
            <Slider
              value={[sdvConfig.weekend_spike]}
              onValueChange={([value]) => handleConfigChange(feature.id, "weekend_spike", value)}
              min={1}
              max={3}
              step={0.1}
              className="[&_[role=slider]]:bg-aurora-magenta [&_[role=slider]]:border-aurora-magenta"
            />
            <p className="text-xs text-muted-foreground">Weekend transaction multiplier</p>
          </div>
        </div>
      );
    } else if (feature.id === "timegan") {
      const timeganConfig = config as TimeGANConfig;
      return (
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm flex items-center gap-2">
                <Database className="w-4 h-4 text-aurora-cyan" />
                Time Points
              </Label>
              <span className="text-sm font-semibold">{timeganConfig.rows.toLocaleString()}</span>
            </div>
            <Slider
              value={[timeganConfig.rows]}
              onValueChange={([value]) => handleConfigChange(feature.id, "rows", value)}
              min={100}
              max={10000}
              step={100}
              className="[&_[role=slider]]:bg-aurora-cyan [&_[role=slider]]:border-aurora-cyan"
            />
            <p className="text-xs text-muted-foreground">Number of OHLCV records (minutes)</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm flex items-center gap-2">
                <Activity className="w-4 h-4 text-aurora-magenta" />
                Volatility
              </Label>
              <span className="text-sm font-semibold">
                {(timeganConfig.volatility * 100).toFixed(1)}%
              </span>
            </div>
            <Slider
              value={[timeganConfig.volatility]}
              onValueChange={([value]) => handleConfigChange(feature.id, "volatility", value)}
              min={0.005}
              max={0.1}
              step={0.005}
              className="[&_[role=slider]]:bg-aurora-magenta [&_[role=slider]]:border-aurora-magenta"
            />
            <p className="text-xs text-muted-foreground">Price fluctuation intensity</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                Trend Strength
              </Label>
              <span className="text-sm font-semibold">
                {(timeganConfig.trend_strength * 100).toFixed(0)}%
              </span>
            </div>
            <Slider
              value={[timeganConfig.trend_strength]}
              onValueChange={([value]) => handleConfigChange(feature.id, "trend_strength", value)}
              min={0}
              max={1}
              step={0.1}
              className="[&_[role=slider]]:bg-emerald-500 [&_[role=slider]]:border-emerald-500"
            />
            <p className="text-xs text-muted-foreground">Directional trend intensity (up/down)</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-aurora-yellow" />
                Noise Level
              </Label>
              <span className="text-sm font-semibold">
                {(timeganConfig.noise_level * 100).toFixed(0)}%
              </span>
            </div>
            <Slider
              value={[timeganConfig.noise_level]}
              onValueChange={([value]) => handleConfigChange(feature.id, "noise_level", value)}
              min={0}
              max={0.3}
              step={0.05}
              className="[&_[role=slider]]:bg-aurora-yellow [&_[role=slider]]:border-aurora-yellow"
            />
            <p className="text-xs text-muted-foreground">Random market noise injection</p>
          </div>
        </div>
      );
    } else if (feature.id === "scorecard") {
      const scorecardConfig = config as ScorecardConfig;
      return (
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm flex items-center gap-2">
                <Database className="w-4 h-4 text-aurora-cyan" />
                Dataset Size
              </Label>
              <span className="text-sm font-semibold">{scorecardConfig.rows.toLocaleString()}</span>
            </div>
            <Slider
              value={[scorecardConfig.rows]}
              onValueChange={([value]) => handleConfigChange(feature.id, "rows", value)}
              min={1000}
              max={50000}
              step={1000}
              className="[&_[role=slider]]:bg-aurora-cyan [&_[role=slider]]:border-aurora-cyan"
            />
            <p className="text-xs text-muted-foreground">Number of transactions to validate</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm flex items-center gap-2">
                <Shield className="w-4 h-4 text-destructive" />
                Fraud Rate
              </Label>
              <span className="text-sm font-semibold">
                {(scorecardConfig.fraud_rate * 100).toFixed(1)}%
              </span>
            </div>
            <Slider
              value={[scorecardConfig.fraud_rate]}
              onValueChange={([value]) => handleConfigChange(feature.id, "fraud_rate", value)}
              min={0}
              max={0.15}
              step={0.01}
              className="[&_[role=slider]]:bg-destructive [&_[role=slider]]:border-destructive"
            />
            <p className="text-xs text-muted-foreground">Fraud injection for testing</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm flex items-center gap-2">
                <Target className="w-4 h-4 text-emerald-500" />
                Quality Threshold
              </Label>
              <span className="text-sm font-semibold">
                {(scorecardConfig.quality_threshold * 100).toFixed(0)}%
              </span>
            </div>
            <Slider
              value={[scorecardConfig.quality_threshold]}
              onValueChange={([value]) =>
                handleConfigChange(feature.id, "quality_threshold", value)
              }
              min={0.8}
              max={1}
              step={0.01}
              className="[&_[role=slider]]:bg-emerald-500 [&_[role=slider]]:border-emerald-500"
            />
            <p className="text-xs text-muted-foreground">Minimum quality score required</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm flex items-center gap-2">
                <Activity className="w-4 h-4 text-aurora-purple" />
                Validation Depth
              </Label>
              <span className="text-sm font-semibold">
                {(scorecardConfig.validation_depth * 100).toFixed(0)}%
              </span>
            </div>
            <Slider
              value={[scorecardConfig.validation_depth]}
              onValueChange={([value]) =>
                handleConfigChange(feature.id, "validation_depth", value)
              }
              min={0.5}
              max={1}
              step={0.1}
              className="[&_[role=slider]]:bg-aurora-purple [&_[role=slider]]:border-aurora-purple"
            />
            <p className="text-xs text-muted-foreground">Thoroughness of quality checks</p>
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-aurora-cyan/20 to-aurora-purple/20 flex items-center justify-center">
              <Brain className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-display font-bold">ML Feature Suite</h1>
              <p className="text-muted-foreground">
                Advanced machine learning generators and quality analysis tools
              </p>
            </div>
          </div>
        </motion.div>

        {/* Auth Banner */}
        {!authenticated && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card border border-amber-500/30 bg-amber-500/5 p-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                <div>
                  <p className="font-semibold text-foreground">Authentication Required</p>
                  <p className="text-sm text-muted-foreground">
                    Sign in to configure and run ML features
                  </p>
                </div>
              </div>
              <Link to="/login">
                <Button variant="outline">Sign In</Button>
              </Link>
            </div>
          </motion.div>
        )}

        {/* Category Filter */}
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
          <TabsList className="grid w-full grid-cols-5">
            {categories.map((cat) => (
              <TabsTrigger key={cat} value={cat} className="capitalize">
                {cat === "all" ? "All Features" : cat}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredFeatures.map((feature, index) => {
            const isRunning = runningFeature === feature.id;
            const isExpanded = expandedFeature === feature.id;

            return (
              <motion.div
                key={feature.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + index * 0.05 }}
                className="glass-card glow-border"
              >
                {/* Header */}
                <div className="p-6 space-y-4">
                  <div className="flex items-start justify-between">
                    <div
                      className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center flex-shrink-0`}
                    >
                      <feature.icon className={`w-7 h-7 ${feature.iconColor}`} />
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs">
                        {feature.category}
                      </Badge>
                      {feature.available && (
                        <Badge variant="default" className="text-xs bg-emerald-500/10 text-emerald-500">
                          <Check className="w-3 h-3 mr-1" />
                          Ready
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xl font-display font-semibold mb-1">{feature.title}</h3>
                    <p className="text-sm text-aurora-cyan mb-2">{feature.subtitle}</p>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </div>

                  {/* Expandable Details */}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setExpandedFeature(isExpanded ? null : feature.id)}
                    className="w-full justify-between"
                  >
                    <span className="flex items-center gap-2">
                      <Info className="w-4 h-4" />
                      {isExpanded ? "Hide Details" : "Show Details"}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </Button>

                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-4 pt-4 border-t border-border"
                    >
                      <div>
                        <h4 className="text-sm font-semibold mb-2">Overview</h4>
                        <p className="text-xs text-muted-foreground">{feature.longDescription}</p>
                      </div>

                      <div>
                        <h4 className="text-sm font-semibold mb-2">Use Cases</h4>
                        <ul className="space-y-1">
                          {feature.use_cases.map((useCase, i) => (
                            <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                              <Check className="w-3 h-3 text-emerald-500 mt-0.5 flex-shrink-0" />
                              {useCase}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="text-sm font-semibold mb-2">Output Data</h4>
                        <div className="flex flex-wrap gap-2">
                          {feature.outputs.map((output, i) => (
                            <Badge key={i} variant="secondary" className="text-xs">
                              {output}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>

                <Separator />

                {/* Configuration Panel */}
                <div className="p-6 bg-secondary/20">
                  <div className="flex items-center gap-2 mb-4">
                    <Settings2 className="w-4 h-4 text-muted-foreground" />
                    <h4 className="font-semibold text-sm">Configuration</h4>
                  </div>
                  {renderConfigSliders(feature)}
                </div>

                <Separator />

                {/* Action Button */}
                <div className="p-6">
                  <Button
                    variant="hero"
                    size="lg"
                    className="w-full"
                    onClick={() => handleOpenDialog(feature.id)}
                    disabled={isRunning || !authenticated}
                  >
                    {isRunning ? (
                      <>
                        <Zap className="w-5 h-5 mr-2 animate-pulse" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5 mr-2" />
                        Configure & Generate
                      </>
                    )}
                  </Button>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Empty State */}
        {filteredFeatures.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-card p-12 text-center"
          >
            <Brain className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">No features in this category</h3>
            <p className="text-muted-foreground">Try selecting a different category filter</p>
          </motion.div>
        )}
      </div>

      {/* Naming Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Name Your ML Dataset</DialogTitle>
            <DialogDescription>
              Provide a descriptive name for this ML-generated dataset to identify it in your exports.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="dataset-name">Dataset Name</Label>
              <Input
                id="dataset-name"
                value={datasetName}
                onChange={(e) => setDatasetName(e.target.value)}
                placeholder="e.g., Fraud Detection Training Set"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSubmitGeneration();
                  }
                }}
              />
            </div>
            {selectedFeature && (
              <div className="rounded-lg border border-border bg-secondary/20 p-4">
                <h4 className="text-sm font-semibold mb-2">Generation Summary</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Feature:</span>
                    <span className="font-medium">{featureById[selectedFeature]?.title}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Rows:</span>
                    <span className="font-medium">
                      {configs[selectedFeature]?.rows.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Type:</span>
                    <Badge variant="secondary" className="text-xs">
                      {featureById[selectedFeature]?.dataset_type}
                    </Badge>
                  </div>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="hero" onClick={handleSubmitGeneration}>
              <Zap className="w-4 h-4 mr-2" />
              Start Generation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
