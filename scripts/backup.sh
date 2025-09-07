#!/bin/bash

# GRIP Invest Backup Script
# Backup database and important files

set -e

BACKUP_DIR="./backups"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="gripinvest_backup_${TIMESTAMP}"

echo "💾 Creating GRIP Invest Backup..."
echo "Timestamp: ${TIMESTAMP}"

# Create backup directory
mkdir -p "${BACKUP_DIR}"

# Check if database is running
if ! docker-compose ps db | grep -q "Up"; then
    echo "❌ Database is not running. Please start services first."
    exit 1
fi

# Create database backup
echo "📊 Backing up database..."
docker-compose exec -T db mysqldump -u root -proot gripinvest > "${BACKUP_DIR}/${BACKUP_FILE}.sql"

# Create archive with important files
echo "📁 Creating archive..."
tar -czf "${BACKUP_DIR}/${BACKUP_FILE}.tar.gz" \
    --exclude=node_modules \
    --exclude=.git \
    --exclude=logs \
    --exclude=backups \
    --exclude=.env \
    .

echo "✅ Backup completed!"
echo ""
echo "📋 Backup files created:"
echo "   Database: ${BACKUP_DIR}/${BACKUP_FILE}.sql"
echo "   Archive:  ${BACKUP_DIR}/${BACKUP_FILE}.tar.gz"
echo ""
echo "💡 To restore database:"
echo "   docker-compose exec -T db mysql -u root -proot gripinvest < ${BACKUP_DIR}/${BACKUP_FILE}.sql"
