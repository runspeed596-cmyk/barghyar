# Complete Deployment Guide - Debian 13 (Bookworm)

This guide provides a **comprehensive zero-to-production deployment** of the **Electrical Engineering Marketplace** (Next.js + Spring Boot + PostgreSQL) on a Debian 13 VPS.

---

## 📋 Table of Contents

1. [Server Information](#server-information)
2. [Initial Server Setup](#step-1-initial-server-setup)
3. [Security Hardening](#step-2-security-hardening)
4. [Install Required Software](#step-3-install-required-software)
5. [Upload Project Files](#step-4-upload-project-files)
6. [Configure Environment Variables](#step-5-configure-environment-variables)
7. [Build and Deploy with Docker](#step-6-build-and-deploy-with-docker)
8. [Setup Nginx Reverse Proxy](#step-7-setup-nginx-reverse-proxy)
9. [SSL Certificate (HTTPS)](#step-8-ssl-certificate-https)
10. [Firewall Configuration](#step-9-firewall-configuration)
11. [Monitoring & Maintenance](#step-10-monitoring--maintenance)
12. [Troubleshooting](#troubleshooting)

---

## Server Information

| Property | Value |
|----------|-------|
| **IP Address** | `185.239.3.185` |
| **Operating System** | Debian 13 (Bookworm) |
| **User** | `root` |
| **SSH Port** | `22` (default) |
| **Project Directory** | `/root/barghyar` |

---

## Step 1: Initial Server Setup

### 1.1 Connect to Your Server

From your local machine (Windows PowerShell or Terminal):

```bash
ssh root@185.239.3.185
```

If you're prompted about the host fingerprint, type `yes` to continue.

### 1.2 Update the System

Always start with a fully updated system:

```bash
apt update && apt upgrade -y
```

### 1.3 Set Correct Timezone

Set your server timezone (adjust to your region):

```bash
timedatectl set-timezone Asia/Tehran
```

Verify:
```bash
timedatectl
```

### 1.4 Enable Swap Memory (Critical for Low-RAM Servers)

Building Docker images requires significant RAM. If your VPS has less than 4GB RAM, **you must enable swap** to prevent the server from freezing.

**Create 4GB Swap Space:**

```bash
# Check if swap already exists
free -h

# If no swap, create one:
fallocate -l 4G /swapfile
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile

# Make it permanent (persists after reboot)
echo '/swapfile none swap sw 0 0' >> /etc/fstab

# Optimize swap usage (reduce swappiness for better performance)
echo 'vm.swappiness=10' >> /etc/sysctl.conf
sysctl -p
```

Verify swap is active:
```bash
free -h
```

Expected output should show swap space.

### 1.5 Set Hostname (Optional but Recommended)

```bash
hostnamectl set-hostname barghyar-server
echo "185.239.3.185 barghyar-server" >> /etc/hosts
```

---

## Step 2: Security Hardening

### 2.1 Create a Non-Root User (Recommended for Production)

Running everything as root is risky. Create a dedicated user:

```bash
# Create user with home directory
adduser deploy

# Add user to sudo group
usermod -aG sudo deploy

# Switch to new user to test
su - deploy
sudo whoami  # Should output: root

# Exit back to root for now
exit
```

### 2.2 Secure SSH Configuration

Edit SSH configuration:

```bash
nano /etc/ssh/sshd_config
```

Make these changes (find and modify existing lines):

```
# Disable root login via password (enable key-based only)
PermitRootLogin prohibit-password

# Disable empty passwords
PermitEmptyPasswords no

# Optional: Change default SSH port (uncomment and change)
# Port 2222

# Limit authentication attempts
MaxAuthTries 3
```

Apply changes:

```bash
systemctl restart sshd
```

### 2.3 Setup SSH Key Authentication (Highly Recommended)

On your **local Windows machine**, generate SSH keys if you don't have them:

```powershell
ssh-keygen -t ed25519 -C "your-email@example.com"
```

Copy your public key to the server:

```powershell
type $env:USERPROFILE\.ssh\id_ed25519.pub | ssh root@185.239.3.185 "mkdir -p ~/.ssh && cat >> ~/.ssh/authorized_keys"
```

Test login without password:
```powershell
ssh root@185.239.3.185
```

---

## Step 3: Install Required Software

### 3.1 Install Essential Packages

```bash
apt install -y \
    ca-certificates \
    curl \
    gnupg \
    lsb-release \
    git \
    htop \
    nano \
    net-tools
```

### 3.2 Install Docker on Debian 13

**Install GPG (Required on Minimal Installations):**

```bash
apt install -y gnupg curl ca-certificates
```

**Add Docker's Official GPG Key:**

```bash
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/debian/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg
chmod a+r /etc/apt/keyrings/docker.gpg
```

**Add Docker Repository:**

```bash
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/debian \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  tee /etc/apt/sources.list.d/docker.list > /dev/null
```

**Install Docker Engine:**

```bash
apt update
apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

**Verify Installation:**

```bash
docker --version
docker compose version
```

Expected output:
```
Docker version 24.x.x, build xxxxx
Docker Compose version v2.x.x
```

### 3.3 Enable Docker to Start on Boot

```bash
systemctl enable docker
systemctl start docker
```

### 3.4 (Optional) Add User to Docker Group

If using non-root user:

```bash
usermod -aG docker deploy
```

---

## Step 4: Upload Project Files

### 4.1 Prepare Project on Your Local Machine

Before uploading, **delete unnecessary folders** to speed up transfer:

**On Windows**, open PowerShell and navigate to your project:

```powershell
cd "E:\New folder"

# Delete node_modules and .next from frontend
Remove-Item -Recurse -Force "app\node_modules" -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force "app\.next" -ErrorAction SilentlyContinue

# Delete build folder from backend
Remove-Item -Recurse -Force "SpringBoot\build" -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force "SpringBoot\.gradle" -ErrorAction SilentlyContinue
```

### 4.2 Upload Using SCP

From your **local Windows PowerShell**:

```powershell
# Navigate to your project folder
cd "E:\New folder"

# Create project directory on server first
ssh root@185.239.3.185 "mkdir -p /root/barghyar"

# Upload entire project (this may take several minutes)
scp -r . root@185.239.3.185:/root/barghyar
```

### 4.3 Alternative: Using rsync (Faster for Updates)

If rsync is installed on Windows (via Git Bash or WSL):

```bash
rsync -avz --progress \
    --exclude 'node_modules' \
    --exclude '.next' \
    --exclude 'build' \
    --exclude '.gradle' \
    . root@185.239.3.185:/root/barghyar
```

### 4.4 Verify Upload on Server

SSH into server and check:

```bash
ssh root@185.239.3.185
cd /root/barghyar
ls -la
```

You should see:
```
drwxr-xr-x app/
drwxr-xr-x SpringBoot/
-rw-r--r-- docker-compose.yml
-rw-r--r-- DEPLOYMENT.md
...
```

---

## Step 5: Configure Environment Variables

### 5.1 Navigate to Project Directory

```bash
cd /root/barghyar
```

### 5.2 Create Production Environment File

```bash
nano .env
```

Add the following content (customize passwords!):

```env
# ===========================================
# Barghyar Production Environment Variables
# ===========================================

# PostgreSQL Database
DB_USER=barghyar_user
DB_PASSWORD=YourSecurePassword123!
DB_NAME=barghyar_db

# Spring Boot Configuration
SPRING_PROFILES_ACTIVE=prod
JWT_SECRET=your-very-long-and-secure-jwt-secret-key-here-minimum-32-chars
JWT_EXPIRATION=86400000

# IDPay Payment Gateway
IDPAY_API_KEY=your-idpay-api-key
IDPAY_SANDBOX=false

# Frontend Configuration
NEXT_PUBLIC_API_URL=http://185.239.3.185:8080/api
API_URL_INTERNAL=http://backend:8080/api
```

Save and exit: `Ctrl+O`, `Enter`, `Ctrl+X`

### 5.3 Secure Environment File

```bash
chmod 600 .env
```

### 5.4 Update docker-compose.yml for Production

Edit the docker-compose file to use the .env variables:

```bash
nano docker-compose.yml
```

Ensure it references the environment variables properly (should already be configured).

---

## Step 6: Build and Deploy with Docker

### 6.1 Build Services One by One

**Important:** Building simultaneously can freeze low-RAM servers. Build services sequentially.

```bash
cd /root/barghyar
```

**Step 1: Start PostgreSQL Database**

```bash
docker compose up -d postgres
```

Wait for it to be healthy:

```bash
docker compose ps
# Wait until postgres shows "healthy" or "running"
```

**Step 2: Build and Start Backend (Spring Boot)**

```bash
docker compose up -d --build backend
```

This will take 3-10 minutes depending on your server. Monitor progress:

```bash
docker compose logs -f backend
```

Wait until you see: `Started SpringbootApplication in X.XXX seconds`

Press `Ctrl+C` to exit logs.

**Step 3: Build and Start Frontend (Next.js)**

```bash
docker compose up -d --build frontend
```

Monitor progress:

```bash
docker compose logs -f frontend
```

Wait until you see: `ready started server on 0.0.0.0:3000`

### 6.2 Verify All Services Running

```bash
docker compose ps
```

Expected output:
```
NAME         IMAGE                    STATUS          PORTS
bargh_db     postgres:16-alpine       Up (healthy)    0.0.0.0:5432->5432/tcp
bargh_api    barghyar-backend         Up              0.0.0.0:8080->8080/tcp
bargh_web    barghyar-frontend        Up              0.0.0.0:3000->3000/tcp
```

### 6.3 Test Endpoints

Test Backend API:
```bash
curl http://localhost:8080/api/stats
```

Test Frontend:
```bash
curl http://localhost:3000
```

---

## Step 7: Setup Nginx Reverse Proxy

Using Nginx provides SSL/TLS, better performance, and security benefits.

### 7.1 Install Nginx

```bash
apt install -y nginx
```

### 7.2 Create Nginx Configuration

```bash
nano /etc/nginx/sites-available/barghyar
```

**Without Domain (IP-based access):**

```nginx
# Barghyar Electrical Engineering Marketplace
# Server IP: 185.239.3.185

upstream frontend {
    server 127.0.0.1:3000;
    keepalive 64;
}

upstream backend {
    server 127.0.0.1:8080;
    keepalive 64;
}

server {
    listen 80;
    listen [::]:80;
    server_name 185.239.3.185;

    # Security Headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Max upload size (for file uploads)
    client_max_body_size 100M;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_proxied any;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/json application/xml;
    gzip_disable "MSIE [1-6]\.";

    # Backend API
    location /api {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 300;
        proxy_connect_timeout 300;
        proxy_send_timeout 300;
    }

    # User endpoints (Spring Boot)
    location /user {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Frontend (Next.js) - All other routes
    location / {
        proxy_pass http://frontend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Static files caching
    location ~* \.(jpg|jpeg|png|gif|ico|css|js|woff|woff2)$ {
        expires 7d;
        add_header Cache-Control "public, immutable";
        proxy_pass http://frontend;
    }

    # Health check endpoint
    location /health {
        access_log off;
        return 200 "OK\n";
        add_header Content-Type text/plain;
    }
}
```

**With Domain (replace yourwebsite.com):**

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name yourwebsite.com www.yourwebsite.com;

    # Redirect HTTP to HTTPS (uncomment after SSL setup)
    # return 301 https://$server_name$request_uri;

    # ... (same location blocks as above)
}
```

### 7.3 Enable the Site

```bash
# Create symbolic link to enable site
ln -s /etc/nginx/sites-available/barghyar /etc/nginx/sites-enabled/

# Remove default site
rm -f /etc/nginx/sites-enabled/default

# Test configuration
nginx -t
```

Expected output:
```
nginx: configuration file /etc/nginx/nginx.conf syntax is ok
nginx: configuration file /etc/nginx/nginx.conf test is successful
```

### 7.4 Restart Nginx

```bash
systemctl restart nginx
systemctl enable nginx
```

### 7.5 Test via Browser

Open your browser and navigate to:
- Frontend: `http://185.239.3.185`
- Backend API: `http://185.239.3.185/api/stats`

---

## Step 8: SSL Certificate (HTTPS)

> **Note:** SSL requires a domain name. Skip this step if using IP address only.

### 8.1 Install Certbot

```bash
apt install -y certbot python3-certbot-nginx
```

### 8.2 Obtain SSL Certificate

Replace `yourwebsite.com` with your actual domain:

```bash
certbot --nginx -d yourwebsite.com -d www.yourwebsite.com
```

Follow the prompts:
1. Enter your email address
2. Agree to terms of service
3. Choose whether to redirect HTTP to HTTPS (recommended: Yes)

### 8.3 Verify Auto-Renewal

```bash
certbot renew --dry-run
```

### 8.4 Setup Auto-Renewal Cron Job

```bash
crontab -e
```

Add this line:
```
0 3 * * * /usr/bin/certbot renew --quiet && systemctl reload nginx
```

---

## Step 9: Firewall Configuration

### 9.1 Install and Configure UFW

```bash
apt install -y ufw
```

### 9.2 Configure Firewall Rules

```bash
# Default policies
ufw default deny incoming
ufw default allow outgoing

# Allow SSH (CRITICAL - do this first!)
ufw allow ssh

# Allow HTTP and HTTPS
ufw allow 'Nginx Full'

# Alternative: Allow specific ports
# ufw allow 80/tcp
# ufw allow 443/tcp

# Optional: Allow direct Docker ports (for debugging only)
# ufw allow 3000/tcp
# ufw allow 8080/tcp

# Enable firewall
ufw enable
```

### 9.3 Verify Firewall Status

```bash
ufw status verbose
```

Expected output:
```
Status: active

To                         Action      From
--                         ------      ----
22/tcp (SSH)               ALLOW IN    Anywhere
80,443/tcp (Nginx Full)    ALLOW IN    Anywhere
```

---

## Step 10: Monitoring & Maintenance

### 10.1 View Container Logs

```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f postgres

# Last 100 lines
docker compose logs -f --tail=100
```

### 10.2 Monitor System Resources

```bash
# Real-time system monitor
htop

# Docker container stats
docker stats

# Disk usage
df -h

# Memory usage
free -h
```

### 10.3 Restart Services

```bash
# Restart all services
docker compose restart

# Restart specific service
docker compose restart backend

# Stop all services
docker compose down

# Start all services
docker compose up -d
```

### 10.4 Update Application (Git-Based)

See the full **[Git-Based Update Workflow](#git-based-update-workflow)** section below for complete setup and instructions.

**Quick update (after Git is set up):**

```bash
cd /root/barghyar
git pull origin main
docker compose up -d --build
```

---

## Git-Based Update Workflow

This section explains how to set up Git for managing your code and deploying updates to the server efficiently.

### Phase 1: Initial Git Setup (One-Time Only)

#### 1.1 Setup Git on Your Local Machine (Windows)

Open **PowerShell** in your project directory:

```powershell
cd "E:\New folder"

# Initialize Git repository
git init

# Configure your identity
git config user.name "Your Name"
git config user.email "your-email@example.com"
```

#### 1.2 Create `.gitignore` File

Create a `.gitignore` file in the root of your project to exclude unnecessary files:

```powershell
# Create .gitignore file
New-Item -Path ".gitignore" -ItemType File -Force
```

Add the following content to `.gitignore`:

```gitignore
# ===== Frontend (Next.js) =====
app/node_modules/
app/.next/
app/out/

# ===== Backend (Spring Boot) =====
SpringBoot/build/
SpringBoot/.gradle/
SpringBoot/bin/
SpringBoot/out/

# ===== Android =====
AndroidApp/build/
AndroidApp/.gradle/
AndroidApp/app/build/
AndroidApp/local.properties

# ===== Environment & Secrets =====
.env
*.env.local
*.env.production

# ===== OS Files =====
Thumbs.db
Desktop.ini
.DS_Store

# ===== IDE =====
.idea/
.vscode/
*.iml

# ===== Logs =====
logs.txt
*.log
```

#### 1.3 Create Your First Commit

```powershell
git add .
git commit -m "Initial commit: Barghyar Marketplace"
```

#### 1.4 Create a Remote Repository (GitHub / GitLab)

**Option A: GitHub (Recommended)**

1. Go to [github.com](https://github.com) → Click **"New Repository"**
2. Name: `barghyar` → Set to **Private** → Click **Create**
3. Connect your local repo:

```powershell
git remote add origin https://github.com/YOUR_USERNAME/barghyar.git
git branch -M main
git push -u origin main
```

**Option B: GitLab**

1. Go to [gitlab.com](https://gitlab.com) → Create new project
2. Connect:

```powershell
git remote add origin https://gitlab.com/YOUR_USERNAME/barghyar.git
git branch -M main
git push -u origin main
```

#### 1.5 Setup Git on the Server

SSH into your server:

```bash
ssh root@185.239.3.185
```

Navigate to the project and initialize Git:

```bash
cd /root/barghyar

# Initialize Git in existing project directory
git init
git remote add origin https://github.com/YOUR_USERNAME/barghyar.git
git branch -M main

# Pull the code (first time)
git fetch origin main
git reset --hard origin/main
```

> [!TIP]
> If the GitHub repo is **private**, you need to authenticate. Use a **Personal Access Token (PAT)**:
> 1. Go to GitHub → Settings → Developer Settings → Personal Access Tokens → **Tokens (classic)**
> 2. Generate new token → Select `repo` scope → Copy the token
> 3. When prompted for password during `git pull`, use the **token** instead of your password
> 4. To save credentials permanently on server:
> ```bash
> git config --global credential.helper store
> ```
> After the first `git pull` with token, credentials are saved.

---

### Phase 2: Updating the Server (Every Time You Make Changes)

#### Step 1: Make Changes Locally (Windows)

Edit your code normally on your local machine.

#### Step 2: Commit & Push Changes

Open **PowerShell**:

```powershell
cd "E:\New folder"

# See what changed
git status

# Add all changes
git add .

# Commit with a descriptive message
git commit -m "feat: add new payment feature"

# Push to remote repository
git push origin main
```

#### Step 3: SSH into Server & Pull Changes

```bash
ssh root@185.239.3.185
cd /root/barghyar

# Pull latest changes
git pull origin main
```

#### Step 4: Rebuild & Restart Docker Containers

Choose the appropriate method based on what changed:

**🔄 If BOTH frontend and backend changed:**

```bash
docker compose up -d --build
```

**🖥️ If ONLY frontend changed:**

```bash
docker compose up -d --build frontend
```

**⚙️ If ONLY backend changed:**

```bash
docker compose up -d --build backend
```

**📊 If ONLY database/config changed (no code):**

```bash
docker compose restart
```

#### Step 5: Verify the Update

```bash
# Check all containers are running
docker compose ps

# Check logs for errors
docker compose logs -f --tail=50

# Test API endpoint
curl http://localhost:8080/api/stats

# Test frontend
curl -s http://localhost:3000 | head -20
```

---

### Phase 3: Cheat Sheet — Complete Update in 4 Commands

**On Windows (PowerShell):**

```powershell
cd "E:\New folder"
git add .
git commit -m "your change description"
git push origin main
```

**On Server (SSH):**

```bash
ssh root@185.239.3.185
cd /root/barghyar
git pull origin main
docker compose up -d --build
```

> [!IMPORTANT]
> **Always check logs after update** to ensure everything started correctly:
> ```bash
> docker compose logs -f --tail=100
> ```

---

### Advanced: One-Command Deploy Script

Create a deploy script on the server to automate the process:

```bash
nano /root/deploy.sh
```

Add:

```bash
#!/bin/bash
echo "🚀 Starting deployment..."

cd /root/barghyar

# Backup database first
echo "📦 Backing up database..."
mkdir -p /root/backups
docker exec bargh_db pg_dump -U ${DB_USER:-postgres} ${DB_NAME:-bargh} > /root/backups/bargh_$(date +%Y%m%d_%H%M%S).sql

# Pull latest code
echo "📥 Pulling latest code..."
git pull origin main

# Rebuild and restart
echo "🔨 Building containers..."
docker compose up -d --build

# Wait for services to start
echo "⏳ Waiting for services..."
sleep 15

# Health check
echo "🏥 Health check..."
docker compose ps
curl -s http://localhost:8080/api/stats && echo " ✅ Backend OK" || echo " ❌ Backend FAILED"
curl -s http://localhost:3000 > /dev/null && echo " ✅ Frontend OK" || echo " ❌ Frontend FAILED"

echo "✅ Deployment complete!"
```

Make it executable:

```bash
chmod +x /root/deploy.sh
```

Now every time you push code, just run on server:

```bash
ssh root@185.239.3.185
/root/deploy.sh
```

### 10.5 Database Backup

```bash
# Create backup directory
mkdir -p /root/backups

# Backup database
docker exec bargh_db pg_dump -U ${DB_USER:-postgres} ${DB_NAME:-bargh} > /root/backups/bargh_$(date +%Y%m%d_%H%M%S).sql

# Restore database
cat /root/backups/backup_file.sql | docker exec -i bargh_db psql -U ${DB_USER:-postgres} ${DB_NAME:-bargh}
```

### 10.6 Automated Daily Backup

Create backup script:

```bash
nano /root/backup_db.sh
```

```bash
#!/bin/bash
BACKUP_DIR="/root/backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/bargh_$TIMESTAMP.sql"

# Create backup
docker exec bargh_db pg_dump -U barghyar_user barghyar_db > $BACKUP_FILE

# Compress
gzip $BACKUP_FILE

# Delete backups older than 7 days
find $BACKUP_DIR -name "*.sql.gz" -mtime +7 -delete

echo "Backup completed: ${BACKUP_FILE}.gz"
```

Make executable and schedule:

```bash
chmod +x /root/backup_db.sh

# Add to crontab (daily at 2 AM)
crontab -e
# Add: 0 2 * * * /root/backup_db.sh >> /var/log/backup.log 2>&1
```

### 10.7 Log Rotation for Docker

Create Docker log rotation:

```bash
nano /etc/docker/daemon.json
```

```json
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  }
}
```

Restart Docker:

```bash
systemctl restart docker
```

---

## Troubleshooting

### Common Issues and Solutions

#### 1. Docker Build Fails (Out of Memory)

**Symptom:** Build freezes or fails with "Killed" message.

**Solution:**
```bash
# Check swap is enabled
free -h

# If swap shows 0, enable it:
fallocate -l 4G /swapfile
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile

# Retry build
docker compose up -d --build backend
```

#### 2. Port Already in Use

**Symptom:** `Error: Port 3000 is already in use`

**Solution:**
```bash
# Find process using port
lsof -i :3000

# Kill process
kill -9 <PID>

# Or stop Docker containers
docker compose down
```

#### 3. Cannot Connect to Website

**Symptom:** Browser shows "Connection refused"

**Solution:**
```bash
# Check if containers are running
docker compose ps

# Check if ports are listening
netstat -tlnp

# Check firewall
ufw status

# Check Nginx status
systemctl status nginx

# Check Nginx logs
tail -f /var/log/nginx/error.log
```

#### 4. Backend Cannot Connect to Database

**Symptom:** `Connection refused` in backend logs

**Solution:**
```bash
# Check if database is running
docker compose ps postgres

# Check database logs
docker compose logs postgres

# Restart database
docker compose restart postgres

# Wait 10 seconds, then restart backend
sleep 10 && docker compose restart backend
```

#### 5. CORS Errors in Browser

**Symptom:** `Access-Control-Allow-Origin` errors in browser console

**Solution:**
Ensure Spring Boot CORS configuration includes your domain/IP:

```kotlin
// In WebConfig.kt
override fun addCorsMappings(registry: CorsRegistry) {
    registry.addMapping("/**")
        .allowedOrigins(
            "http://185.239.3.185",
            "http://localhost:3000",
            "https://yourdomain.com"
        )
        .allowedMethods("*")
}
```

#### 6. SSL Certificate Issues

**Symptom:** Certificate errors or HTTPS not working

**Solution:**
```bash
# Renew certificate manually
certbot renew --force-renewal

# Check certificate status
certbot certificates

# Test SSL configuration
nginx -t
systemctl reload nginx
```

#### 7. Slow Website Performance

**Solution:**
```bash
# Check server resources
htop
docker stats

# Enable Nginx caching (already configured above)

# Enable Node.js production mode in Dockerfile
# Change: CMD ["npm", "run", "dev"]
# To: CMD ["npm", "run", "start"]
```

---

## Quick Reference Commands

```bash
# === SSH Access ===
ssh root@185.239.3.185

# === Navigate to Project ===
cd /root/barghyar

# === Docker Commands ===
docker compose up -d              # Start all services
docker compose down               # Stop all services
docker compose restart            # Restart all services
docker compose ps                 # Show running containers
docker compose logs -f            # View all logs
docker compose logs -f backend    # View backend logs
docker compose up -d --build      # Rebuild and start

# === Nginx Commands ===
nginx -t                          # Test configuration
systemctl restart nginx           # Restart Nginx
systemctl status nginx            # Check status
tail -f /var/log/nginx/error.log  # View error logs

# === System Commands ===
htop                              # System monitor
df -h                             # Disk usage
free -h                           # Memory usage
ufw status                        # Firewall status

# === Database Commands ===
docker exec -it bargh_db psql -U barghyar_user -d barghyar_db  # Connect to DB
```

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    Debian 13 VPS                            │
│                   185.239.3.185                             │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                      Nginx                            │   │
│  │              (Reverse Proxy + SSL)                   │   │
│  │                  Port 80/443                         │   │
│  └─────────────────────┬────────────────────────────────┘   │
│                        │                                     │
│           ┌────────────┴────────────┐                       │
│           │                         │                       │
│           ▼                         ▼                       │
│   ┌───────────────┐        ┌───────────────┐                │
│   │   Frontend    │        │   Backend     │                │
│   │   (Next.js)   │        │ (Spring Boot) │                │
│   │   Port 3000   │        │   Port 8080   │                │
│   └───────────────┘        └───────┬───────┘                │
│                                    │                        │
│                                    ▼                        │
│                           ┌───────────────┐                 │
│                           │  PostgreSQL   │                 │
│                           │   Port 5432   │                 │
│                           └───────────────┘                 │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                    Docker Network                     │   │
│  │                    (app-network)                      │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## Deployment Checklist

- [ ] SSH into server: `ssh root@185.239.3.185`
- [ ] Update system: `apt update && apt upgrade -y`
- [ ] Enable swap memory (4GB recommended)
- [ ] Install Docker and Docker Compose
- [ ] Upload project files via SCP
- [ ] Create `.env` file with secure credentials
- [ ] Build PostgreSQL: `docker compose up -d postgres`
- [ ] Build Backend: `docker compose up -d --build backend`
- [ ] Build Frontend: `docker compose up -d --build frontend`
- [ ] Install and configure Nginx
- [ ] Configure firewall (UFW)
- [ ] Setup SSL certificate (if using domain)
- [ ] Configure automated backups
- [ ] Test all endpoints

---

**Last Updated:** February 8, 2026  
**Server IP:** 185.239.3.185  
**OS:** Debian 13 (Bookworm)
