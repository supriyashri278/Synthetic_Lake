import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Database,
  TrendingUp,
  Download,
  AlertTriangle,
  ArrowUpRight,
  Clock,
  Trash2,
} from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatCard } from "@/components/dashboard/StatCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import { authService, type User } from "@/services/auth.service";
import {
  analyticsService,
  type AnalyticsOverview,
} from "@/services/analytics.service";
import { datasetService, type Dataset } from "@/services/dataset.service";
import {
  addToDeletedLibrary,
  DeletedDatasetRecord,
  getDeletedLibrary,
} from "@/lib/deletedLibrary";

const datasetTypeLabel: Record<Dataset["dataset_type"], string> = {
  bank: "Bank Transactions",
  credit_card: "Credit Card Transactions",
  nse: "NSE Market OHLCV",
  support: "Customer Support Logs",
  complaints: "Complaint Logs",
  email: "Ticket / Email Logs",
};

const datasetStatusLabel: Record<Dataset["status"], string> = {
  pending: "Queued",
  processing: "Processing",
  completed: "Completed",
  failed: "Failed",
};

const datasetStatusColor: Record<Dataset["status"], string> = {
  pending: "bg-amber-500/10 text-amber-500",
  processing: "bg-sky-500/10 text-sky-500",
  completed: "bg-emerald-500/10 text-emerald-500",
  failed: "bg-destructive/10 text-destructive",
};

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

