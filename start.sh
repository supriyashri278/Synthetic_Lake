#!/bin/bash

# SyntheticLake Startup Script
# This script starts all services using Docker Compose

set -e

echo "🌊 Starting SyntheticLake..."
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker and try again."
    exit 1
fi

# Check if .env exists, if not create from example
if [ ! -f .env ]; then
    echo "📝 Creating .env file from .env.example..."
    cp .env.example .env
    echo "⚠️  Please edit .env file with your configuration before proceeding."
    echo "   Press Enter to continue with default values, or Ctrl+C to exit and configure."
    read
fi

# Build and start services
echo "🐳 Building and starting Docker containers..."
echo ""
docker-compose up --build -d

echo ""
echo "⏳ Waiting for services to be ready..."
sleep 10

# Check service health
echo ""
echo "🏥 Checking service health..."
echo ""

# Check backend
if curl -sf http://localhost:8000/health > /dev/null 2>&1; then
    echo "✅ Backend API is running"
else
    echo "⚠️  Backend API is starting... (may take a few more seconds)"
fi

# Check frontend
if curl -sf http://localhost:5173 > /dev/null 2>&1; then
    echo "✅ Frontend is running"
else
    echo "⚠️  Frontend is starting... (may take a few more seconds)"
fi

# Check database
if docker-compose ps postgres | grep -q "Up"; then
    echo "✅ PostgreSQL is running"
else
    echo "❌ PostgreSQL failed to start"
fi

# Check redis
if docker-compose ps redis | grep -q "Up"; then
    echo "✅ Redis is running"
else
    echo "❌ Redis failed to start"
fi

# Check MinIO
if docker-compose ps minio | grep -q "Up"; then
    echo "✅ MinIO is running"
else
    echo "❌ MinIO failed to start"
fi

echo ""
echo "🎉 SyntheticLake is starting!"
echo ""
echo "📍 Access the application:"
echo "   Frontend:    http://localhost:5173"
echo "   Backend API: http://localhost:8000"
echo "   API Docs:    http://localhost:8000/api/docs"
echo "   MinIO Console: http://localhost:9001 (minioadmin/minioadmin)"
echo ""
echo "📊 View logs:"
echo "   All services:    docker-compose logs -f"
echo "   Backend only:    docker-compose logs -f backend"
echo "   Frontend only:   docker-compose logs -f frontend"
echo "   Worker only:     docker-compose logs -f celery_worker"
echo ""
echo "🛑 Stop services:"
echo "   docker-compose down"
echo ""
echo "💡 First time setup:"
echo "   1. Open http://localhost:5173"
echo "   2. Click 'Get Started' or 'Sign In'"
echo "   3. Register a new account"
echo "   4. Start generating datasets!"
echo ""

