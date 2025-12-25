# K6 Load Testing

File test sederhana untuk load testing aplikasi.

## 📁 Files

- `test.js` - Script test k6 (menggunakan email: heulleupressoigroi-5463@yopmail.com)
- `run.cmd` - Script untuk run test di Windows

## 🚀 Cara Pakai

### Option 1: Run dengan k6 langsung (Recommended)

```cmd
cd k6
k6 run test.js
```

### Option 2: Run dengan script

```cmd
cd k6
run.cmd
```

### Option 3: Run dengan Docker

```cmd
docker-compose --profile testing run --rm k6
```

## ⚙️ Konfigurasi

Edit `BASE_URL` di `test.js` atau set environment variable:

```cmd
set BASE_URL=http://localhost:5000
k6 run test.js
```

## 📊 Test Scenarios

Test ini akan:
1. ✅ Test health endpoint
2. ✅ Test metrics endpoint
3. ✅ Test register (dengan email: heulleupressoigroi-5463@yopmail.com)
4. ✅ Test login
5. ✅ Test get profile (protected endpoint)

## 📈 Load Pattern

- Ramp up: 0 → 10 users (30s)
- Stay: 10 users (1m)
- Ramp up: 10 → 20 users (30s)
- Stay: 20 users (1m)
- Ramp down: 20 → 0 users (30s)

## 📝 Thresholds

- 95% requests < 500ms
- 99% requests < 1000ms
- Error rate < 1%

## 🔧 Install k6

**Windows:**
```cmd
choco install k6
```

**Atau download dari:** https://k6.io/docs/getting-started/installation/

