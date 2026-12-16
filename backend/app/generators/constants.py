"""
Constants for data generation
Ported from Project_SDG notebook Cell 3
"""

# Global merchant categories and names
GLOBAL_MERCHANTS = {
    "food": ["McD", "Dominos", "CafeX", "FoodCourt"],
    "groceries": ["BigMart", "GroceryOne", "FruitBazaar"],
    "utilities": ["ElectricCo", "WaterCorp", "ISP"],
    "rent": ["RentToGo"],
    "electronics": ["ElectroShop", "MobileStore"],
    "luxury": ["DesignerBoutique"],
    "retail": ["RetailHub"],
    "travel": ["AirlineX", "HotelY"],
    "others": ["Misc1", "Misc2", "Misc3"]
}

# Starter templates
TEMPLATES = {
    "bank": [
        {
            "id": "bank_basic",
            "name": "Basic Salary + Expenses",
            "default_spec": {
                "dataset_type": "bank",
                "rows": 50000,
                "start_date": "2024-01-01",
                "end_date": "2024-12-31",
                "fraud_rate": 0.005,
                "channels": {"upi": 0.4, "card": 0.3, "neft": 0.3},
                "merchant_mix": {
                    "food": 0.25,
                    "groceries": 0.25,
                    "utilities": 0.2,
                    "rent": 0.1,
                    "others": 0.2
                },
                "anomalies": {"weekend_spike": False},
                "seed": 42
            }
        },
        {
            "id": "bank_retail_spike",
            "name": "Retail-Heavy Weekends",
            "default_spec": {
                "dataset_type": "bank",
                "rows": 75000,
                "fraud_rate": 0.01,
                "channels": {"upi": 0.55, "card": 0.25, "neft": 0.2},
                "merchant_mix": {
                    "food": 0.3,
                    "retail": 0.35,
                    "travel": 0.05,
                    "others": 0.3
                },
                "anomalies": {"weekend_spike": True},
                "seed": 9
            }
        }
    ],
    "credit_card": [
        {
            "id": "cc_fraud_low",
            "name": "Low Fraud (1%)",
            "default_spec": {
                "dataset_type": "credit_card",
                "rows": 60000,
                "fraud_rate": 0.01,
                "merchant_mix": {
                    "electronics": 0.2,
                    "luxury": 0.15,
                    "food": 0.25,
                    "travel": 0.1,
                    "others": 0.3
                },
                "seed": 17
            }
        }
    ],
    "nse": [
        {
            "id": "nse_1y_min",
            "name": "1-Year Minute OHLCV",
            "default_spec": {
                "dataset_type": "nse",
                "symbol": "SYNX",
                "rows": 98000,
                "start_date": "2024-01-01",
                "end_date": "2024-12-31",
                "volatility": 0.015,
                "seed": 7
            }
        }
    ]
}

