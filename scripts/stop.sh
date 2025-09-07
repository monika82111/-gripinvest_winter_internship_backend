#!/bin/bash

# GRIP Invest Stop Script
# Stop all services and clean up

echo "🛑 Stopping GRIP Invest Services..."

# Stop and remove containers
docker-compose down

echo "🧹 Cleaning up..."

# Remove unused images (optional)
read -p "Remove unused Docker images? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    docker image prune -f
fi

# Remove unused volumes (optional)
read -p "Remove unused Docker volumes? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    docker volume prune -f
fi

echo "✅ Services stopped and cleaned up!"
