# 🚀 Production Deployment Guide

This guide covers deploying SyntheticLake to production environments.

## 🎯 Prerequisites

- Domain name
- SSL certificate (or use Let's Encrypt)
- Cloud provider account (AWS, GCP, Railway, etc.)
- Stripe account (for payments)
- SendGrid account (for emails)

## 📋 Architecture Overview

```
┌─────────────┐      ┌──────────────┐      ┌───────────┐
│   Vercel    │      │   Railway    │      │    AWS    │
│  (Frontend) │─────▶│  (Backend)   │─────▶│   S3      │
│             │      │  + Celery    │      │ (Storage) │
└─────────────┘      └──────────────┘      └───────────┘
                            │
                     ┌──────┴──────┐
                     │             │
              ┌──────▼────┐  ┌─────▼─────┐
              │PostgreSQL │  │   Redis   │
              │(Railway)  │  │(Railway)  │
              └───────────┘  └───────────┘
```

## 🔧 Option 1: Railway (Recommended for MVP)

### Why Railway?
- ✅ Easiest deployment
- ✅ Built-in PostgreSQL and Redis
- ✅ Automatic SSL
- ✅ Good free tier
- ✅ Great for MVP/testing

### Steps:

#### 1. Deploy Database

```bash
# Railway will provision PostgreSQL automatically
# Get connection string from Railway dashboard
```

#### 2. Deploy Redis

```bash
# Railway will provision Redis automatically
# Get connection string from Railway dashboard
```

#### 3. Deploy Backend

```bash
# In Railway:
# 1. New Project → Deploy from GitHub
# 2. Select your repository
# 3. Set root directory to /backend
# 4. Add environment variables (see below)
```

**Environment Variables for Backend:**
```
ENVIRONMENT=production
DEBUG=false
DATABASE_URL=<railway-postgres-url>
REDIS_URL=<railway-redis-url>
JWT_SECRET=<generate-with-openssl-rand-hex-32>
S3_ENDPOINT=https://s3.amazonaws.com
S3_ACCESS_KEY=<aws-access-key>
S3_SECRET_KEY=<aws-secret-key>
S3_BUCKET=syntheticlake-production
S3_USE_SSL=true
STRIPE_SECRET_KEY=<stripe-secret>
STRIPE_WEBHOOK_SECRET=<stripe-webhook-secret>
SENDGRID_API_KEY=<sendgrid-api-key>
FROM_EMAIL=noreply@yourdomain.com
FRONTEND_URL=https://yourdomain.com
```

#### 4. Deploy Celery Worker

```bash
# In Railway:
# 1. New Service → Deploy from GitHub (same repo)
# 2. Set root directory to /backend
# 3. Override start command: celery -A app.workers.celery_app worker --loglevel=info
# 4. Add same environment variables as backend
```

#### 5. Deploy Frontend to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd /path/to/SyntheticLake
vercel

# Add environment variable
# VITE_API_URL=https://your-backend.railway.app
```

### Total Cost (Estimate)
- Railway: $5-20/month (hobby plan)
- Vercel: Free (hobby) or $20/month (pro)
- AWS S3: ~$1-5/month
- **Total: $6-45/month**

---

## 🔧 Option 2: AWS (Production Scale)

### Why AWS?
- ✅ Enterprise-grade
- ✅ Highly scalable
- ✅ Full control
- ✅ Best for production

### Architecture:

```
Application Load Balancer
          │
    ┌─────┴─────┐
    │           │
 ECS Task    ECS Task
(Backend)   (Worker)
    │           │
    └─────┬─────┘
          │
    ┌─────┴─────┐
    │           │
   RDS        ElastiCache
(Postgres)    (Redis)
```

### Steps:

#### 1. Setup VPC and Networking
```bash
# Create VPC with public and private subnets
# Setup security groups
# Configure NAT Gateway
```

#### 2. Deploy Database (RDS)
```bash
# PostgreSQL 15
# Instance type: db.t3.micro (start)
# Multi-AZ for production
# Enable automatic backups
```

#### 3. Deploy Redis (ElastiCache)
```bash
# Redis 7.x
# Node type: cache.t3.micro (start)
# Enable encryption
```

#### 4. Deploy Backend (ECS Fargate)

**Dockerfile (Production):**
```dockerfile
FROM python:3.11-slim as builder
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

FROM python:3.11-slim
WORKDIR /app
COPY --from=builder /usr/local/lib/python3.11/site-packages /usr/local/lib/python3.11/site-packages
COPY . .
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "4"]
```

**Task Definition:**
- CPU: 1024 (1 vCPU)
- Memory: 2048 MB
- Desired count: 2 (for HA)

#### 5. Deploy Worker (ECS Fargate)
- Same image as backend
- Override command: `celery -A app.workers.celery_app worker`
- Desired count: 2

#### 6. Setup S3
```bash
# Create bucket
aws s3 mb s3://syntheticlake-production

