# Monitoring & Logging Setup

Stack monitoring dan logging lengkap untuk aplikasi Go di VPS 8GB.

## 📊 Services

| Service | Port | URL | Description |
|---------|------|-----|-------------|
| **Grafana** | 3001 | `http://IP_VPS:3001` | Dashboard visualization |
| **Prometheus** | 9090 | `http://IP_VPS:9090` | Metrics collection |
| **Loki** | 3100 | `http://IP_VPS:3100` | Log aggregation |
| **cAdvisor** | 8080 | `http://IP_VPS:8080` | Container metrics |
| **Node Exporter** | 9100 | `http://IP_VPS:9100` | Host/VPS metrics |

## 🚀 Quick Start

1. **Start semua services:**
   ```bash
   docker-compose up -d
   ```

2. **Akses Grafana:**
   - URL: `http://IP_VPS:3001`
   - Username: `admin` (default)
   - Password: `admin` (default)

3. **Setup Grafana:**
   - Datasources sudah auto-configured (Prometheus & Loki)
   - Import dashboards:
     - **1860** → Node Exporter Full
     - **893** → Docker / cAdvisor
     - **Go App Metrics** → Custom dashboard untuk Go app

## 📈 Import Dashboards di Grafana

1. Login ke Grafana
2. Go to **Dashboards** → **Import**
3. Import dengan ID:
   - **1860** - Node Exporter Full (Host metrics)
   - **893** - Docker Monitoring (Container metrics)
   - **Go App** - Buat custom dashboard untuk metrics Go app

## 🔧 Konfigurasi

### Prometheus (`monitoring/prometheus.yml`)
- Scrape interval: 15s (global), 5s untuk app
- Retention: 30 days
- Targets: app, node-exporter, cadvisor

### Loki (`monitoring/loki-config.yml`)
- Retention: 7 days (168h)
- Max ingestion: 16MB/s
- Auto-compaction enabled

### Promtail (`monitoring/promtail.yml`)
- Collect logs dari semua Docker containers
- Label berdasarkan container name dan service

## 📝 Go App Integration

### 1. Install Dependencies

```bash
go get go.uber.org/zap
go get github.com/prometheus/client_golang/prometheus
go get github.com/prometheus/client_golang/prometheus/promhttp
```

### 2. Setup Logging (Zap)

```go
import "go.uber.org/zap"

logger, _ := zap.NewProduction()
defer logger.Sync()

logger.Info("server started",
    zap.String("service", "yourapp"),
    zap.String("env", "production"),
)
```

### 3. Expose Metrics Endpoint

```go
import (
    "github.com/prometheus/client_golang/prometheus/promhttp"
    "net/http"
)

// Di router atau main.go
http.Handle("/metrics", promhttp.Handler())
```

## 🔐 Production Security

1. **Change Grafana credentials:**
   ```bash
   export GRAFANA_USER=your_admin
   export GRAFANA_PASSWORD=strong_password
   ```

2. **Setup Nginx reverse proxy** dengan Basic Auth untuk Grafana/Prometheus

3. **Firewall rules:**
   - Hanya expose port 3001 (Grafana) ke public
   - Prometheus (9090) hanya internal

## 📊 Resource Usage

- **Prometheus**: ~200-300MB RAM
- **Grafana**: ~100-150MB RAM
- **Loki**: ~150-200MB RAM
- **Promtail**: ~50-100MB RAM
- **Node Exporter**: ~20-30MB RAM
- **cAdvisor**: ~100-150MB RAM

**Total**: ~1.5-2GB RAM (cocok untuk VPS 8GB)

## 🐛 Troubleshooting

### Logs tidak muncul di Grafana
- Check Promtail logs: `docker logs yourapp_promtail`
- Verify Loki connection: `curl http://localhost:3100/ready`

### Metrics tidak muncul
- Check Prometheus targets: `http://IP_VPS:9090/targets`
- Verify app metrics endpoint: `curl http://localhost:5000/metrics`

### Grafana tidak bisa connect ke Prometheus/Loki
- Check network: `docker network inspect yourapp_network`
- Verify service names match di datasources.yml

## 📚 Next Steps

- Setup **Alertmanager** untuk notifications (Telegram/Discord)
- Create **custom Go app dashboard** di Grafana
- Add **HTTP request tracing middleware** untuk log semua requests
- Setup **log retention policies** sesuai kebutuhan

