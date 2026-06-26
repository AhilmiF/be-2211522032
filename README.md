# Backend - Tugas Besar Cloud Computing 2026

**Nama**: Ahmad Hilmi Fahrezi
**NIM**: 2211522032
**Tema**: Kopi & Roasting (entitas: `coffee_roasts`)
**Stack**: Node.js + Express + mysql2 (manual query, tanpa ORM)

---

## 1. Struktur Proyek

```
be-2211522032/
├── config/
│   └── db.js          # koneksi pool ke MariaDB
├── routes/
│   └── coffees.js      # CRUD endpoint /coffees
├── server.js           # entry point, /health & /schema
├── schema.sql           # SQL untuk buat user, database, tabel
├── package.json
├── .env.example
└── README.md
```

## 2. Setup Database (MariaDB di VM asisten)

1. Login ke MariaDB sebagai root menggunakan kredensial dari asisten:
   ```
   mysql -h <IP_VM_DATABASE> -u root -p
   # password: KomputasiAwan2026!
   ```
2. Jalankan isi file `schema.sql` (ganti password user terlebih dahulu):
   ```sql
   CREATE DATABASE IF NOT EXISTS db_2211522032;
   CREATE USER IF NOT EXISTS 'user_2211522032'@'%' IDENTIFIED BY 'password_anda';
   GRANT ALL PRIVILEGES ON db_2211522032.* TO 'user_2211522032'@'%';
   FLUSH PRIVILEGES;
   USE db_2211522032;
   -- lalu jalankan CREATE TABLE coffee_roasts (... ) dari schema.sql
   ```
3. **Jangan ubah password root**, cukup buat user baru sesuai format `user_<NIM>`.

## 3. Setup Backend (Lokal)

```bash
npm install
cp .env.example .env
```

Edit `.env`:
```
DB_HOST=<IP_VM_DATABASE>
DB_PORT=3306
DB_USER=user_2211522032
DB_PASSWORD=<password yang anda buat>
DB_NAME=db_2211522032
PORT=3000
```

Jalankan:
```bash
npm start
# atau untuk development dengan auto-reload:
npm run dev
```

## 4. Testing Endpoint

```bash
# Cek status backend & koneksi DB
curl http://localhost:3000/health

# Cek struktur data (dipakai frontend)
curl http://localhost:3000/schema

# CRUD
curl http://localhost:3000/coffees
curl http://localhost:3000/coffees/1
curl -X POST http://localhost:3000/coffees \
  -H "Content-Type: application/json" \
  -d '{"name":"Toraja Sapan","origin":"Toraja, Sulawesi","roast_level":"Medium","roast_date":"2026-06-15","weight_kg":3.5,"notes":"Earthy, bold, lingering finish"}'

curl -X PUT http://localhost:3000/coffees/1 \
  -H "Content-Type: application/json" \
  -d '{"weight_kg":4.0}'

curl -X DELETE http://localhost:3000/coffees/1
```

## 5. Deployment ke GCP

Backend wajib dideploy ke **Compute Engine, App Engine, atau Cloud Run** — dan
**harus berbeda** dari layanan yang dipakai untuk frontend. Nama service wajib:

```
be-2211522032
```

### Opsi A — Cloud Run (disarankan, paling cepat)
```bash
gcloud run deploy be-2211522032 \
  --source . \
  --region asia-southeast2 \
  --allow-unauthenticated \
  --set-env-vars DB_HOST=<IP_VM>,DB_PORT=3306,DB_USER=user_2211522032,DB_PASSWORD=<password>,DB_NAME=db_2211522032
```

### Opsi B — Compute Engine (e2-small)
1. Buat VM `be-2211522032` dengan tipe **e2-small** (jangan lebih besar dari e2-standard-2).
2. SSH ke VM, install Node.js, clone/copy kode ini.
3. Buat file `.env` seperti di atas.
4. Jalankan dengan PM2 agar tetap hidup:
   ```bash
   npm install -g pm2
   pm2 start server.js --name be-2211522032
   pm2 save
   ```
5. Buka firewall GCP untuk port yang dipakai (misal 3000) atau gunakan Nginx reverse proxy ke port 80.

### Opsi C — App Engine
Tambahkan `app.yaml`:
```yaml
runtime: nodejs20
service: be-2211522032
env_variables:
  DB_HOST: "<IP_VM>"
  DB_PORT: "3306"
  DB_USER: "user_2211522032"
  DB_PASSWORD: "<password>"
  DB_NAME: "db_2211522032"
```
Lalu deploy:
```bash
gcloud app deploy
```

> Catatan: VM database harus mengizinkan koneksi remote dari IP/region layanan
> backend (cek firewall rule MariaDB port 3306 & `bind-address` di
> `my.cnf`/`mariadb.conf.d`).

## 6. Checklist Sebelum Submit

- [ ] `/health` mengembalikan `database: "connected"` saat backend sudah live di GCP
- [ ] `/schema` mencantumkan semua field & endpoint CRUD
- [ ] CRUD benar-benar query ke MariaDB (tidak ada array/data hardcoded)
- [ ] Nama service GCP = `be-2211522032`
- [ ] Frontend & backend dideploy di layanan GCP yang **berbeda**
- [ ] VM/Cloud Run pakai tipe kecil (e2-small / default Cloud Run, jangan e2-standard-4+)
