# Docker部署完整指南

## 一、本地Docker开发环境

### 1.1 安装Docker和Docker Compose

#### Ubuntu/Debian
```bash
# 安装Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# 安装Docker Compose
sudo apt install docker-compose

# 将当前用户加入docker组（无需sudo）
sudo usermod -aG docker $USER
newgrp docker
```

#### macOS
```bash
# 使用Homebrew安装Docker Desktop
brew install docker docker-compose
```

#### Windows
下载 [Docker Desktop for Windows](https://www.docker.com/products/docker-desktop)

### 1.2 验证安装
```bash
docker --version
docker-compose --version
```

---

## 二、本地构建和运行

### 2.1 构建Docker镜像
```bash
cd /home/ubuntu/kaiyan-miniapp

# 构建镜像
docker build -t kaiyan-miniapp:latest .

# 查看镜像
docker images | grep kaiyan
```

### 2.2 使用docker-compose运行
```bash
# 启动所有服务
docker-compose up -d

# 查看运行状态
docker-compose ps

# 查看日志
docker-compose logs -f app
docker-compose logs -f nginx

# 停止服务
docker-compose down

# 停止并删除数据
docker-compose down -v
```

### 2.3 访问应用
- 应用地址：http://localhost:3000
- Nginx地址：http://localhost:80

### 2.4 常用命令
```bash
# 重启服务
docker-compose restart app

# 重新构建镜像
docker-compose up -d --build

# 查看容器日志
docker-compose logs app --tail 100

# 进入容器shell
docker-compose exec app sh

# 删除所有容器和镜像
docker-compose down
docker rmi kaiyan-miniapp:latest
```

---

## 三、推送到Docker Registry

### 3.1 推送到Docker Hub

#### 登录Docker Hub
```bash
docker login
# 输入用户名和密码
```

#### 标记镜像
```bash
docker tag kaiyan-miniapp:latest YOUR_USERNAME/kaiyan-miniapp:latest
docker tag kaiyan-miniapp:latest YOUR_USERNAME/kaiyan-miniapp:v1.0.0
```

#### 推送镜像
```bash
docker push YOUR_USERNAME/kaiyan-miniapp:latest
docker push YOUR_USERNAME/kaiyan-miniapp:v1.0.0
```

### 3.2 推送到GitHub Container Registry (GHCR)

#### 创建Personal Access Token
1. GitHub Settings → Developer settings → Personal access tokens
2. 选择 `write:packages` 和 `read:packages` 权限
3. 复制token

#### 登录GHCR
```bash
echo YOUR_TOKEN | docker login ghcr.io -u YOUR_USERNAME --password-stdin
```

#### 标记和推送
```bash
docker tag kaiyan-miniapp:latest ghcr.io/YOUR_USERNAME/kaiyan-miniapp:latest
docker push ghcr.io/YOUR_USERNAME/kaiyan-miniapp:latest
```

### 3.3 推送到腾讯云镜像仓库

#### 登录腾讯云
```bash
# 获取登录命令
# https://console.cloud.tencent.com/tcr/repository

docker login ccr.ccs.tencentyun.com
```

#### 标记和推送
```bash
docker tag kaiyan-miniapp:latest ccr.ccs.tencentyun.com/YOUR_NAMESPACE/kaiyan-miniapp:latest
docker push ccr.ccs.tencentyun.com/YOUR_NAMESPACE/kaiyan-miniapp:latest
```

---

## 四、云服务器部署

### 4.1 服务器环境准备

#### 连接到服务器
```bash
ssh ubuntu@YOUR_SERVER_IP
```

#### 安装Docker
```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# 安装Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# 验证安装
docker --version
docker-compose --version
```

### 4.2 部署应用

#### 克隆代码
```bash
cd /home/ubuntu
git clone https://github.com/YOUR_USERNAME/kaiyan-miniapp.git
cd kaiyan-miniapp
```

#### 配置环境变量
```bash
# 创建.env文件（如需要）
cat > .env << EOF
NODE_ENV=production
PORT=3000
EOF
```

#### 启动应用
```bash
# 使用生产配置
docker-compose -f docker-compose.prod.yml up -d

# 查看状态
docker-compose -f docker-compose.prod.yml ps

# 查看日志
docker-compose -f docker-compose.prod.yml logs -f app
```

#### 验证部署
```bash
# 检查容器健康状态
docker-compose -f docker-compose.prod.yml ps

# 测试应用
curl http://localhost:3000

# 查看Nginx日志
docker-compose -f docker-compose.prod.yml logs nginx
```

### 4.3 配置域名和SSL

#### 方案A：使用Let's Encrypt（推荐）

##### 安装Certbot
```bash
sudo apt install certbot python3-certbot-nginx
```

##### 申请证书
```bash
sudo certbot certonly --standalone -d your-domain.com
# 证书位置：/etc/letsencrypt/live/your-domain.com/
```

##### 复制证书到项目
```bash
sudo cp /etc/letsencrypt/live/your-domain.com/fullchain.pem ./ssl/cert.pem
sudo cp /etc/letsencrypt/live/your-domain.com/privkey.pem ./ssl/key.pem
sudo chown $USER:$USER ./ssl/*
```

##### 更新nginx.conf
```nginx
# 取消注释以下行
ssl_certificate /etc/nginx/ssl/cert.pem;
ssl_certificate_key /etc/nginx/ssl/key.pem;
ssl_protocols TLSv1.2 TLSv1.3;
ssl_ciphers HIGH:!aNULL:!MD5;
ssl_prefer_server_ciphers on;
```

##### 重启容器
```bash
docker-compose -f docker-compose.prod.yml restart nginx
```

#### 方案B：使用自签名证书（测试用）
```bash
mkdir -p ssl
openssl req -x509 -newkey rsa:4096 -keyout ssl/key.pem -out ssl/cert.pem -days 365 -nodes
```

### 4.4 配置DNS
1. 登录域名注册商
2. 添加A记录指向服务器IP
3. 等待DNS生效（通常5-30分钟）

---

## 五、GitHub Actions自动化部署

### 5.1 配置Secrets

在GitHub仓库 → Settings → Secrets and variables → Actions 中添加：

```
SERVER_HOST         # 服务器IP地址
SERVER_USER         # SSH用户名（通常是ubuntu）
SSH_PRIVATE_KEY     # SSH私钥内容
SSH_PORT            # SSH端口（默认22）
SLACK_WEBHOOK       # Slack通知webhook（可选）
```

### 5.2 获取SSH私钥

#### 本地生成密钥对
```bash
ssh-keygen -t rsa -b 4096 -f ~/.ssh/deploy_key -N ""
```

#### 上传公钥到服务器
```bash
ssh-copy-id -i ~/.ssh/deploy_key.pub ubuntu@YOUR_SERVER_IP
```

#### 获取私钥内容
```bash
cat ~/.ssh/deploy_key
# 复制整个内容到GitHub Secrets
```

### 5.3 工作流触发

当推送代码到main分支时，GitHub Actions会自动：
1. 构建Docker镜像
2. 推送到镜像仓库
3. SSH连接到服务器
4. 拉取最新代码
5. 重新启动容器

### 5.4 查看部署状态

在GitHub仓库 → Actions 标签页查看工作流执行状态

---

## 六、监控和维护

### 6.1 查看容器状态
```bash
# 查看所有容器
docker ps -a

# 查看容器详细信息
docker inspect kaiyan-miniapp

# 查看容器资源使用
docker stats
```

### 6.2 查看日志
```bash
# 实时日志
docker-compose -f docker-compose.prod.yml logs -f

# 查看特定容器日志
docker-compose -f docker-compose.prod.yml logs app --tail 100

# 导出日志到文件
docker-compose -f docker-compose.prod.yml logs > app.log
```

### 6.3 进入容器调试
```bash
# 进入应用容器
docker-compose -f docker-compose.prod.yml exec app sh

# 进入Nginx容器
docker-compose -f docker-compose.prod.yml exec nginx sh
```

### 6.4 更新应用

#### 方法1：从GitHub拉取最新代码
```bash
cd /home/ubuntu/kaiyan-miniapp
git pull origin main
docker-compose -f docker-compose.prod.yml up -d --build
```

#### 方法2：从镜像仓库拉取
```bash
docker-compose -f docker-compose.prod.yml pull
docker-compose -f docker-compose.prod.yml up -d
```

### 6.5 备份和恢复

#### 备份容器数据
```bash
docker-compose -f docker-compose.prod.yml exec app tar -czf - /app > backup.tar.gz
```

#### 恢复容器数据
```bash
tar -xzf backup.tar.gz -C /
docker-compose -f docker-compose.prod.yml restart app
```

---

## 七、性能优化

### 7.1 容器资源限制
在docker-compose.prod.yml中已配置：
```yaml
deploy:
  resources:
    limits:
      cpus: '1'
      memory: 512M
    reservations:
      cpus: '0.5'
      memory: 256M
```

### 7.2 多容器实例（负载均衡）
```bash
# 启动多个应用实例
docker-compose -f docker-compose.prod.yml up -d --scale app=3
```

### 7.3 日志轮转
已在docker-compose中配置：
```yaml
logging:
  driver: "json-file"
  options:
    max-size: "10m"
    max-file: "3"
```

---

## 八、故障排查

### 问题1：容器无法启动
```bash
# 查看错误日志
docker-compose -f docker-compose.prod.yml logs app

# 检查镜像是否存在
docker images | grep kaiyan

# 重新构建镜像
docker-compose -f docker-compose.prod.yml up -d --build
```

### 问题2：端口被占用
```bash
# 查看占用端口的进程
sudo lsof -i :3000
sudo lsof -i :80

# 修改docker-compose中的端口映射
# 将 "3000:3000" 改为 "3001:3000"
```

### 问题3：Nginx无法连接到应用
```bash
# 检查网络连接
docker-compose -f docker-compose.prod.yml exec nginx ping app

# 查看Nginx配置
docker-compose -f docker-compose.prod.yml exec nginx cat /etc/nginx/nginx.conf
```

### 问题4：磁盘空间不足
```bash
# 查看磁盘使用
df -h

# 清理Docker资源
docker system prune -a

# 清理容器日志
docker-compose -f docker-compose.prod.yml logs --tail 0 > /dev/null
```

---

## 九、安全最佳实践

### 9.1 使用非root用户
Dockerfile中已配置，应用以nodejs用户运行

### 9.2 启用HTTPS
已在nginx.conf中配置SSL支持

### 9.3 限制容器权限
```yaml
security_opt:
  - no-new-privileges:true
```

### 9.4 定期更新镜像
```bash
docker pull node:18-alpine
docker pull nginx:alpine
docker-compose -f docker-compose.prod.yml up -d
```

### 9.5 配置防火墙
```bash
sudo ufw enable
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
```

---

## 十、快速参考

### 本地开发
```bash
docker-compose up -d          # 启动
docker-compose down           # 停止
docker-compose logs -f app    # 查看日志
docker-compose exec app sh    # 进入容器
```

### 生产部署
```bash
docker-compose -f docker-compose.prod.yml up -d
docker-compose -f docker-compose.prod.yml ps
docker-compose -f docker-compose.prod.yml logs -f
```

### 镜像管理
```bash
docker build -t kaiyan:latest .
docker tag kaiyan:latest YOUR_REGISTRY/kaiyan:latest
docker push YOUR_REGISTRY/kaiyan:latest
```

---

## 十一、成本估算

| 服务 | 配置 | 月成本 |
|------|------|--------|
| 腾讯云CVM | 2核4GB | ¥100-200 |
| 域名 | .com | ¥50-100 |
| SSL证书 | Let's Encrypt | 免费 |
| 总计 | - | ¥150-300 |

---

需要帮助？查看上述对应章节或检查日志输出。
