/**
 * Dataset Service
 * Handles dataset generation, listing, and downloads
 */
import api from '@/lib/api';

export interface Dataset {
  id: number;
  name: string | null;
  dataset_type: 'bank' | 'credit_card' | 'nse' | 'support' | 'complaints' | 'email';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  rows: number | null;
  file_size: number | null;
  fraud_rate: number | null;
  scorecard: Record<string, any> | null;
  created_at: string;
  completed_at: string | null;
  error_message: string | null;
  format: 'csv' | 'parquet' | 'jsonl' | 'zip';
}

export interface DatasetListResponse {
  total: number;
  datasets: Dataset[];
  page: number;
  page_size: number;
}

export interface DatasetCreateRequest {
  dataset_type: 'bank' | 'credit_card' | 'nse' | 'support' | 'complaints' | 'email';
  spec: Record<string, any>;
  name?: string;
  format?: 'csv' | 'parquet' | 'jsonl' | 'zip';
}

export interface DatasetStatus {
  id: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  error_message: string | null;
}

export interface DownloadURL {
  url: string;
  expires_in: number;
}

class DatasetService {
  /**
   * Create a new dataset generation job
   */
  async generateDataset(request: DatasetCreateRequest): Promise<Dataset> {
    const response = await api.post<Dataset>('/datasets/generate', request);
    return response.data;
  }

  /**
   * Get list of user's datasets
   */
  async listDatasets(
    page: number = 1,
    pageSize: number = 20,
    statusFilter?: string
  ): Promise<DatasetListResponse> {
    const params: Record<string, any> = {
      page,
      page_size: pageSize,
    };
    
    if (statusFilter) {
      params.status_filter = statusFilter;
    }

    const response = await api.get<DatasetListResponse>('/datasets', { params });
    return response.data;
  }

  /**
   * Get dataset by ID
   */
  async getDataset(id: number): Promise<Dataset> {
    const response = await api.get<Dataset>(`/datasets/${id}`);
    return response.data;
  }

  /**
   * Get dataset generation status
   */
  async getDatasetStatus(id: number): Promise<DatasetStatus> {
    const response = await api.get<DatasetStatus>(`/datasets/${id}/status`);
    return response.data;
  }

  /**
   * Get download URL for completed dataset
   */
  async getDownloadURL(id: number): Promise<DownloadURL> {
    const response = await api.get<DownloadURL>(`/datasets/${id}/download`);
    return response.data;
  }

  /**
   * Download dataset through API proxy
   */
  async downloadDataset(id: number, filename: string): Promise<void> {
    const response = await api.get<Blob>(`/datasets/${id}/download`, {
      responseType: "blob",
    });

    const blobUrl = window.URL.createObjectURL(response.data);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(blobUrl);
  }

  /**
   * Delete a dataset
   */
  async deleteDataset(id: number): Promise<void> {
    await api.delete(`/datasets/${id}`);
  }

  /**
   * Poll dataset status until completion
   */
  async pollDatasetStatus(
    id: number,
    onProgress?: (progress: number) => void,
    intervalMs: number = 2000
  ): Promise<Dataset> {
    return new Promise((resolve, reject) => {
      const interval = setInterval(async () => {
        try {
          const status = await this.getDatasetStatus(id);
          
          if (onProgress) {
            onProgress(status.progress);
          }

          if (status.status === 'completed') {
            clearInterval(interval);
            const dataset = await this.getDataset(id);
            resolve(dataset);
          } else if (status.status === 'failed') {
            clearInterval(interval);
            reject(new Error(status.error_message || 'Generation failed'));
          }
        } catch (error) {
          clearInterval(interval);
          reject(error);
        }
      }, intervalMs);
    });
  }
}

export const datasetService = new DatasetService();
export default datasetService;

