# Veloura — Analisis & Prediksi Rekomendasi Busana Wanita

Implementasi web inferensi dari pipeline Machine Learning **Kelompok 1** (`notebooks/Kelompok_1 (1).ipynb` → `fashion_recommendation_model.joblib`).

## Struktur Folder Utama
- `app/` — backend FastAPI, SQLite (`db.py`), dan layanan inferensi ML (`ml_service.py`)
- `static/` — tampilan frontend (`index.html`, `styles.css`, `app.js`, `favicon.svg`)
- `data/` — database SQLite (`ulasmode.db`)
- `notebooks/` — notebook eksperimen & training (`Kelompok_1 (1).ipynb`)
- `docs/` — laporan preprocessing (PDF)
- `tests/` — pengujian otomatis API (`test_api.py`)

## Instalasi

```powershell
pip install -r requirements.txt
```

## Menjalankan Aplikasi

Klik dua kali `run_web.bat`, atau jalankan lewat terminal:

```powershell
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Kemudian buka: `http://127.0.0.1:8000`

### Akun Demo
| Role | Username | Password |
| :--- | :--- | :--- |
| Admin | `admin` | `admin123` |
| User | `mahasiswa` | `uasml2026` |

## Alur Penggunaan
1. **Masuk / Daftar Akun** dari halaman utama.
2. **Dashboard** — lihat ringkasan akurasi model (88.99%), skor ROC-AUC (0.9435), dan riwayat prediksi terbaru Anda.
3. **Cek Prediksi** — isi kategori pakaian, usia pembeli (opsional), dan ulasan (Indonesia atau Inggris) untuk memprediksi apakah produk direkomendasikan.
4. **Riwayat & Profil** — cari, filter (server-side & real-time), urutkan kolom, hapus, atau unduh hasil prediksi ke CSV (terpisah per akun), serta kelola profil/password akun.
5. **Admin Panel (`Dashboard`, `Data & Evaluasi`, `Monitor & Pengguna`)** — pantau metrik sistem, uji simulasi model (termasuk usia & vote bermanfaat), inspeksi Confusion Matrix, PR-AUC, & dataset asli, serta kelola akun & audit log global.
6. **Tentang Model** — ringkasan arsitektur pipeline dan fitur yang digunakan.

## Menjalankan Pengujian

```powershell
python -m pytest -v
```