export default function Dashboard() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [loadingDatasets, setLoadingDatasets] = useState(false);
  const [requiresAuth, setRequiresAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [deletedLibrary, setDeletedLibrary] = useState<DeletedDatasetRecord[]>([]);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const fetchOverview = async () => {
    try {
      const data = await analyticsService.getOverview();
      setOverview(data);
    } catch (error: any) {
      toast({
        title: "Unable to load analytics",
        description:
          error?.response?.data?.detail ||
          error?.message ||
          "Failed to load usage stats",
        variant: "destructive",
      });
      if (error?.response?.status === 401) {
        setRequiresAuth(true);
      }
    }
  };

  const fetchRecentDatasets = async () => {
    setLoadingDatasets(true);
    try {
      const response = await datasetService.listDatasets(1, 6);
      setDatasets(response.datasets);
    } catch (error: any) {
      toast({
        title: "Unable to load datasets",
        description:
          error?.response?.data?.detail ||
          error?.message ||
          "Failed to load recent datasets",
        variant: "destructive",
      });
      if (error?.response?.status === 401) {
        setRequiresAuth(true);
      }
    } finally {
      setLoadingDatasets(false);
    }
  };

  const handleDeleteDataset = async (dataset: Dataset) => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "You need to be signed in to delete datasets.",
        variant: "destructive",
      });
      return;
    }

    const confirmed = window.confirm(
      "This will delete the dataset and archive it in your deleted library. Continue?"
    );
    if (!confirmed) {
      return;
    }

    setDeletingId(dataset.id);
    try {
      await datasetService.deleteDataset(dataset.id);
      setDatasets((prev) => prev.filter((entry) => entry.id !== dataset.id));
      const record: DeletedDatasetRecord = {
        id: dataset.id,
        name: dataset.name,
        dataset_type: dataset.dataset_type,
        deleted_at: new Date().toISOString(),
      };
      addToDeletedLibrary(user.id, record);
      setDeletedLibrary((prev) => [record, ...prev.filter((item) => item.id !== dataset.id)]);
      toast({
        title: "Dataset deleted",
        description: "Moved to your deleted library for review.",
      });
    } catch (error: any) {
      toast({
        title: "Deletion failed",
        description:
          error?.response?.data?.detail ||
          error?.message ||
          "Could not delete the selected dataset",
        variant: "destructive",
      });
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    const initialize = async () => {
      const authenticated = authService.isAuthenticated();
      if (!authenticated) {
        setRequiresAuth(true);
        setOverview(null);
        setDatasets([]);
        setUser(null);
        setDeletedLibrary([]);
        return;
      }

      setRequiresAuth(false);
      try {
        const currentUser = await authService.getCurrentUser();
        setUser(currentUser);
        setDeletedLibrary(getDeletedLibrary(currentUser.id));
      } catch {
        setUser(null);
        setDeletedLibrary([]);
      }

      fetchOverview();
      fetchRecentDatasets();
    };

    initialize();
  }, []);

  const fraudValue = useMemo(
    () =>
      overview
        ? overview.avg_fraud_rate > 1
          ? `${overview.avg_fraud_rate.toFixed(2)}%`
          : `${(overview.avg_fraud_rate * 100).toFixed(2)}%`
        : "0%",
    [overview],
  );

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <motion.h1
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl font-display font-bold mb-2"
            >
              Welcome back,{" "}
              {user?.full_name || user?.email?.split("@")[0] || "SyntheticLake User"}
            </motion.h1>
            <p className="text-muted-foreground">
              Here's what's happening with your synthetic data
            </p>
          </div>
          <Link to="/dashboard/generate">
            <Button variant="hero">
              <Database className="w-4 h-4" />
              New Dataset
            </Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Rows Generated"
            value={
              overview
                ? overview.total_rows_generated.toLocaleString()
                : "0"
            }
            change={`Monthly: ${overview?.monthly_rows_used.toLocaleString() ?? "0"}`}
            changeType="positive"
            icon={Database}
            delay={0}
          />
          <StatCard
            title="Datasets Created"
            value={overview ? overview.total_datasets.toString() : "0"}
            change={`Completed: ${overview?.completed_datasets ?? "0"}`}
            changeType="positive"
            icon={TrendingUp}
            delay={0.1}
          />
          <StatCard
            title="Exports Downloaded"
            value={overview ? overview.completed_datasets.toString() : "0"}
            change={`Avg. rows ${overview?.monthly_rows_used.toLocaleString() ?? "0"}`}
            changeType="neutral"
            icon={Download}
            delay={0.2}
          />
          <StatCard
            title="Fraud Detections"
            value={fraudValue}
            change="Average across datasets"
            changeType="neutral"
            icon={AlertTriangle}
            iconColor="text-aurora-magenta"
            delay={0.3}
          />
        </div>

        {requiresAuth && (
          <div className="glass-card border border-border/60 bg-secondary/10 p-6 text-center">
            <h2 className="text-xl font-display font-semibold text-foreground">
              Sign in to unlock usage insights
            </h2>
            <p className="text-sm text-muted-foreground mb-4">
              Authenticate to generate datasets, view exports, and keep your analytics up to date.
            </p>
            <Link to="/login">
              <Button variant="hero">Sign In</Button>
            </Link>
          </div>
        )}

        {/* Recent Datasets */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card overflow-hidden"
        >
          <div className="p-6 border-b border-border flex items-center justify-between">
            <h2 className="text-xl font-display font-semibold">Recent Datasets</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={fetchRecentDatasets}
              disabled={loadingDatasets}
            >
              {loadingDatasets ? (
                <>
                  <Clock className="w-4 h-4 animate-spin" />
                  Refreshing
                </>
              ) : (
                <>
                  View All
                  <ArrowUpRight className="w-4 h-4 ml-1" />
                </>
              )}
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                    Name
                  </th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                    Type
                  </th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                    Rows
                  </th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                    Fraud
                  </th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                    Status
                  </th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                    Generated
                  </th>
                  <th className="text-right p-4 text-sm font-medium text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {requiresAuth ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="p-6 text-center text-sm text-muted-foreground"
                    >
                      Sign in to see your dataset history.
                    </td>
                  </tr>
                ) : datasets.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="p-6 text-center text-sm text-muted-foreground"
                    >
                      No recent datasets yet. Start one from the Generate page.
                    </td>
                  </tr>
                ) : (
                  datasets.map((dataset, index) => (
                    <motion.tr
                      key={dataset.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 + index * 0.05 }}
                      className="border-b border-border/50 hover:bg-secondary/30 transition-colors"
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-aurora-cyan/20 to-aurora-purple/20 flex items-center justify-center">
                            <Database className="w-5 h-5 text-primary" />
                          </div>
                          <span className="font-medium">
                            {dataset.name || `dataset-${dataset.id}`}
                          </span>
                        </div>
                      </td>
                      <td className="p-4 text-muted-foreground">
                        {datasetTypeLabel[dataset.dataset_type]}
                      </td>
                      <td className="p-4 font-mono text-sm">
                        {formatRows(dataset.rows)}
                      </td>
                      <td className="p-4">
                        <span className="text-sm text-muted-foreground">
                          {formatFraudRate(dataset.fraud_rate)}
                        </span>
                      </td>
                      <td className="p-4">
                        <Badge
                          className={`${datasetStatusColor[dataset.status]}`}
                        >
                          {datasetStatusLabel[dataset.status]}
                        </Badge>
                      </td>
                      <td className="p-4 text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          {dataset.completed_at
                            ? new Date(dataset.completed_at).toLocaleString()
                            : new Date(dataset.created_at).toLocaleString()}
                        </div>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="sm">
                            <Download className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={!user || deletingId === dataset.id}
                            onClick={() => handleDeleteDataset(dataset)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="glass-card p-6 glow-border"
          >
            <h3 className="font-display font-semibold mb-2">Generate with AI</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Describe your dataset in natural language and let AI configure it
            </p>
            <Link to="/dashboard/generate">
              <Button variant="outline" className="w-full">
                Try AI Generator
              </Button>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="glass-card p-6 glow-border"
          >
            <h3 className="font-display font-semibold mb-2">Run ML Analysis</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Apply fraud scoring and correlation analysis to your datasets
            </p>
            <Link to="/dashboard/ml">
              <Button variant="outline" className="w-full">
                Open ML Tools
              </Button>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="glass-card p-6 glow-border"
          >
            <h3 className="font-display font-semibold mb-2">Bulk Export</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Download multiple datasets as a packaged ZIP with scorecards
            </p>
            <Link to="/dashboard/exports">
              <Button variant="outline" className="w-full">
                Manage Exports
              </Button>
            </Link>
          </motion.div>
        </div>
      </div>
    </DashboardLayout>
  );
}
