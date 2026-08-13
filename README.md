# CV Generator ATS

Aplikasi pembuat CV yang ramah ATS (Applicant Tracking System) dengan output PDF. Form builder dengan live preview di frontend, data tersimpan di PostgreSQL, PDF digenerate di backend dari template HTML yang sama dengan preview.

## Tech Stack

- **Frontend**: React + Vite + TypeScript + Tailwind CSS v4, React Hook Form, Axios
- **Backend**: NestJS + TypeScript
- **Database**: PostgreSQL, diakses lewat Prisma ORM (Prisma 7, driver adapter `@prisma/adapter-pg`)
- **PDF**: Puppeteer — merender HTML/CSS yang sama seperti live preview menjadi PDF, sehingga hasilnya WYSIWYG dan tetap ATS-safe (teks asli/selectable, bukan gambar; layout single-column tanpa tabel/kolom kompleks)

## Struktur Proyek

```
cv-generator/
├── backend/     NestJS API + Prisma + Puppeteer
│   ├── prisma/schema.prisma   model data CV
│   └── src/
│       ├── prisma/            PrismaService (koneksi DB)
│       ├── cv/                CRUD CV (controller, service, DTO)
│       └── pdf/                template HTML CV + PdfService (Puppeteer)
└── frontend/    React + Vite + Tailwind
    └── src/
        ├── components/CvForm.tsx      form builder (semua section)
        ├── components/CvPreview.tsx   live preview (mirror template PDF)
        ├── api/cv.ts                  panggilan API
        └── App.tsx                    layout + tombol simpan/unduh
```

## Setup Database

Database PostgreSQL `database_cv` dengan role `bosani` sudah dibuat. Connection string ada di `backend/.env`:

```
DATABASE_URL="postgresql://bosani:1234567890@localhost:5432/database_cv?schema=public"
```

## Menjalankan Aplikasi

**Backend** (port 3000):
```bash
cd backend
npm install
npx prisma migrate dev   # jika belum pernah dijalankan
npm run start:dev
```

**Frontend** (port 5173, sudah di-proxy ke backend lewat `/api`):
```bash
cd frontend
npm install
npm run dev
```

Buka `http://localhost:5173`.

## API Endpoints

| Method | Path | Keterangan |
|---|---|---|
| GET | `/api/cv` | List semua CV (ringkasan) |
| GET | `/api/cv/:id` | Detail satu CV |
| POST | `/api/cv` | Buat CV baru |
| PUT | `/api/cv/:id` | Update CV |
| DELETE | `/api/cv/:id` | Hapus CV |
| GET | `/api/cv/:id/pdf` | Download CV sebagai PDF |

## Catatan

- Belum ada autentikasi/login — data CV tersimpan tanpa kaitan ke user (sesuai kesepakatan awal, single-user). ID CV terakhir disimpan di `localStorage` browser agar form ter-restore saat reload.
- Template PDF sengaja dibuat sederhana (single column, tanpa ikon/gambar dekoratif, heading standar) agar mudah diparse oleh sistem ATS.
