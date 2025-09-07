#!/bin/bash

# GRIP Invest Logs Script
# View logs for all services

echo "📋 GRIP Invest Service Logs"
echo "=========================="

# Check if services are running
if ! docker-compose ps | grep -q "Up"; then
    echo "❌ No services are running. Start services first with: ./scripts/start.sh"
    exit 1
fi

echo ""
echo "Available services:"
echo "1. All services"
echo "2. Backend only"
echo "3. Frontend only"
echo "4. Database only"
echo "5. Redis only"
echo ""

read -p "Select option (1-5): " choice

case $choice in
    1)
        echo "📋 Viewing logs for all services..."
        docker-compose logs -f
        ;;
    2)
        echo "📋 Viewing backend logs..."
        docker-compose logs -f backend
        ;;
    3)
        echo "📋 Viewing frontend logs..."
        docker-compose logs -f frontend
        ;;
    4)
        echo "📋 Viewing database logs..."
        docker-compose logs -f db
        ;;
    5)
        echo "📋 Viewing Redis logs..."
        docker-compose logs -f redis
        ;;
    *)
        echo "❌ Invalid option. Please select 1-5."
        exit 1
        ;;
esac
