import { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Download, Clock, Loader2, Trash2, Search, Filter } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { datasetService, type Dataset } from "@/services/dataset.service";
import { toast } from "@/hooks/use-toast";
import { authService, type User } from "@/services/auth.service";
import { addToDeletedLibrary, DeletedDatasetRecord, getDeletedLibrary } from "@/lib/deletedLibrary";

const statusLabel: Record<Dataset["status"], string> = {
  pending: "Queued",
  processing: "Processing",
  completed: "Completed",
  failed: "Failed",
};

const typeLabel: Record<Dataset["dataset_type"], string> = {
  bank: "Bank Transactions",
  credit_card: "Credit Card Transactions",
  nse: "NSE Market OHLCV",
  support: "Customer Support Logs",
  complaints: "Complaint Logs",
  email: "Ticket / Email Logs",
};

const statusColor: Record<Dataset["status"], string> = {
  pending: "bg-amber-500/10 text-amber-500",
  processing: "bg-sky-500/10 text-sky-500",
  completed: "bg-emerald-500/10 text-emerald-500",
  failed: "bg-destructive/10 text-destructive",
};

export default function Exports() {
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [requiresAuth, setRequiresAuth] = useState(true);
  const [deletedLibrary, setDeletedLibrary] = useState<DeletedDatasetRecord[]>([]);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  
  // Filter and search states
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  // Filtered datasets
  const filteredDatasets = useMemo(() => {
    return datasets.filter((dataset) => {
      // Search filter
      const matchesSearch =
        !searchQuery ||
        (dataset.name && dataset.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
        `dataset-${dataset.id}`.toLowerCase().includes(searchQuery.toLowerCase());

      // Status filter
      const matchesStatus = statusFilter === "all" || dataset.status === statusFilter;

      // Type filter
      const matchesType = typeFilter === "all" || dataset.dataset_type === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [datasets, searchQuery, statusFilter, typeFilter]);

  const loadDatasets = async () => {
    setIsLoading(true);
    try {
      const response = await datasetService.listDatasets();
      setDatasets(response.datasets);
    } catch (error: any) {
      toast({
        title: "Failed to load exports",
        description:
          error?.response?.data?.detail || error?.message || "Unable to fetch datasets",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = async (dataset: Dataset) => {
    if (dataset.status !== "completed") {
      return;
    }

    setDownloadingId(dataset.id);
    try {
      const extension = (dataset.format || "csv").replace(/^\./, "");
      const baseName = dataset.name || `dataset-${dataset.id}`;
      const filename = baseName.endsWith(`.${extension}`)
        ? baseName
        : `${baseName}.${extension}`;
      await datasetService.downloadDataset(dataset.id, filename);

      toast({
        title: "Download started",
        description: dataset.name
          ? `Downloading ${dataset.name}`
          : "Your dataset is ready for download",
      });
    } catch (error: any) {
      toast({
        title: "Download failed",
        description:
          error?.response?.data?.detail || error?.message || "Unable to download dataset",
        variant: "destructive",
      });
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDeleteDataset = async (dataset: Dataset) => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Log in before deleting datasets.",
        variant: "destructive",
      });
      return;
    }

    const confirmed = window.confirm(
      "Delete this dataset and archive a copy in your deleted library?"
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
      setDeletedLibrary((prev) => [record, ...prev.filter((entry) => entry.id !== dataset.id)]);
      toast({
        title: "Dataset deleted",
        description: "Moved to your deleted library.",
      });
    } catch (error: any) {
      toast({
        title: "Deletion failed",
        description:
          error?.response?.data?.detail ||
          error?.message ||
          "Could not delete dataset",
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

      loadDatasets();
    };

    initialize();
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-3xl font-display font-bold mb-2">Exports</h1>
            <p className="text-muted-foreground">
              Download datasets you generated or view their status.
            </p>
          </motion.div>
          <Button variant="hero" onClick={loadDatasets} disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Refreshing...
              </>
            ) : (
              "Refresh"
            )}
          </Button>
        </div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6"
        >
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search datasets by name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="bank">Bank Transactions</SelectItem>
                <SelectItem value="credit_card">Credit Card</SelectItem>
                <SelectItem value="nse">NSE Market</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </motion.div>

        {/* Recent exports */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card overflow-hidden"
        >
          <div className="p-6 border-b border-border flex items-center justify-between">
            <h2 className="text-xl font-display font-semibold">Dataset Exports</h2>
            <p className="text-sm text-muted-foreground">
              Showing {filteredDatasets.length} of {datasets.length} datasets
            </p>
          </div>
          {isLoading ? (
            <div className="p-6 text-center text-sm text-muted-foreground">
              Loading datasets...
            </div>
          ) : requiresAuth ? (
            <div className="p-6 text-center text-sm text-muted-foreground">
              Sign in to see exports and manage your datasets.
            </div>
          ) : datasets.length === 0 ? (
            <div className="p-6 text-center text-sm text-muted-foreground">
              No datasets yet. Generate one on the&nbsp;
              <span className="text-primary font-semibold">Generate Data</span> page.
            </div>
          ) : filteredDatasets.length === 0 ? (
            <div className="p-6 text-center text-sm text-muted-foreground">
              No datasets match your filters. Try adjusting the search or filter criteria.
            </div>
          ) : (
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
                  {filteredDatasets.map((dataset) => (
                    <tr
                      key={dataset.id}
                      className="border-b border-border/50 hover:bg-secondary/30 transition-colors"
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-aurora-cyan/20 to-aurora-purple/20 flex items-center justify-center">
                            <Download className="w-5 h-5 text-primary" />
                          </div>
                          <span className="font-medium">
                            {dataset.name || `dataset-${dataset.id}`}
                          </span>
                        </div>
                      </td>
                      <td className="p-4 text-muted-foreground">
                        {typeLabel[dataset.dataset_type]}
                      </td>
                      <td className="p-4 font-mono text-sm">
                        {dataset.rows ? dataset.rows.toLocaleString() : "--"}
                      </td>
                      <td className="p-4">
                        <Badge className={`${statusColor[dataset.status]}`}>
                          {statusLabel[dataset.status]}
                        </Badge>
                      </td>
                      <td className="p-4 text-muted-foreground">
                        {dataset.completed_at
                          ? new Date(dataset.completed_at).toLocaleString()
                          : new Date(dataset.created_at).toLocaleString()}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={
                              dataset.status !== "completed" ||
                              downloadingId === dataset.id
                            }
                            onClick={() => handleDownload(dataset)}
                          >
                            {downloadingId === dataset.id ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Downloading...
                              </>
                            ) : (
                              <>
                                <Download className="w-4 h-4 mr-2" />
                                Download
                              </>
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={!user || deletingId === dataset.id}
                            onClick={() => handleDeleteDataset(dataset)}
                          >
                            {deletingId === dataset.id ? (
                              "Deleting..."
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
        {deletedLibrary.length > 0 && (
          <section className="glass-card border border-border/60 p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-foreground">Deleted library</h3>
              <Badge>{deletedLibrary.length} stored</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Deleted datasets stay archived for quick recovery if needed.
            </p>
            <div className="space-y-2">
              {deletedLibrary.slice(0, 2).map((entry) => (
                <div key={`exports-deleted-${entry.id}`} className="flex items-center justify-between rounded-lg border border-border/60 bg-secondary/10 px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold">{entry.name || `dataset-${entry.id}`}</p>
                    <p className="text-xs text-muted-foreground">
                      {entry.dataset_type} · Deleted {new Date(entry.deleted_at).toLocaleString()}
                    </p>
                  </div>
                  <Badge variant="secondary">Archived</Badge>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </DashboardLayout>
  );
}
