/**
 * GPT Service
 * Handles AI-powered prompt parsing and configuration suggestions
 */
import api from "@/lib/api";

export interface GPTParseRequest {
  prompt: string;
  context?: Record<string, any>;
}

export interface GPTParseResponse {
  dataset_type: "bank" | "credit_card" | "nse";
  understanding: string;
  spec: Record<string, any>;
  suggestions: string[];
  confidence: "high" | "medium" | "low";
  source: "gpt" | "fallback";
}

export interface GPTSuggestRequest {
  use_case: string;
  dataset_type: "bank" | "credit_card" | "nse";
}

export interface GPTSuggestResponse {
  config: Record<string, any>;
  reasoning: string;
  alternatives?: string[];
}

export interface GPTStatusResponse {
  available: boolean;
  model?: string;
  message: string;
}

class GPTService {
  /**
   * Check if GPT service is available
   */
  async checkStatus(): Promise<GPTStatusResponse> {
    try {
      const response = await api.get<GPTStatusResponse>("/gpt/status");
      return response.data;
    } catch (error) {
      console.error("Failed to check GPT status:", error);
      return {
        available: false,
        message: "GPT service unavailable",
      };
    }
  }

  /**
   * Parse natural language prompt using GPT
   */
  async parsePrompt(request: GPTParseRequest): Promise<GPTParseResponse> {
    try {
      const response = await api.post<GPTParseResponse>("/gpt/parse-prompt", request);
      return response.data;
    } catch (error: any) {
      console.error("Failed to parse prompt:", error);
      throw new Error(
        error.response?.data?.detail || error.message || "Failed to parse prompt"
      );
    }
  }

  /**
   * Get AI-powered configuration suggestions
   */
  async suggestConfiguration(request: GPTSuggestRequest): Promise<GPTSuggestResponse> {
    try {
      const response = await api.post<GPTSuggestResponse>("/gpt/suggest-config", request);
      return response.data;
    } catch (error: any) {
      console.error("Failed to suggest configuration:", error);
      throw new Error(
        error.response?.data?.detail ||
          error.message ||
          "Failed to get suggestions"
      );
    }
  }

  /**
   * Enhanced prompt parsing with retry and fallback
   */
  async parseWithFallback(prompt: string): Promise<GPTParseResponse> {
    try {
      return await this.parsePrompt({ prompt });
    } catch (error) {
      console.warn("GPT parsing failed, using client-side fallback");
      return this.clientFallbackParse(prompt);
    }
  }

  /**
   * Client-side fallback parser
   */
  private clientFallbackParse(prompt: string): GPTParseResponse {
    const lower = prompt.toLowerCase();

    // Determine dataset type
    let dataset_type: "bank" | "credit_card" | "nse" = "bank";
    if (lower.includes("credit") || lower.includes("card")) {
      dataset_type = "credit_card";
    } else if (lower.includes("stock") || lower.includes("market") || lower.includes("nse")) {
      dataset_type = "nse";
    }

    // Extract row count
    let rows = 10000;
    const rowMatch = lower.match(/(\d+)\s*(?:k|thousand|rows?|records?)?/);
    if (rowMatch) {
      const num = parseInt(rowMatch[1]);
      if (lower.includes("k") || lower.includes("thousand")) {
        rows = num * 1000;
      } else {
        rows = num;
      }
    }

    return {
      dataset_type,
      understanding: "Parsed using basic text analysis (GPT unavailable)",
      spec: {
        rows,
        fraud_rate: 0.05,
        start_date: "2024-01-01",
        end_date: "2024-12-31",
      },
      suggestions: ["Consider enabling GPT for better understanding"],
      confidence: "low",
      source: "fallback",
    };
  }
}

export const gptService = new GPTService();
