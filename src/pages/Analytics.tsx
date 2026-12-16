import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart3,
  TrendingUp,
  PieChart as PieChartIcon,
  Activity,
  Calendar,
  ArrowUpRight,
  AlertTriangle,
  DollarSign,
  Target,
  Zap,
  Clock,
  Database,
  TrendingDown,
  Shield,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart as ReBarChart,
  Bar,
  Cell,
  PieChart as RePieChart,
  Pie,
  Tooltip,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Legend,
  Area,
  AreaChart,
  ScatterChart,
  Scatter,
  ComposedChart,
} from "recharts";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatCard } from "@/components/dashboard/StatCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { datasetService, type Dataset } from "@/services/dataset.service";
import { authService } from "@/services/auth.service";
import { Link } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const CHART_COLORS = ["#34d399", "#60a5fa", "#f472b6", "#fbbf24", "#a855f7", "#06b6d4", "#f97316"];

const getDatasetLabel = (dataset: Dataset) =>
  dataset.name ? `${dataset.name}` : `dataset-${dataset.id}`;

const formatRows = (value?: number | null) =>
  value !== undefined && value !== null ? value.toLocaleString() : "--";

const formatFraudRate = (value?: number | null) => {
  if (value === null || value === undefined) {
    return "N/A";
  }

  if (value > 1) {
    return `${value.toFixed(2)}%`;
  }

  return `${(value * 100).toFixed(2)}%`;
};

const formatDuration = (start?: string, end?: string) => {
  if (!start || !end) {
    return "N/A";
  }
  const startTs = new Date(start).getTime();
  const endTs = new Date(end).getTime();
  if (isNaN(startTs) || isNaN(endTs)) {
    return "N/A";
  }
  const delta = Math.max(0, endTs - startTs);
  const seconds = Math.round(delta / 1000);
  if (seconds < 60) {
    return `${seconds}s`;
  }
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;
  return `${minutes}m ${remaining}s`;
};

