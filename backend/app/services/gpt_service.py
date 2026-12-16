"""
GPT Service for Natural Language Dataset Generation
Integrates Groq API (FREE & FAST!) for intelligent prompt parsing
"""
import json
import logging
from typing import Dict, Any, Optional
from groq import Groq
from app.core.config import settings

logger = logging.getLogger(__name__)


class GPTService:
    """Service for interacting with Groq AI models (FREE alternative to OpenAI)"""

    def __init__(self):
        self.client = None
        if settings.GROQ_API_KEY:
            self.client = Groq(api_key=settings.GROQ_API_KEY)
        self.model = settings.GROQ_MODEL
        self.max_tokens = settings.GROQ_MAX_TOKENS
        self.temperature = settings.GROQ_TEMPERATURE

    def is_available(self) -> bool:
        """Check if Groq service is configured and available"""
        return self.client is not None and bool(settings.GROQ_API_KEY)

    async def parse_prompt(
        self, 
        user_prompt: str,
        context: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Parse user's natural language prompt into dataset specification
        
        Args:
            user_prompt: Natural language description from user
            context: Optional context (user history, previous generations, etc.)
        
        Returns:
            Dict containing dataset_type, spec, and metadata
        """
        if not self.is_available():
            logger.warning("Groq service not configured, using fallback")
            return self._fallback_parse(user_prompt)

        try:
            system_prompt = self._build_system_prompt(context)
            
            # Groq API uses the same interface as OpenAI!
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                temperature=self.temperature,
                max_tokens=self.max_tokens,
                response_format={"type": "json_object"}
            )

            content = response.choices[0].message.content
            result = json.loads(content)
            
            # Validate and sanitize response
            validated = self._validate_response(result)
            
            logger.info(f"Groq parsed prompt successfully: {user_prompt[:50]}...")
            return validated

        except Exception as e:
            logger.error(f"Groq API error: {str(e)}")
            return self._fallback_parse(user_prompt)

    def _build_system_prompt(self, context: Optional[Dict[str, Any]]) -> str:
        """Build the system prompt for Groq"""
        base_prompt = """You are an expert synthetic data generation assistant for SyntheticLake.

Parse user requests and output ONLY valid JSON in this exact format:

{
  "dataset_type": "bank|credit_card|nse",
  "understanding": "brief explanation",
  "spec": {
    "rows": 10000,
    "fraud_rate": 0.05,
    "start_date": "2024-01-01",
    "end_date": "2024-12-31"
  },
  "suggestions": ["tip 1", "tip 2"],
  "confidence": "high|medium|low"
}

DATASET TYPES:
- bank: Banking transactions (UPI, NEFT, deposits, withdrawals)
- credit_card: Credit card purchases (merchants, international, fraud)
- nse: Stock market OHLCV time-series

PARAMETER RULES:
- Rows: Extract numbers (1000, 50k, 1 million)
- Fraud rate: "high"=15%, "medium"=5%, "low"=1%, or exact %
- Dates: Extract year/month or use 2024-01-01 to 2024-12-31
- Region: "Germany/EU"=SEPA, "India"=UPI, "US"=ACH

EXAMPLES:

User: "Generate 50,000 credit card transactions with high fraud"
Output:
{
  "dataset_type": "credit_card",
  "understanding": "50k credit card transactions with 15% fraud rate",
  "spec": {
    "rows": 50000,
    "fraud_rate": 0.15,
    "start_date": "2024-01-01",
    "end_date": "2024-12-31"
  },
  "suggestions": ["High fraud rate good for training edge cases"],
  "confidence": "high"
}

User: "1000 German bank transactions"
Output:
{
  "dataset_type": "bank",
  "understanding": "1000 German banking transactions for 2024",
  "spec": {
    "rows": 1000,
    "region": "Germany",
    "fraud_rate": 0.05,
    "start_date": "2024-01-01",
    "end_date": "2024-12-31"
  },
  "suggestions": ["Consider SEPA channels for German banks"],
  "confidence": "high"
}

User: "Stock data with high volatility"
Output:
{
  "dataset_type": "nse",
  "understanding": "Stock market time-series with high volatility",
  "spec": {
    "rows": 1000,
    "volatility": 0.05,
    "start_date": "2024-01-01",
    "end_date": "2024-12-31"
  },
  "suggestions": ["High volatility mimics crypto-like behavior"],
  "confidence": "high"
}

IMPORTANT:
- Always output valid JSON
- Include all required fields
- Set realistic defaults if unclear
- Confidence "low" if ambiguous"""

        if context:
            base_prompt += f"\n\nUSER CONTEXT: {json.dumps(context, indent=2)}"

        return base_prompt

    def _validate_response(self, response: Dict[str, Any]) -> Dict[str, Any]:
        """Validate and sanitize Groq response"""
        validated = {
            "dataset_type": response.get("dataset_type", "bank"),
            "understanding": response.get("understanding", ""),
            "spec": response.get("spec", {}),
            "suggestions": response.get("suggestions", []),
            "confidence": response.get("confidence", "medium"),
            "source": "groq"
        }

        # Ensure spec has required fields
        if "rows" not in validated["spec"]:
            validated["spec"]["rows"] = 10000
        
        if "start_date" not in validated["spec"]:
            validated["spec"]["start_date"] = "2024-01-01"
        
        if "end_date" not in validated["spec"]:
            validated["spec"]["end_date"] = "2024-12-31"

        # Sanitize values
        validated["spec"]["rows"] = min(max(int(validated["spec"]["rows"]), 100), 1000000)
        
        return validated

    def _fallback_parse(self, prompt: str) -> Dict[str, Any]:
        """Fallback parser when Groq is unavailable"""
        lower_prompt = prompt.lower()
        
        # Simple regex-based parsing
        dataset_type = "bank"
        if "credit" in lower_prompt or "card" in lower_prompt:
            dataset_type = "credit_card"
        elif "stock" in lower_prompt or "market" in lower_prompt or "nse" in lower_prompt:
            dataset_type = "nse"

        # Extract row count
        import re
        rows = 10000
        
        # Pattern 1: "50k", "50000", "50,000"
        row_match = re.search(r'(\d+(?:,\d+)?)\s*k(?:ey)?', lower_prompt)
        if row_match:
            rows = int(row_match.group(1).replace(',', '')) * 1000
        else:
            row_match = re.search(r'(\d+(?:,\d+)?)\s*(?:rows?|records?|transactions?)?', lower_prompt)
            if row_match:
                rows = int(row_match.group(1).replace(',', ''))

        # Extract fraud rate
        fraud_rate = 0.05
        if "high fraud" in lower_prompt:
            fraud_rate = 0.15
        elif "low fraud" in lower_prompt:
            fraud_rate = 0.01
        elif "no fraud" in lower_prompt:
            fraud_rate = 0.0

        return {
            "dataset_type": dataset_type,
            "understanding": "Parsed using regex fallback (Groq unavailable)",
            "spec": {
                "rows": rows,
                "fraud_rate": fraud_rate,
                "start_date": "2024-01-01",
                "end_date": "2024-12-31"
            },
            "suggestions": ["Groq AI integration available - add GROQ_API_KEY for better results"],
            "confidence": "low",
            "source": "fallback"
        }

    async def suggest_configuration(
        self, 
        use_case: str,
        dataset_type: str
    ) -> Dict[str, Any]:
        """
        Suggest optimal configuration based on use case
        
        Args:
            use_case: User's intended use case
            dataset_type: Type of dataset
        
        Returns:
            Suggested configuration parameters
        """
        if not self.is_available():
            return self._default_suggestions(dataset_type)

        try:
            prompt = f"""Suggest optimal configuration for this use case:

Use case: {use_case}
Dataset type: {dataset_type}

Provide JSON with:
{{
  "config": {{
    "rows": recommended_rows,
    "fraud_rate": recommended_rate,
    ... other params ...
  }},
  "reasoning": "why these settings",
  "alternatives": ["option 1", "option 2"]
}}"""

            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": "You are a data science expert. Output ONLY valid JSON."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.3,
                max_tokens=1000,
                response_format={"type": "json_object"}
            )

            return json.loads(response.choices[0].message.content)

        except Exception as e:
            logger.error(f"Error in suggest_configuration: {str(e)}")
            return self._default_suggestions(dataset_type)

    def _default_suggestions(self, dataset_type: str) -> Dict[str, Any]:
        """Default configuration suggestions"""
        configs = {
            "bank": {
                "config": {"rows": 15000, "fraud_rate": 0.03},
                "reasoning": "Balanced banking dataset for general use"
            },
            "credit_card": {
                "config": {"rows": 10000, "fraud_rate": 0.05},
                "reasoning": "Standard credit card dataset for fraud detection"
            },
            "nse": {
                "config": {"rows": 1000, "volatility": 0.015},
                "reasoning": "7 days of market data with moderate volatility"
            }
        }
        return configs.get(dataset_type, configs["bank"])


# Global instance
gpt_service = GPTService()
