/**
 * Analytics Service
 * Handles analytics and usage statistics
 */
import api from '@/lib/api';

export interface AnalyticsOverview {
  total_rows_generated: number;
  monthly_rows_used: number;
  total_datasets: number;
  completed_datasets: number;
  avg_fraud_rate: number;
}

export interface UsageHistoryPoint {
  date: string;
  rows: number;
}

export interface UsageHistory {
  history: UsageHistoryPoint[];
}

class AnalyticsService {
  /**
   * Get analytics overview
   */
  async getOverview(): Promise<AnalyticsOverview> {
    const response = await api.get<AnalyticsOverview>('/analytics/overview');
    return response.data;
  }

  /**
   * Get usage history (last 30 days)
   */
  async getUsageHistory(): Promise<UsageHistory> {
    const response = await api.get<UsageHistory>('/analytics/usage-history');
    return response.data;
  }
}

export const analyticsService = new AnalyticsService();
export default analyticsService;

