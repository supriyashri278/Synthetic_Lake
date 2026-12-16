import { useState } from "react";
import { motion } from "framer-motion";
import {
  Building,
  CreditCard,
  TrendingUp,
  Sparkles,
  Wand2,
  Settings2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { DatasetTypeCard } from "@/components/dashboard/DatasetTypeCard";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/hooks/use-toast";
import { datasetService } from "@/services/dataset.service";
import { authService } from "@/services/auth.service";

type DatasetKey =
  | "bank"
  | "credit_card"
  | "nse";

type PendingJob = {
  datasetType: DatasetKey;
  spec: Record<string, any>;
};

const datasetTypes = [
  {
    id: "bank-transactions",
    title: "Bank Transactions",
    description: "Synthetic banking data with deposits, withdrawals, and transfers",
    icon: Building,
    gradient: "bg-gradient-to-br from-aurora-cyan/20 to-aurora-teal/20",
    apiKey: "bank" as DatasetKey,
  },
  {
    id: "credit-card",
    title: "Credit Card Transactions",
    description: "Card payments with merchant categories and fraud patterns",
    icon: CreditCard,
    gradient: "bg-gradient-to-br from-aurora-purple/20 to-aurora-magenta/20",
    apiKey: "credit_card" as DatasetKey,
  },
  {
    id: "nse-market",
    title: "NSE Market OHLCV",
    description: "Stock market data with open, high, low, close, and volume",
    icon: TrendingUp,
    gradient: "bg-gradient-to-br from-aurora-cyan/20 to-aurora-blue/20",
    apiKey: "nse" as DatasetKey,
  },
];

export function GeneratorForm() {
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [nlpPrompt, setNlpPrompt] = useState("");
  const [rows, setRows] = useState([10000]);
  const [fraudRate, setFraudRate] = useState([5]);
  const [weekendSpike, setWeekendSpike] = useState([1.5]);
  const [merchantBias, setMerchantBias] = useState([0.3]);
  const [volatility, setVolatility] = useState([0.015]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isNameDialogOpen, setIsNameDialogOpen] = useState(false);
  const [pendingJob, setPendingJob] = useState<PendingJob | null>(null);
  const [proposedName, setProposedName] = useState("");
  const [awaitingName, setAwaitingName] = useState(false);

  const selectedDatasetType = datasetTypes.find((t) => t.id === selectedType);

  // Industry-grade NLP parser for dataset specifications
  const parseNLPPrompt = (prompt: string): { type: DatasetKey; spec: Record<string, any> } | null => {
    const lower = prompt.toLowerCase();
    const original = prompt;
    
    // Initialize spec with ONLY required fields (no row default!)
    const spec: Record<string, any> = {
      seed: Math.floor(Math.random() * 10000),
      start_date: "2024-01-01",
      end_date: "2024-12-31",
      format: "csv",
    };

    // ========== ENHANCED ROW COUNT EXTRACTION ==========
    let rowsExtracted = false;
    
    // Pattern 1: "50k" or "2.5k" (check first as it's most explicit)
    const kMatch = lower.match(/(\d+(?:\.\d+)?)\s*k(?:\s|$|,)/i);
    if (kMatch) {
      spec.rows = Math.floor(parseFloat(kMatch[1]) * 1000);
      rowsExtracted = true;
    }
    
    // Pattern 2: "fifty thousand", "one million" 
    if (!rowsExtracted && (lower.includes('million') || lower.includes('thousand'))) {
      if (lower.includes('million')) {
        const millionMatch = lower.match(/(\d+(?:\.\d+)?)\s*million/i);
        spec.rows = millionMatch ? Math.floor(parseFloat(millionMatch[1]) * 1000000) : 1000000;
        rowsExtracted = true;
      } else if (lower.includes('thousand')) {
        const thousandMatch = lower.match(/(\d+)\s*thousand/i);
        spec.rows = thousandMatch ? parseInt(thousandMatch[1]) * 1000 : 10000;
        rowsExtracted = true;
      }
    }
    
    // Pattern 3: "X rows/records/transactions/transaction" (singular or plural)
    if (!rowsExtracted) {
      const explicitMatch = lower.match(/(\d+(?:,\d{3})*)\s*(?:rows?|records?|transactions?|entries?|samples?)/i);
      if (explicitMatch) {
        spec.rows = parseInt(explicitMatch[1].replace(/,/g, ''));
        rowsExtracted = true;
      }
    }
    
    // Pattern 4: Comma-separated large numbers "1,000", "50,000"
    if (!rowsExtracted) {
      const commaMatch = lower.match(/(\d{1,3}(?:,\d{3})+)/);
      if (commaMatch) {
        spec.rows = parseInt(commaMatch[1].replace(/,/g, ''));
        rowsExtracted = true;
      }
    }
    
    // Pattern 5: ANY standalone number near keywords (fallback - most flexible)
    if (!rowsExtracted) {
      // Look for numbers near bank/card/stock etc keywords
      const allNumbers = lower.match(/\b(\d+)\b/g);
      if (allNumbers && allNumbers.length > 0) {
        // Take the first reasonable number (>10 and <100000000)
        for (const numStr of allNumbers) {
          const num = parseInt(numStr);
          if (num >= 10 && num <= 100000000) {
            spec.rows = num;
            rowsExtracted = true;
            break;
          }
        }
      }
    }

    // Default only if nothing found
    if (!rowsExtracted) {
      spec.rows = 10000;
    }

    // ========== DATE EXTRACTION ==========
    const yearMatch = lower.match(/\b(20\d{2})\b/);
    if (yearMatch) {
      const year = yearMatch[1];
      spec.start_date = `${year}-01-01`;
      spec.end_date = `${year}-12-31`;
    }
    
    const dateRangeMatch = lower.match(/from\s+([\d-]+)\s+to\s+([\d-]+)/i);
    if (dateRangeMatch) {
      spec.start_date = dateRangeMatch[1];
      spec.end_date = dateRangeMatch[2];
    }

    // Month extraction (e.g., "January 2024", "Q1 2024")
    const monthMatch = lower.match(/(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{4})/i);
    if (monthMatch) {
      const months = ["january","february","march","april","may","june","july","august","september","october","november","december"];
      const monthIndex = months.indexOf(monthMatch[1].toLowerCase()) + 1;
      const year = monthMatch[2];
      spec.start_date = `${year}-${monthIndex.toString().padStart(2, '0')}-01`;
      const lastDay = new Date(parseInt(year), monthIndex, 0).getDate();
      spec.end_date = `${year}-${monthIndex.toString().padStart(2, '0')}-${lastDay}`;
    }

    // ========== DATASET TYPE DETECTION ==========
    let datasetType: DatasetKey;

    if (lower.match(/\b(bank|banking|deposit|withdrawal|account|transfer|savings|checking)\b/)) {
      datasetType = 'bank';
      
      // Fraud rate
      const fraudMatch = lower.match(/(\d+(?:\.\d+)?)\s*%\s*fraud/i);
      spec.fraud_rate = fraudMatch ? parseFloat(fraudMatch[1]) / 100 :
        lower.includes('high fraud') ? 0.15 : lower.includes('low fraud') ? 0.01 : 0.05;
      
      // Channel distribution (region-aware)
      if (lower.match(/\b(german|germany|europe|european|eu)\b/)) {
        spec.channels = { sepa: 0.5, card: 0.35, wire: 0.15 };
        spec.merchant_mix = { food: 0.2, groceries: 0.3, utilities: 0.25, rent: 0.15, others: 0.1 };
        spec.region = 'EU';
      } else if (lower.match(/\b(us|usa|american|united states)\b/)) {
        spec.channels = { ach: 0.4, card: 0.35, wire: 0.15, check: 0.1 };
        spec.merchant_mix = { food: 0.3, retail: 0.25, utilities: 0.15, rent: 0.1, others: 0.2 };
        spec.region = 'US';
      } else if (lower.match(/\b(india|indian|rupee)\b/)) {
        spec.channels = { upi: 0.6, card: 0.25, neft: 0.1, imps: 0.05 };
        spec.merchant_mix = { food: 0.35, groceries: 0.25, utilities: 0.2, others: 0.2 };
        spec.region = 'IN';
      } else {
        spec.channels = { upi: 0.45, card: 0.3, neft: 0.25 };
        spec.merchant_mix = { food: 0.25, groceries: 0.25, utilities: 0.2, rent: 0.1, others: 0.2 };
      }
      
      // Weekend spike
      if (lower.match(/\b(weekend|saturday|sunday|spike)\b/)) {
        spec.anomalies = { weekend_spike: true };
        const intensityMatch = lower.match(/(\d+(?:\.\d+)?)\s*x/i);
        spec.weekend_intensity = intensityMatch ? parseFloat(intensityMatch[1]) : 1.7;
      }

    } else if (lower.match(/\b(credit\s*card|card\s*payment|pos|swipe|merchant|purchase)\b/)) {
      datasetType = 'credit_card';
      
      // Fraud rate
      const fraudMatch = lower.match(/(\d+(?:\.\d+)?)\s*%\s*fraud/i);
      spec.fraud_rate = fraudMatch ? parseFloat(fraudMatch[1]) / 100 :
        lower.includes('high fraud') ? 0.15 : lower.includes('low fraud') ? 0.01 : 0.05;
      
      // Merchant categories
      if (lower.includes('e-commerce') || lower.includes('ecommerce') || lower.includes('online')) {
        spec.merchant_mix = { electronics: 0.35, luxury: 0.2, food: 0.15, travel: 0.05, others: 0.25 };
      } else if (lower.includes('retail') || lower.includes('shopping') || lower.includes('store')) {
        spec.merchant_mix = { electronics: 0.15, luxury: 0.25, food: 0.3, travel: 0.05, others: 0.25 };
      } else if (lower.includes('travel') || lower.includes('airline') || lower.includes('hotel')) {
        spec.merchant_mix = { travel: 0.5, food: 0.2, luxury: 0.15, electronics: 0.05, others: 0.1 };
      } else {
        spec.merchant_mix = { electronics: 0.2, luxury: 0.15, food: 0.25, travel: 0.1, others: 0.3 };
      }

      // International transactions
      const intlMatch = lower.match(/(\d+)\s*%\s*international/i);
      if (intlMatch || lower.match(/\b(international|cross.border|foreign)\b/)) {
        spec.international_rate = intlMatch ? parseFloat(intlMatch[1]) / 100 : 0.15;
      }

      // Seasonal patterns
      if (lower.includes('seasonal') || lower.includes('black friday') || lower.includes('holiday') || lower.includes('christmas')) {
        spec.anomalies = { seasonal_spike: true };
      }

    } else if (lower.match(/\b(nse|stock|market|ohlcv|equity|share|ticker)\b/)) {
      datasetType = 'nse';
      
      // Symbol extraction (e.g., "RELIANCE", "TCS")
      const symbolMatch = original.match(/\b([A-Z]{2,5})\b/);
      spec.symbol = symbolMatch ? symbolMatch[1] : 'SYNX';
      
      // Volatility
      const volMatch = lower.match(/(\d+(?:\.\d+)?)\s*%?\s*volatility/i);
      if (volMatch) {
        spec.volatility = parseFloat(volMatch[1]) / 100;
      } else {
        spec.volatility = lower.includes('high volatility') || lower.includes('volatile') ? 0.05 : 
          lower.includes('low volatility') || lower.includes('stable') ? 0.01 : 0.015;
      }

    } else {
      // No recognizable dataset type
      return null;
    }

    return { type: datasetType, spec };
  };

  const handleNLPGenerate = () => {
    if (!authService.isAuthenticated()) {
      toast({
        title: "Sign in required",
        description: "Log into SyntheticLake before generating datasets.",
        variant: "destructive",
      });
      return;
    }

    if (!nlpPrompt.trim()) {
      toast({
        title: "Prompt required",
        description: "Please describe the dataset you want to generate",
        variant: "destructive",
      });
      return;
    }

    const parsed = parseNLPPrompt(nlpPrompt);
    if (!parsed) {
      toast({
        title: "Unable to parse prompt",
        description: "Please include a dataset type (bank, credit card, or stock market) in your description.",
        variant: "destructive",
      });
      return;
    }

    // Debug: Show what was extracted from the prompt
    console.log('🔍 AI Parser extracted:', {
      type: parsed.type,
      rows: parsed.spec.rows,
      region: parsed.spec.region || 'default',
      full_spec: parsed.spec
    });

    toast({
      title: "Parsed successfully",
      description: `Generating ${parsed.spec.rows.toLocaleString()} ${parsed.type} records`,
    });

    const job: PendingJob = {
      datasetType: parsed.type,
      spec: parsed.spec,
    };

    setPendingJob(job);
    setProposedName(nlpPrompt.slice(0, 50) || `${parsed.type}_dataset`);
    setAwaitingName(true);
    setIsNameDialogOpen(true);
  };

  const handleManualGenerate = () => {
    if (!authService.isAuthenticated()) {
      toast({
        title: "Sign in required",
        description: "Log into SyntheticLake before generating datasets.",
        variant: "destructive",
      });
      return;
    }

    if (!selectedType) {
      toast({
        title: "Select a dataset type",
        description: "Please choose a dataset type before generating",
        variant: "destructive",
      });
      return;
    }

    const datasetType = selectedDatasetType?.apiKey;
    if (!datasetType) return;

    // Build specification based on dataset type
    const spec: Record<string, any> = {
      rows: rows[0],
      seed: Math.floor(Math.random() * 10000),
      start_date: "2024-01-01",
      end_date: "2024-12-31",
      format: "csv",
    };

    // Add type-specific configurations
    if (datasetType === "bank" || datasetType === "credit_card") {
      spec.fraud_rate = fraudRate[0] / 100;
      spec.channels = { upi: 0.45, card: 0.3, neft: 0.25 };
      spec.merchant_mix = {
        food: merchantBias[0] * 0.4,
        groceries: merchantBias[0] * 0.3,
        utilities: 0.2,
        others: 1 - merchantBias[0] * 0.7 - 0.2,
      };

      if (weekendSpike[0] > 1) {
        spec.anomalies = { weekend_spike: true };
        spec.weekend_intensity = weekendSpike[0];
      }
    } else if (datasetType === "nse") {
      spec.symbol = "SYNX";
      spec.volatility = volatility[0];
    }

    const job: PendingJob = {
      datasetType,
      spec,
    };

    setPendingJob(job);
    const defaultName = `${datasetType}_dataset`;
    setProposedName(defaultName);
    setAwaitingName(true);
    setIsNameDialogOpen(true);
  };

  const handleNameDialogOpenChange = (
    open: boolean,
    options?: { keepPending?: boolean },
  ) => {
    if (!open && !options?.keepPending) {
      setAwaitingName(false);
      setPendingJob(null);
    }
    setIsNameDialogOpen(open);
  };

  const executeGenerate = async (name: string) => {
    if (!pendingJob) {
      return;
    }

    const finalName =
      name.trim() || `${pendingJob.datasetType}_dataset`;

    try {
      const dataset = await datasetService.generateDataset({
        dataset_type: pendingJob.datasetType,
        spec: pendingJob.spec,
        name: finalName,
        format: "csv",
      });

      const rowCount = pendingJob.spec.rows || 10000;
      toast({
        title: "Generation Started!",
        description: `${pendingJob.datasetType} dataset with ${rowCount.toLocaleString()} rows queued. Check Exports to track progress.`,
      });

      datasetService
        .pollDatasetStatus(
          dataset.id,
          (progress) => {
            console.log(`Progress: ${progress}%`);
          },
        )
        .then(() => {
          toast({
            title: "Dataset Ready!",
            description: `Your ${rowCount.toLocaleString()}-row dataset is ready for download!`,
          });
        })
        .catch((error) => {
          toast({
            title: "Generation Failed",
            description: error.message || "An error occurred during generation",
            variant: "destructive",
          });
        });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.detail || error.message || "Failed to create dataset",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
      setPendingJob(null);
      setAwaitingName(false);
    }
  };

  const confirmName = () => {
    if (!pendingJob) {
      return;
    }

    setIsGenerating(true);
    handleNameDialogOpenChange(false, { keepPending: true });
    executeGenerate(proposedName);
  };

  // Determine which config options to show based on selected type
  const showFinancialConfigs = selectedType === "bank-transactions" || selectedType === "credit-card";
  const showMarketConfigs = selectedType === "nse-market";

  return (
    <>
      <div className="space-y-8">
        {/* ========== SECTION 1: AI-Powered NLP Generation ========== */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6 border-2 border-primary/20"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-aurora-cyan to-aurora-purple flex items-center justify-center">
              <Wand2 className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h3 className="text-lg font-display font-semibold">AI-Powered Generation</h3>
              <p className="text-xs text-muted-foreground">
                Describe what you need in natural language—no manual configuration required
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <Textarea
              placeholder="E.g., Generate 50,000 credit card transactions with high fraud rate and weekend spikes..."
              value={nlpPrompt}
              onChange={(e) => setNlpPrompt(e.target.value)}
              className="min-h-[100px] bg-secondary/50 border-border resize-none"
            />
            <Button
              variant="hero"
              size="lg"
              onClick={handleNLPGenerate}
              disabled={isGenerating || awaitingName || !nlpPrompt.trim()}
              className="w-full"
            >
              {isGenerating ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  >
                    <Sparkles className="w-5 h-5" />
                  </motion.div>
                  Generating...
                </>
              ) : (
                <>
                  <Wand2 className="w-5 h-5" />
                  Generate with AI
                </>
              )}
            </Button>
          </div>
        </motion.div>

        <div className="flex items-center gap-4">
          <Separator className="flex-1" />
          <span className="text-sm text-muted-foreground font-medium">OR</span>
          <Separator className="flex-1" />
        </div>

        {/* ========== SECTION 2: Manual Configuration Generation ========== */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-6"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
              <Settings2 className="w-5 h-5 text-muted-foreground" />
            </div>
            <div>
              <h3 className="text-lg font-display font-semibold">Manual Configuration</h3>
              <p className="text-xs text-muted-foreground">
                Choose a type and fine-tune parameters with sliders
              </p>
            </div>
          </div>

          {/* Dataset Type Selection */}
          <div>
            <h4 className="text-base font-semibold mb-4">Select Dataset Type</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {datasetTypes.map((type, index) => (
                <DatasetTypeCard
                  key={type.id}
                  {...type}
                  selected={selectedType === type.id}
                  onClick={() => setSelectedType(type.id)}
                  delay={index * 0.1}
                />
              ))}
            </div>
          </div>

          {/* Configuration Sliders - Type Dependent */}
          {selectedType && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-6"
            >
              <h4 className="text-base font-semibold mb-6">
                Configure {selectedDatasetType?.title}
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Number of Rows - Always shown */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Number of Rows</Label>
                    <span className="text-sm font-medium text-primary">
                      {rows[0].toLocaleString()}
                    </span>
                  </div>
                  <Slider
                    value={rows}
                    onValueChange={setRows}
                    min={1000}
                    max={1000000}
                    step={1000}
                    className="[&_[role=slider]]:bg-primary [&_[role=slider]]:border-primary"
                  />
                </div>

                {/* Financial configs: Fraud Rate, Weekend Spike, Merchant Bias */}
                {showFinancialConfigs && (
                  <>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <Label>Fraud Rate (%)</Label>
                        <span className="text-sm font-medium text-aurora-magenta">
                          {fraudRate[0]}%
                        </span>
                      </div>
                      <Slider
                        value={fraudRate}
                        onValueChange={setFraudRate}
                        min={0}
                        max={50}
                        step={0.5}
                        className="[&_[role=slider]]:bg-aurora-magenta [&_[role=slider]]:border-aurora-magenta"
                      />
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <Label>Weekend Spike Multiplier</Label>
                        <span className="text-sm font-medium text-aurora-purple">
                          {weekendSpike[0]}x
                        </span>
                      </div>
                      <Slider
                        value={weekendSpike}
                        onValueChange={setWeekendSpike}
                        min={0.5}
                        max={3}
                        step={0.1}
                        className="[&_[role=slider]]:bg-aurora-purple [&_[role=slider]]:border-aurora-purple"
                      />
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <Label>Merchant Distribution Bias</Label>
                        <span className="text-sm font-medium text-aurora-cyan">
                          {(merchantBias[0] * 100).toFixed(0)}%
                        </span>
                      </div>
                      <Slider
                        value={merchantBias}
                        onValueChange={setMerchantBias}
                        min={0}
                        max={1}
                        step={0.05}
                        className="[&_[role=slider]]:bg-aurora-cyan [&_[role=slider]]:border-aurora-cyan"
                      />
                    </div>
                  </>
                )}

                {/* Market configs: Volatility */}
                {showMarketConfigs && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label>Volatility</Label>
                      <span className="text-sm font-medium text-aurora-cyan">
                        {volatility[0].toFixed(3)}
                      </span>
                    </div>
                    <Slider
                      value={volatility}
                      onValueChange={setVolatility}
                      min={0.001}
                      max={0.5}
                      step={0.001}
                      className="[&_[role=slider]]:bg-aurora-cyan [&_[role=slider]]:border-aurora-cyan"
                    />
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Manual Generate Button */}
          <Button
            variant="hero"
            size="xl"
            onClick={handleManualGenerate}
            disabled={isGenerating || awaitingName || !selectedType}
            className="w-full"
          >
            {isGenerating ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                >
                  <Sparkles className="w-5 h-5" />
                </motion.div>
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Generate Dataset
              </>
            )}
          </Button>
        </motion.div>
      </div>

      <Dialog open={isNameDialogOpen} onOpenChange={(open) => handleNameDialogOpenChange(open)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Name your dataset</DialogTitle>
            <DialogDescription>
              Give your dataset a descriptive name so you can recognize it once the export is ready.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="dataset-name">Dataset name</Label>
            <Input
              id="dataset-name"
              value={proposedName}
              onChange={(event) => setProposedName(event.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  confirmName();
                }
              }}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => handleNameDialogOpenChange(false)}
              disabled={isGenerating}
            >
              Cancel
            </Button>
            <Button variant="hero" onClick={confirmName} disabled={isGenerating}>
              Confirm & Generate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
