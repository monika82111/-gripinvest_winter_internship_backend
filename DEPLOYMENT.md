# GRIP Invest - Deployment Guide

This guide covers deployment options for the GRIP Invest platform.

## 🐳 Docker Deployment

### Development Environment

```bash
# Quick start
./scripts/setup.sh

# Or manual setup
docker-compose up --build -d
```

### Production Environment

```bash
# Production deployment
docker-compose -f docker-compose.prod.yml up --build -d

# With environment variables
DB_PASSWORD=secure_password JWT_SECRET=your_jwt_secret docker-compose -f docker-compose.prod.yml up --build -d
```

## ☁️ Cloud Deployment

### AWS Deployment

#### Using AWS ECS

1. **Create ECS Cluster**

```bash
aws ecs create-cluster --cluster-name gripinvest-cluster
```

2. **Create Task Definition**

```json
{
  "family": "gripinvest-task",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "512",
  "memory": "1024",
  "executionRoleArn": "arn:aws:iam::account:role/ecsTaskExecutionRole",
  "containerDefinitions": [
    {
      "name": "backend",
      "image": "your-account.dkr.ecr.region.amazonaws.com/gripinvest-backend:latest",
      "portMappings": [{ "containerPort": 5000 }],
      "environment": [
        { "name": "NODE_ENV", "value": "production" },
        { "name": "DB_HOST", "value": "your-rds-endpoint" }
      ]
    }
  ]
}
```

3. **Create RDS Database**

```bash
aws rds create-db-instance \
  --db-instance-identifier gripinvest-db \
  --db-instance-class db.t3.micro \
  --engine mysql \
  --master-username admin \
  --master-user-password your-secure-password \
  --allocated-storage 20
```

#### Using AWS App Runner

1. **Create apprunner.yaml**

```yaml
version: 1.0
runtime: nodejs18
build:
  commands:
    build:
      - echo "Building application"
      - npm install
      - npm run build
run:
  runtime-version: 18
  command: npm start
  network:
    port: 5000
    env: PORT
  env:
    - name: NODE_ENV
      value: production
    - name: DB_HOST
      value: your-rds-endpoint
```

### Google Cloud Platform

#### Using Cloud Run

1. **Deploy Backend**

```bash
gcloud run deploy gripinvest-backend \
  --source ./backend \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars NODE_ENV=production,DB_HOST=your-cloud-sql-ip
```

2. **Deploy Frontend**

```bash
gcloud run deploy gripinvest-frontend \
  --source ./frontend \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

3. **Create Cloud SQL Instance**

```bash
gcloud sql instances create gripinvest-db \
  --database-version=MYSQL_8_0 \
  --tier=db-f1-micro \
  --region=us-central1
```

### Azure Deployment

#### Using Azure Container Instances

1. **Create Resource Group**

```bash
az group create --name gripinvest-rg --location eastus
```

2. **Deploy Backend**

```bash
az container create \
  --resource-group gripinvest-rg \
  --name gripinvest-backend \
  --image your-registry/gripinvest-backend:latest \
  --dns-name-label gripinvest-backend \
  --ports 5000 \
  --environment-variables NODE_ENV=production DB_HOST=your-mysql-server
```

3. **Create Azure Database for MySQL**

```bash
az mysql server create \
  --resource-group gripinvest-rg \
  --name gripinvest-mysql \
  --location eastus \
  --admin-user admin \
  --admin-password your-secure-password \
  --sku-name GP_Gen5_2
```

## 🚀 Kubernetes Deployment

### Create Kubernetes Manifests

#### namespace.yaml

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: gripinvest
```

#### configmap.yaml

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: gripinvest-config
  namespace: gripinvest
data:
  NODE_ENV: "production"
  DB_HOST: "mysql-service"
  DB_NAME: "gripinvest"
  JWT_SECRET: "your-jwt-secret"
```

#### secret.yaml

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: gripinvest-secrets
  namespace: gripinvest
type: Opaque
data:
  DB_PASSWORD: <base64-encoded-password>
  ADMIN_EMAIL: <base64-encoded-email>
```

#### mysql-deployment.yaml

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: mysql
  namespace: gripinvest
spec:
  replicas: 1
  selector:
    matchLabels:
      app: mysql
  template:
    metadata:
      labels:
        app: mysql
    spec:
      containers:
        - name: mysql
          image: mysql:8.0
          env:
            - name: MYSQL_ROOT_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: gripinvest-secrets
                  key: DB_PASSWORD
            - name: MYSQL_DATABASE
              value: "gripinvest"
          ports:
            - containerPort: 3306
          volumeMounts:
            - name: mysql-storage
              mountPath: /var/lib/mysql
      volumes:
        - name: mysql-storage
          persistentVolumeClaim:
            claimName: mysql-pvc
```

#### backend-deployment.yaml

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: backend
  namespace: gripinvest
spec:
  replicas: 3
  selector:
    matchLabels:
      app: backend
  template:
    metadata:
      labels:
        app: backend
    spec:
      containers:
        - name: backend
          image: your-registry/gripinvest-backend:latest
          ports:
            - containerPort: 5000
          envFrom:
            - configMapRef:
                name: gripinvest-config
            - secretRef:
                name: gripinvest-secrets
          livenessProbe:
            httpGet:
              path: /api/health
              port: 5000
            initialDelaySeconds: 30
            periodSeconds: 10
          readinessProbe:
            httpGet:
              path: /api/ready
              port: 5000
            initialDelaySeconds: 5
            periodSeconds: 5
```