# Enable versioning
aws s3api put-bucket-versioning \
  --bucket syntheticlake-production \
  --versioning-configuration Status=Enabled

# Setup CORS
aws s3api put-bucket-cors \
  --bucket syntheticlake-production \
  --cors-configuration file://cors.json
```

#### 7. Setup CloudFront (Frontend)
- Origin: S3 bucket
- SSL: ACM certificate
- Custom domain

#### 8. Setup ALB
- Listeners: HTTP (redirect to HTTPS), HTTPS
- Target groups: Backend ECS service
- Health checks: /health endpoint

### Total Cost (Estimate)
- RDS: $15-50/month
- ElastiCache: $15-30/month
- ECS: $30-60/month
- ALB: $20/month
- S3: $5-10/month
- CloudFront: $5-15/month
- **Total: $90-185/month**

---

## 🔧 Option 3: DigitalOcean (Balance)

### Why DigitalOcean?
- ✅ Good balance of simplicity and power
- ✅ Predictable pricing
- ✅ Easy to manage
- ✅ Great documentation

### Components:
- **App Platform**: Backend + Worker (container deployment)
- **Managed PostgreSQL**: Database
- **Managed Redis**: Cache
- **Spaces**: S3-compatible storage
- **CDN**: Frontend hosting

### Total Cost (Estimate)
- App Platform: $12-24/month
- PostgreSQL: $15/month
- Redis: $15/month
- Spaces: $5/month
- **Total: $47-59/month**

---

## 🔐 Security Checklist

- [ ] SSL/TLS enabled
- [ ] JWT secret is strong and unique
- [ ] Database credentials are secure
- [ ] S3 bucket is private (not public)
- [ ] CORS is properly configured
- [ ] Rate limiting is enabled
- [ ] API keys are stored securely
- [ ] Logs don't contain sensitive data
- [ ] Environment variables are encrypted
- [ ] Security headers are set

---

## 📊 Monitoring Setup

### Application Monitoring
```bash
# Add to backend environment
SENTRY_DSN=<your-sentry-dsn>
```

### Infrastructure Monitoring
- **Uptime**: Better Uptime, UptimeRobot
- **Logs**: LogTail, Papertrail, DataDog
- **Metrics**: DataDog, New Relic

---

## 🎯 Post-Deployment

### 1. Verify Health
```bash
curl https://api.yourdomain.com/health
```

### 2. Create Admin User
```bash
# SSH into backend container
# Run Python script to create admin
```

### 3. Test Key Flows
- [ ] User registration
- [ ] Login
- [ ] Dataset generation
- [ ] Download
- [ ] Payment (if enabled)

### 4. Setup Monitoring Alerts
- API response time > 2s
- Error rate > 1%
- Database connections > 80%
- Disk usage > 80%
- Failed jobs > 5/hour

---

## 🚨 Troubleshooting

### Backend not starting?
```bash
# Check logs
railway logs --service backend

# Check environment variables
railway env --service backend

# Restart
railway restart --service backend
```

### Database connection issues?
```bash
# Verify DATABASE_URL format
# Should be: postgresql://user:pass@host:5432/db
# For Railway, use the internal URL

# Test connection
psql $DATABASE_URL
```

### Celery worker not processing?
```bash
# Check Redis connection
redis-cli -u $REDIS_URL ping

# Check worker logs
railway logs --service celery-worker

# Restart worker
railway restart --service celery-worker
```

---

## 📈 Scaling Guide

### Horizontal Scaling
```bash
# Scale backend (Railway)
railway up --service backend --replicas 3

# Scale workers
railway up --service celery-worker --replicas 2
```

### Vertical Scaling
```bash
# Increase instance size
# Railway: Change plan in dashboard
# AWS: Update task definition
```

### Database Scaling
```bash
# Add read replicas
# Enable connection pooling (PgBouncer)
# Add indexes for common queries
```

---

## 💰 Cost Optimization

1. **Use reserved instances** (AWS): Save 40-60%
2. **Enable auto-scaling**: Scale down during off-hours
3. **Use S3 lifecycle policies**: Move old files to Glacier
4. **Optimize images**: Use CDN, compress assets
5. **Cache aggressively**: Redis for frequent queries
6. **Monitor usage**: Set up billing alerts

---

## 🎉 You're Live!

After deployment, your SyntheticLake instance will be accessible at:
- **Frontend**: https://yourdomain.com
- **API**: https://api.yourdomain.com
- **Docs**: https://api.yourdomain.com/api/docs

Start generating synthetic data at scale! 🚀

