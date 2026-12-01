# Atelier ML — Women's Clothing Recommendation Web App

Implementasi web inferensi dari pipeline Machine Learning **Kelompok 1** (`Kelompok_1.ipynb` -> `fashion_recommendation_model.joblib`).

## Menjalankan Aplikasi

```powershell
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Atau menggunakan executable Python lokal:

```powershell
& "C:\Users\GALANG\AppData\Local\Python\bin\python3.exe" -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Kemudian buka: `http://127.0.0.1:8000`

## Menjalankan Pengujian

```powershell
& "C:\Users\GALANG\AppData\Local\Python\bin\python3.exe" -m pytest -v
```