#### frontend-deployment.yaml

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: frontend
  namespace: gripinvest
spec:
  replicas: 2
  selector:
    matchLabels:
      app: frontend
  template:
    metadata:
      labels:
        app: frontend
    spec:
      containers:
        - name: frontend
          image: your-registry/gripinvest-frontend:latest
          ports:
            - containerPort: 3000
          env:
            - name: REACT_APP_API_URL
              value: "http://backend-service:5000"
```

#### services.yaml

```yaml
apiVersion: v1
kind: Service
metadata:
  name: mysql-service
  namespace: gripinvest
spec:
  selector:
    app: mysql
  ports:
    - port: 3306
      targetPort: 3306
---
apiVersion: v1
kind: Service
metadata:
  name: backend-service
  namespace: gripinvest
spec:
  selector:
    app: backend
  ports:
    - port: 5000
      targetPort: 5000
---
apiVersion: v1
kind: Service
metadata:
  name: frontend-service
  namespace: gripinvest
spec:
  selector:
    app: frontend
  ports:
    - port: 3000
      targetPort: 3000
  type: LoadBalancer
```

### Deploy to Kubernetes

```bash
# Apply all manifests
kubectl apply -f namespace.yaml
kubectl apply -f configmap.yaml
kubectl apply -f secret.yaml
kubectl apply -f mysql-deployment.yaml
kubectl apply -f backend-deployment.yaml
kubectl apply -f frontend-deployment.yaml
kubectl apply -f services.yaml

# Check deployment status
kubectl get pods -n gripinvest
kubectl get services -n gripinvest
```

## 🔧 Environment Configuration

### Required Environment Variables

```bash
# Database
DB_HOST=your-database-host
DB_USER=your-database-user
DB_PASSWORD=your-secure-password
DB_NAME=gripinvest
DB_PORT=3306

# JWT
JWT_SECRET=your-super-secure-jwt-secret

# Application
NODE_ENV=production
LOG_LEVEL=info
ADMIN_EMAIL=admin@yourdomain.com

# Frontend
REACT_APP_API_URL=https://api.yourdomain.com
REACT_APP_ENV=production
```

### SSL/TLS Configuration

#### Using Let's Encrypt with Certbot

```bash
# Install Certbot
sudo apt-get install certbot

# Generate SSL certificate
sudo certbot certonly --standalone -d yourdomain.com

# Update nginx configuration
sudo nano /etc/nginx/sites-available/gripinvest
```

#### Nginx SSL Configuration

```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512;
    ssl_prefer_server_ciphers off;

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api/ {
        proxy_pass http://localhost:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## 📊 Monitoring & Logging

### Prometheus & Grafana Setup

```yaml
# prometheus-config.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: prometheus-config
data:
  prometheus.yml: |
    global:
      scrape_interval: 15s
    scrape_configs:
    - job_name: 'gripinvest-backend'
      static_configs:
      - targets: ['backend-service:5000']
      metrics_path: '/api/metrics'
```

### ELK Stack for Logging

```yaml
# elasticsearch-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: elasticsearch
spec:
  replicas: 1
  selector:
    matchLabels:
      app: elasticsearch
  template:
    metadata:
      labels:
        app: elasticsearch
    spec:
      containers:
        - name: elasticsearch
          image: elasticsearch:7.15.0
          env:
            - name: discovery.type
              value: single-node
          ports:
            - containerPort: 9200
```

## 🔒 Security Best Practices

### 1. Database Security

- Use strong passwords
- Enable SSL connections
- Restrict network access
- Regular security updates

### 2. Application Security

- Use environment variables for secrets
- Enable HTTPS
- Implement rate limiting
- Regular dependency updates

### 3. Infrastructure Security

- Use private networks
- Implement firewall rules
- Regular security scans
- Backup encryption

## 📈 Scaling Considerations

### Horizontal Scaling

- Load balancer configuration
- Database read replicas
- Redis clustering
- CDN for static assets

### Vertical Scaling

- Resource monitoring
- Auto-scaling policies
- Performance optimization
- Caching strategies

## 🚨 Disaster Recovery

### Backup Strategy

```bash
# Automated daily backups
0 2 * * * /path/to/scripts/backup.sh

# Database backup
mysqldump -h $DB_HOST -u $DB_USER -p$DB_PASSWORD $DB_NAME > backup_$(date +%Y%m%d).sql

# File system backup
tar -czf backup_$(date +%Y%m%d).tar.gz /path/to/application
```

### Recovery Procedures

1. Restore database from backup
2. Deploy application code
3. Verify service health
4. Update DNS if needed
5. Monitor for issues

## 📞 Support & Maintenance

### Health Monitoring

- Set up alerts for service downtime
- Monitor resource usage
- Track error rates
- Performance metrics

### Regular Maintenance

- Security updates
- Dependency updates
- Database optimization
- Log rotation

---

For additional support, refer to the main README.md or contact the development team.
