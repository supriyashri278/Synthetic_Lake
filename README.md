# 🌊 SyntheticLake - AI-Powered Synthetic Data Generation Platform

A production-ready SaaS platform for generating privacy-safe synthetic financial data with ML-powered features.

## 🚀 Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **PostgreSQL** - Primary database
- **Redis** - Caching and job queue
- **Celery** - Async task processing
- **MinIO/S3** - Object storage
- **SQLAlchemy** - ORM with async support
- **Pydantic** - Data validation
- **JWT** - Authentication

### Frontend
- **React 18** + **TypeScript**
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **shadcn/ui** - UI components
- **Framer Motion** - Animations
- **TanStack Query** - Data fetching

### Data Generation
- **Pandas** + **NumPy** - Data manipulation
- **Scikit-learn** - ML algorithms
- **XGBoost** - Fraud scoring
- **SDV** (Synthetic Data Vault) - Copula-based generation
- **Matplotlib** + **Seaborn** - Visualizations

## 🔬 ML Research Track

The competition-focused research workflow and implementation status are documented in [`ML_RESEARCH/README.md`](ML_RESEARCH/README.md). The current backend supports seeded, feature-backed fraud scenario injection; SDV fitting and classifier training/evaluation are planned milestones and should not be considered implemented until their experiments and metrics are published.

## 📋 Features

✅ **Dataset Types**
- Bank Transactions
- Credit Card Transactions
- NSE Stock Market (OHLCV)
- Customer Support Logs
- Complaint Logs
- Email/Ticket Logs

✅ **Core Capabilities**
- Real-time dataset generation
- Background job processing
- Progress tracking
- Multiple export formats (CSV, Parquet, JSONL, ZIP)
- Quality scorecards
- Usage analytics
- Fraud injection with configurable rates

✅ **Authentication & Authorization**
- JWT-based authentication
- User registration and login
- Plan-based access control (Free, Pro, Business, Enterprise)
- Usage limits and quotas

✅ **Production Ready**
- Docker containerization
- Database migrations
- Health check endpoints
- Error tracking
- Async processing

## 🏗️ Project Structure

```
SyntheticLake/
├── backend/                 # Python FastAPI backend
│   ├── app/
│   │   ├── api/v1/         # REST API endpoints
│   │   ├── core/           # Config, security, dependencies
│   │   ├── db/             # Database models and connection
│   │   ├── generators/     # Data generation logic
│   │   ├── services/       # External services (S3, email)
│   │   ├── workers/        # Celery tasks
│   │   └── main.py         # FastAPI app
│   ├── Dockerfile
│   └── requirements.txt
│
├── src/                    # React frontend
│   ├── components/         # UI components
│   ├── pages/              # Page components
│   ├── services/           # API services
│   └── lib/                # Utilities
│
├── docker-compose.yml      # Development setup
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose
- Git

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd SyntheticLake
```

### 2. Create Environment File

```bash
cp .env.example .env
```

Edit `.env` and configure your settings (optional for local dev).

### 3. Start All Services

```bash
docker-compose up --build
```

This will start:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/api/docs
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379
- **MinIO Console**: http://localhost:9001

### 4. Access the Application

1. Open http://localhost:5173
2. Click "Get Started" or "Sign In"
3. Register a new account
4. Start generating datasets!

## 🧪 Test the API

### Register a User
```bash
curl -X POST http://localhost:8000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "full_name": "Test User"
  }'
```

### Login
```bash
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: multipart/form-data" \
  -F "username=test@example.com" \
  -F "password=password123"
```

### Generate Dataset
```bash
curl -X POST http://localhost:8000/api/v1/datasets/generate \
  -H "Authorization: Bearer <your-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "dataset_type": "bank",
    "spec": {
      "rows": 10000,
      "fraud_rate": 0.01,
      "start_date": "2024-01-01",
      "end_date": "2024-12-31"
    },
    "format": "csv"
  }'
```

## 📊 API Documentation

Interactive API documentation is available at:
- **Swagger UI**: http://localhost:8000/api/docs
- **ReDoc**: http://localhost:8000/api/redoc

## 🔧 Development

### Backend Development

```bash
# Enter backend container
docker-compose exec backend bash

# Run migrations (if needed)
alembic upgrade head

# Run tests
pytest

# Check logs
docker-compose logs -f backend
```

### Frontend Development

The frontend has hot-reloading enabled. Just edit files in `src/` and see changes instantly.

```bash
# Check frontend logs
docker-compose logs -f frontend

# Install new dependencies
docker-compose exec frontend npm install <package>
```

### Celery Worker

Monitor background jobs:

```bash
# Check worker logs
docker-compose logs -f celery_worker
```

## 🌐 Production Deployment

### Option 1: Railway (Recommended)

1. **Database**: Deploy PostgreSQL on Railway
2. **Redis**: Deploy Redis on Railway
3. **Backend**: Deploy from Git repository
4. **Frontend**: Deploy to Vercel/Netlify
5. **Storage**: Use AWS S3 or DigitalOcean Spaces

### Option 2: AWS

1. Use RDS for PostgreSQL
2. Use ElastiCache for Redis
3. Use ECS/Fargate for backend
4. Use S3 for storage
5. Use CloudFront + S3 for frontend

### Environment Variables for Production

```bash
ENVIRONMENT=production
DEBUG=false
DATABASE_URL=postgresql://user:pass@host:5432/db
REDIS_URL=redis://host:6379/0
JWT_SECRET=<generate-with-openssl-rand-hex-32>
S3_ENDPOINT=https://s3.amazonaws.com
S3_ACCESS_KEY=<your-key>
S3_SECRET_KEY=<your-secret>
STRIPE_SECRET_KEY=<your-stripe-key>
SENDGRID_API_KEY=<your-sendgrid-key>
```

## 📈 Usage Limits

| Plan | Monthly Rows | Max Per Dataset |
|------|--------------|-----------------|
| Free | 10,000 | 5,000 |
| Pro | 100,000 | 50,000 |
| Business | 1,000,000 | 500,000 |
| Enterprise | Unlimited | Unlimited |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📝 License

Proprietary - All rights reserved

## 🆘 Support

For issues and questions:
- **Email**: support@syntheticlake.com
- **Docs**: /api/docs
- **GitHub Issues**: Create an issue

## 🎯 Roadmap

- [ ] Stripe payment integration
- [ ] Email notifications
- [ ] Admin dashboard
- [ ] API key authentication
- [ ] Dataset versioning
- [ ] Scheduled generation jobs
- [ ] Custom templates
- [ ] Webhook notifications
- [ ] Team workspaces
- [ ] SSO integration

---

Built with ❤️ by the SyntheticLake Team

## Research extensions: statistical synthesis and fraud detection

SyntheticLake includes an experimental SDV Gaussian Copula workflow under
`ML_RESEARCH/synthetic_data` and an independently-seeded synthetic fraud
benchmark under `ML_RESEARCH/fraud_detection`. These are research utilities,
not production claims. Statistical similarity is not a privacy guarantee;
synthetic benchmark metrics are not real-world fraud performance. See the
module READMEs for setup, commands, outputs and limitations.