export default function Analytics() {
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [requiresAuth, setRequiresAuth] = useState(() => !authService.isAuthenticated());

  const selectedDataset = useMemo(() => {
    if (selectedId) {
      return datasets.find((d) => d.id === selectedId) ?? datasets[0];
    }
    return datasets[0];
  }, [datasets, selectedId]);

  const scorecard = selectedDataset?.scorecard as Record<string, any> | null;
  const requestedRows = scorecard?.requested_rows ?? selectedDataset?.rows ?? 0;
  const actualRows = scorecard?.actual_rows ?? selectedDataset?.rows ?? 0;
  const fraudRate = scorecard?.fraud_rate_actual ?? selectedDataset?.fraud_rate ?? 0;
  const generationTime = formatDuration(
    selectedDataset?.created_at,
    selectedDataset?.completed_at ?? selectedDataset?.created_at,
  );

  const dataQuality = requestedRows
    ? Math.min(100, Math.round((actualRows / requestedRows) * 100))
    : 100;

  const datasetType = selectedDataset?.dataset_type || "bank";
  const isFinancial = datasetType === "bank" || datasetType === "credit_card";
  const isMarket = datasetType === "nse";

  // Financial Analytics Data
  const merchantDistributionData = useMemo(() => {
    if (!scorecard?.merchant_distribution) {
      return [];
    }

    return Object.entries(scorecard.merchant_distribution as Record<string, number>)
      .map(([label, ratio]) => ({
        label: label.charAt(0).toUpperCase() + label.slice(1),
        value: Number((ratio * 100).toFixed(1)),
        count: Math.round(actualRows * ratio),
      }))
      .sort((a, b) => b.value - a.value);
  }, [scorecard, actualRows]);

  const channelDistributionData = useMemo(() => {
    if (!scorecard?.channel_distribution) {
      return [];
    }

    return Object.entries(scorecard.channel_distribution as Record<string, number>)
      .map(([label, ratio]) => ({
        label: label.toUpperCase(),
        value: Number((ratio * 100).toFixed(1)),
        count: Math.round(actualRows * ratio),
      }))
      .sort((a, b) => b.value - a.value);
  }, [scorecard, actualRows]);

  const fraudAnalysisData = useMemo(() => {
    const requested = (scorecard?.fraud_rate_requested ?? 0) * 100;
    const actual = (scorecard?.fraud_rate_actual ?? 0) * 100;

    if (requested === 0 && actual === 0) {
      return [];
    }

    const fraudCount = scorecard?.fraud_rows ?? 0;
    const cleanCount = actualRows - fraudCount;

    return [
      { category: "Legitimate", count: cleanCount, percentage: ((cleanCount / actualRows) * 100).toFixed(1) },
      { category: "Fraudulent", count: fraudCount, percentage: ((fraudCount / actualRows) * 100).toFixed(1) },
    ];
  }, [scorecard, actualRows]);

  const amountStatsData = useMemo(() => {
    const stats = scorecard?.amount_stats;
    if (!stats) return [];

    return [
      { metric: "Min", value: stats.min ?? 0 },
      { metric: "Q1", value: ((stats.min ?? 0) + (stats.median ?? 0)) / 2 },
      { metric: "Median", value: stats.median ?? 0 },
      { metric: "Mean", value: stats.mean ?? 0 },
      { metric: "Q3", value: ((stats.median ?? 0) + (stats.max ?? 0)) / 2 },
      { metric: "Max", value: stats.max ?? 0 },
    ];
  }, [scorecard]);

  // Market Analytics Data (for NSE)
  const marketVolatility = useMemo(() => {
    if (!isMarket) return null;
    // Calculate from spec or scorecard if available
    const volatility = selectedDataset?.spec?.volatility || 0.015;
    return (volatility * 100).toFixed(2);
  }, [isMarket, selectedDataset]);

  const timeRangeInfo = useMemo(() => {
    const timeRange = scorecard?.time_range;
    if (!timeRange) return null;

    return {
      start: new Date(timeRange.start).toLocaleDateString(),
      end: new Date(timeRange.end).toLocaleDateString(),
      span: timeRange.span_days,
    };
  }, [scorecard]);

  // Key insights
  const insights = useMemo(() => {
    const result: { type: "success" | "warning" | "info"; title: string; description: string }[] = [];

    if (isFinancial) {
      // Fraud accuracy
      const requestedFraud = (scorecard?.fraud_rate_requested ?? 0) * 100;
      const actualFraud = (scorecard?.fraud_rate_actual ?? 0) * 100;
      const fraudDiff = Math.abs(requestedFraud - actualFraud);

      if (fraudDiff < 0.5) {
        result.push({
          type: "success",
          title: "High Fraud Accuracy",
          description: `Fraud rate deviation is only ${fraudDiff.toFixed(2)}% from target`,
        });
      } else if (fraudDiff > 2) {
        result.push({
          type: "warning",
          title: "Fraud Rate Variance",
          description: `Actual fraud rate differs by ${fraudDiff.toFixed(2)}% from requested`,
        });
      }

      // Merchant distribution
      if (merchantDistributionData.length > 0) {
        const topMerchant = merchantDistributionData[0];
        result.push({
          type: "info",
          title: "Dominant Category",
          description: `${topMerchant.label} represents ${topMerchant.value}% of transactions`,
        });
      }

      // Amount analysis
      const amountStats = scorecard?.amount_stats;
      if (amountStats) {
        const avgAmount = amountStats.mean;
        if (avgAmount > 5000) {
          result.push({
            type: "info",
            title: "High-Value Transactions",
            description: `Average transaction amount: $${avgAmount.toFixed(2)}`,
          });
        }
      }
    }

    if (isMarket) {
      result.push({
        type: "info",
        title: "Market Data Generated",
        description: `${actualRows.toLocaleString()} OHLCV records with ${marketVolatility}% volatility`,
      });

      if (timeRangeInfo) {
        result.push({
          type: "success",
          title: "Time Coverage",
          description: `${timeRangeInfo.span} days from ${timeRangeInfo.start} to ${timeRangeInfo.end}`,
        });
      }
    }

    // Data quality
    if (dataQuality === 100) {
      result.push({
        type: "success",
        title: "Perfect Data Quality",
        description: "All requested rows generated successfully",
      });
    } else if (dataQuality < 95) {
      result.push({
        type: "warning",
        title: "Data Quality Issue",
        description: `Only ${dataQuality}% of requested rows were generated`,
      });
    }

    return result;
  }, [
    isFinancial,
    isMarket,
    scorecard,
    merchantDistributionData,
    dataQuality,
    actualRows,
    marketVolatility,
    timeRangeInfo,
  ]);

  const loadDatasets = async () => {
    setLoading(true);
    try {
      const response = await datasetService.listDatasets(1, 20);
      const completedDatasets = response.datasets.filter((d) => d.status === "completed");
      setDatasets(completedDatasets);
      if (!selectedId && completedDatasets.length > 0) {
        setSelectedId(completedDatasets[0].id);
      }
    } catch (error: any) {
      toast({
        title: "Unable to load datasets",
        description:
          error?.response?.data?.detail ||
          error?.message ||
          "Failed to fetch datasets for analytics",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const authenticated = authService.isAuthenticated();
    if (!authenticated) {
      setRequiresAuth(true);
      return;
    }

    setRequiresAuth(false);
    loadDatasets();
  }, []);

  if (requiresAuth) {
    return (
      <DashboardLayout>
        <div className="glass-card border border-border/60 bg-secondary/10 p-6 text-center">
          <h1 className="text-3xl font-display font-bold text-foreground mb-2">
            Sign in to view analytics
          </h1>
          <p className="text-sm text-muted-foreground mb-6">
            Log into SyntheticLake to unlock dataset insights and export histories.
          </p>
          <Link to="/login">
            <Button variant="hero">Sign In</Button>
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  if (datasets.length === 0 && !loading) {
    return (
      <DashboardLayout>
        <div className="glass-card border border-border/60 bg-secondary/10 p-6 text-center">
          <Database className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
          <h2 className="text-2xl font-display font-bold mb-2">No Datasets Available</h2>
          <p className="text-muted-foreground mb-6">
            Generate your first dataset to view analytics and insights
          </p>
          <Link to="/dashboard/generate">
            <Button variant="hero">Generate Dataset</Button>
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-6"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-display font-bold mb-2">Analytics Dashboard</h1>
              <p className="text-muted-foreground">
                Deep insights and statistical analysis of your synthetic data
              </p>
            </div>
            <div className="flex items-center gap-3">
              <select
                className="rounded-xl border border-border bg-secondary px-4 py-2 text-sm text-foreground"
                value={selectedDataset ? selectedDataset.id : ""}
                onChange={(event) => setSelectedId(Number(event.target.value))}
                disabled={loading || datasets.length === 0}
              >
                {datasets.map((dataset) => (
                  <option key={dataset.id} value={dataset.id}>
                    {getDatasetLabel(dataset)} ({dataset.dataset_type})
                  </option>
                ))}
              </select>
              <Button variant="ghost" size="sm" disabled={loading} onClick={loadDatasets}>
                Refresh
                <ArrowUpRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>

          {/* Dataset Type Badge */}
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="capitalize">
              {datasetType === "credit_card" ? "Credit Card" : datasetType === "nse" ? "NSE Market" : datasetType}
            </Badge>
            <Badge variant={selectedDataset?.status === "completed" ? "default" : "secondary"}>
              {selectedDataset?.status}
            </Badge>
          </div>
        </motion.div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Records"
            value={formatRows(actualRows)}
            change={`${dataQuality}% of requested`}
            changeType={dataQuality === 100 ? "positive" : "neutral"}
            icon={Database}
            iconColor="text-aurora-cyan"
            delay={0}
          />

          {isFinancial && (
            <>
              <StatCard
                title="Fraud Rate"
                value={formatFraudRate(fraudRate)}
                change={`${scorecard?.fraud_rows ?? 0} fraudulent transactions`}
                changeType="neutral"
                icon={Shield}
                iconColor="text-destructive"
                delay={0.1}
              />
              <StatCard
                title="Avg Transaction"
                value={`$${(scorecard?.amount_stats?.mean ?? 0).toFixed(2)}`}
                change={`Range: $${scorecard?.amount_stats?.min ?? 0} - $${scorecard?.amount_stats?.max ?? 0}`}
                changeType="neutral"
                icon={DollarSign}
                iconColor="text-aurora-yellow"
                delay={0.2}
              />
              <StatCard
                title="Merchant Categories"
                value={merchantDistributionData.length.toString()}
                change={`${channelDistributionData.length} payment channels`}
                changeType="positive"
                icon={Target}
                iconColor="text-aurora-purple"
                delay={0.3}
              />
            </>
          )}

          {isMarket && (
            <>
              <StatCard
                title="Volatility"
                value={`${marketVolatility}%`}
                change="Price fluctuation rate"
                changeType="neutral"
                icon={Activity}
                iconColor="text-aurora-magenta"
                delay={0.1}
              />
              <StatCard
                title="Time Coverage"
                value={`${timeRangeInfo?.span ?? 0} days`}
                change={`${timeRangeInfo?.start} - ${timeRangeInfo?.end}`}
                changeType="positive"
                icon={Calendar}
                iconColor="text-aurora-blue"
                delay={0.2}
              />
              <StatCard
                title="Generation Time"
                value={generationTime}
                change="Processing duration"
                changeType="neutral"
                icon={Zap}
                iconColor="text-aurora-yellow"
                delay={0.3}
              />
            </>
          )}
        </div>

        {/* Insights Panel */}
        {insights.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="glass-card p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-aurora-cyan/20 to-aurora-purple/20 flex items-center justify-center">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-display font-semibold">Key Insights</h3>
                <p className="text-sm text-muted-foreground">Automated analysis results</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {insights.map((insight, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className={`p-4 rounded-lg border ${
                    insight.type === "success"
                      ? "border-emerald-500/30 bg-emerald-500/5"
                      : insight.type === "warning"
                      ? "border-amber-500/30 bg-amber-500/5"
                      : "border-blue-500/30 bg-blue-500/5"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {insight.type === "success" && (
                      <TrendingUp className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                    )}
                    {insight.type === "warning" && (
                      <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                    )}
                    {insight.type === "info" && (
                      <Activity className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                    )}
                    <div>
                      <h4 className="font-semibold text-sm mb-1">{insight.title}</h4>
                      <p className="text-xs text-muted-foreground">{insight.description}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Visualization Tabs */}
        <Tabs defaultValue="distribution" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="distribution">Distribution</TabsTrigger>
            <TabsTrigger value="patterns">Patterns</TabsTrigger>
            <TabsTrigger value="quality">Quality</TabsTrigger>
          </TabsList>

          <TabsContent value="distribution" className="space-y-6 mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Merchant Distribution */}
              {isFinancial && merchantDistributionData.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass-card p-6"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-aurora-cyan/20 to-aurora-purple/20 flex items-center justify-center">
                      <BarChart3 className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-display font-semibold">Merchant Categories</h3>
                      <p className="text-sm text-muted-foreground">Transaction distribution by category</p>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={280}>
                    <ReBarChart data={merchantDistributionData} margin={{ left: -10, right: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} stroke="#666" />
                      <XAxis dataKey="label" tick={{ fontSize: 12 }} stroke="#888" />
                      <YAxis tickFormatter={(value) => `${value}%`} stroke="#888" />
                      <Tooltip
                        formatter={(value: number, name: string, props: any) => [
                          `${value}% (${props.payload.count.toLocaleString()} txns)`,
                          "Share",
                        ]}
                        contentStyle={{
                          backgroundColor: "rgba(0, 0, 0, 0.8)",
                          border: "1px solid #333",
                          borderRadius: "8px",
                        }}
                      />
                      <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                        {merchantDistributionData.map((entry, index) => (
                          <Cell key={entry.label} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                        ))}
                      </Bar>
                    </ReBarChart>
                  </ResponsiveContainer>
                </motion.div>
              )}

              {/* Channel Distribution */}
              {isFinancial && channelDistributionData.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass-card p-6"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-aurora-cyan/20 to-aurora-blue/20 flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-aurora-cyan" />
                    </div>
                    <div>
                      <h3 className="font-display font-semibold">Payment Channels</h3>
                      <p className="text-sm text-muted-foreground">Distribution by payment method</p>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={280}>
                    <RePieChart>
                      <Pie
                        data={channelDistributionData}
                        dataKey="value"
                        nameKey="label"
                        cx="50%"
                        cy="50%"
                        outerRadius={90}
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {channelDistributionData.map((entry, index) => (
                          <Cell key={entry.label} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: number, name: string, props: any) => [
                          `${value}% (${props.payload.count.toLocaleString()} txns)`,
                          "Share",
                        ]}
                        contentStyle={{
                          backgroundColor: "rgba(0, 0, 0, 0.8)",
                          border: "1px solid #333",
                          borderRadius: "8px",
                        }}
                      />
                    </RePieChart>
                  </ResponsiveContainer>
                </motion.div>
              )}

              {/* Amount Distribution */}
              {isFinancial && amountStatsData.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass-card p-6"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-aurora-yellow/20 to-aurora-orange/20 flex items-center justify-center">
                      <DollarSign className="w-5 h-5 text-aurora-yellow" />
                    </div>
                    <div>
                      <h3 className="font-display font-semibold">Amount Statistics</h3>
                      <p className="text-sm text-muted-foreground">Transaction value distribution</p>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={280}>
                    <AreaChart data={amountStatsData} margin={{ left: -10, right: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} stroke="#666" />
                      <XAxis dataKey="metric" stroke="#888" />
                      <YAxis tickFormatter={(value) => `$${value}`} stroke="#888" />
                      <Tooltip
                        formatter={(value: number) => [`$${value.toFixed(2)}`, "Amount"]}
                        contentStyle={{
                          backgroundColor: "rgba(0, 0, 0, 0.8)",
                          border: "1px solid #333",
                          borderRadius: "8px",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="value"
                        stroke="#fbbf24"
                        fill="url(#colorAmount)"
                        strokeWidth={2}
                      />
                      <defs>
                        <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#fbbf24" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#fbbf24" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                    </AreaChart>
                  </ResponsiveContainer>
                </motion.div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="patterns" className="space-y-6 mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Fraud Analysis */}
              {isFinancial && fraudAnalysisData.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass-card p-6"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-destructive/20 to-aurora-magenta/20 flex items-center justify-center">
                      <Shield className="w-5 h-5 text-destructive" />
                    </div>
                    <div>
                      <h3 className="font-display font-semibold">Fraud Detection Analysis</h3>
                      <p className="text-sm text-muted-foreground">Legitimate vs fraudulent transactions</p>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={280}>
                    <RePieChart>
                      <Pie
                        data={fraudAnalysisData}
                        dataKey="count"
                        nameKey="category"
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        labelLine={true}
                        label={({ name, percentage }) => `${name}: ${percentage}%`}
                      >
                        {fraudAnalysisData.map((entry, index) => (
                          <Cell
                            key={entry.category}
                            fill={entry.category === "Fraudulent" ? "#ef4444" : "#34d399"}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: number) => [value.toLocaleString(), "Transactions"]}
                        contentStyle={{
                          backgroundColor: "rgba(0, 0, 0, 0.8)",
                          border: "1px solid #333",
                          borderRadius: "8px",
                        }}
                      />
                    </RePieChart>
                  </ResponsiveContainer>
                  <div className="mt-4 pt-4 border-t border-border space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Requested Fraud Rate:</span>
                      <span className="font-semibold">
                        {((scorecard?.fraud_rate_requested ?? 0) * 100).toFixed(2)}%
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Actual Fraud Rate:</span>
                      <span className="font-semibold">
                        {((scorecard?.fraud_rate_actual ?? 0) * 100).toFixed(2)}%
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Accuracy:</span>
                      <Badge variant="default">
                        {(
                          100 -
                          Math.abs(
                            ((scorecard?.fraud_rate_requested ?? 0) - (scorecard?.fraud_rate_actual ?? 0)) * 100,
                          )
                        ).toFixed(1)}
                        %
                      </Badge>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Temporal Patterns Placeholder */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-6"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-aurora-purple/20 to-aurora-magenta/20 flex items-center justify-center">
                    <Clock className="w-5 h-5 text-aurora-purple" />
                  </div>
                  <div>
                    <h3 className="font-display font-semibold">Temporal Patterns</h3>
                    <p className="text-sm text-muted-foreground">Transaction timing analysis</p>
                  </div>
                </div>
                <div className="h-64 flex flex-col items-center justify-center border border-dashed border-border rounded-lg">
                  <Activity className="w-12 h-12 text-muted-foreground mb-3" />
                  <p className="text-muted-foreground text-sm">Time-series analysis available in next update</p>
                  <p className="text-xs text-muted-foreground mt-2">
                    Dataset: {timeRangeInfo?.start} to {timeRangeInfo?.end}
                  </p>
                </div>
              </motion.div>
            </div>
          </TabsContent>

          <TabsContent value="quality" className="space-y-6 mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Data Quality Metrics */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-6"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500/20 to-aurora-cyan/20 flex items-center justify-center">
                    <Target className="w-5 h-5 text-emerald-500" />
                  </div>
                  <div>
                    <h3 className="font-display font-semibold">Data Quality Score</h3>
                    <p className="text-sm text-muted-foreground">Generation accuracy metrics</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm text-muted-foreground">Row Completeness</span>
                      <span className="text-sm font-semibold">{dataQuality}%</span>
                    </div>
                    <div className="w-full bg-secondary rounded-full h-3">
                      <div
                        className="bg-gradient-to-r from-emerald-500 to-aurora-cyan h-3 rounded-full transition-all"
                        style={{ width: `${dataQuality}%` }}
                      />
                    </div>
                  </div>

                  {isFinancial && (
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm text-muted-foreground">Fraud Accuracy</span>
                        <span className="text-sm font-semibold">
                          {(
                            100 -
                            Math.abs(
                              ((scorecard?.fraud_rate_requested ?? 0) - (scorecard?.fraud_rate_actual ?? 0)) * 100,
                            )
                          ).toFixed(1)}
                          %
                        </span>
                      </div>
                      <div className="w-full bg-secondary rounded-full h-3">
                        <div
                          className="bg-gradient-to-r from-aurora-magenta to-destructive h-3 rounded-full transition-all"
                          style={{
                            width: `${(
                              100 -
                              Math.abs(
                                ((scorecard?.fraud_rate_requested ?? 0) - (scorecard?.fraud_rate_actual ?? 0)) * 100,
                              )
                            ).toFixed(1)}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="pt-4 border-t border-border space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Total Columns</span>
                      <span className="text-sm font-semibold">{scorecard?.columns?.length ?? "--"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Requested Rows</span>
                      <span className="text-sm font-semibold">{formatRows(requestedRows)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Actual Rows</span>
                      <span className="text-sm font-semibold">{formatRows(actualRows)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Generation Time</span>
                      <span className="text-sm font-semibold">{generationTime}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Integrity Hash</span>
                      <Badge variant="outline" className="font-mono text-xs">
                        {scorecard?.integrity_hash ?? "N/A"}
                      </Badge>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Dataset Metadata */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-6"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-aurora-blue/20 to-aurora-purple/20 flex items-center justify-center">
                    <Database className="w-5 h-5 text-aurora-blue" />
                  </div>
                  <div>
                    <h3 className="font-display font-semibold">Dataset Metadata</h3>
                    <p className="text-sm text-muted-foreground">Configuration and specifications</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Dataset Type</span>
                    <Badge variant="outline" className="capitalize">
                      {datasetType === "credit_card"
                        ? "Credit Card"
                        : datasetType === "nse"
                        ? "NSE Market"
                        : datasetType}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Format</span>
                    <Badge variant="secondary">CSV</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Status</span>
                    <Badge variant={selectedDataset?.status === "completed" ? "default" : "secondary"}>
                      {selectedDataset?.status}
                    </Badge>
                  </div>
                  {timeRangeInfo && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Time Range</span>
                        <span className="text-sm font-semibold">{timeRangeInfo.span} days</span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        <div>Start: {timeRangeInfo.start}</div>
                        <div>End: {timeRangeInfo.end}</div>
                      </div>
                    </>
                  )}
                  {scorecard?.columns && (
                    <div className="pt-4 border-t border-border">
                      <h4 className="text-sm font-semibold mb-2">Column Schema</h4>
                      <div className="flex flex-wrap gap-2">
                        {scorecard.columns.slice(0, 8).map((col: string) => (
                          <Badge key={col} variant="secondary" className="text-xs">
                            {col}
                          </Badge>
                        ))}
                        {scorecard.columns.length > 8 && (
                          <Badge variant="secondary" className="text-xs">
                            +{scorecard.columns.length - 8} more
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
