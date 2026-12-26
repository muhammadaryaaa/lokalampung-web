# Dokumentasi API — LokaLampung v2

Seluruh endpoint berjalan di server Next.js (`src/app/api/`) tanpa memerlukan autentikasi pengunjung.

## 1. `GET /api/health`
Memeriksa kesiapan server, jumlah entri dataset, cakupan wilayah, dan status aktif/nonaktif AI Tanya Loka.

**Contoh Respons (200 OK):**
```json
{
  "status": "ok",
  "service": "lokalampung-web",
  "entries": 73,
  "regions": 15,
  "aiEnabled": false,
  "timestamp": "2026-12-08T16:20:00.000Z"
}
```

## 2. `POST /api/contributions`
Menerima pengajuan kontribusi atau koreksi budaya ke antrean moderasi (`pending_review`).
- **Validasi:** Skema Zod (`senderName`, `cultureName`, `category`, `regionId`, `description`, `sourceReference`, `attachmentName`, `attachmentSizeBytes <= 2MB`, `consent === true`).
- **Proteksi Spam:** Honeypot field `website` harus kosong + rate limiting in-memory (maksimal 5 kiriman per 10 menit per IP).
- **Sanitasi:** Menghapus karakter tag HTML `<` `>` sebelum disimpan.

**Respons:** `201 Created` dengan `id` tiket, `status: "pending_review"`, dan `storage`
(`"supabase"` bila `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` terisi di server,
atau `"local-file"` sebagai fallback pengembangan lokal), atau `400`/`429`/`503`.
Bila Supabase terkonfigurasi tetapi tidak dapat diakses, responsnya `503` dan kiriman
tidak diam-diam dialihkan ke berkas lokal.

## 2b. `GET /api/contributions` (moderator)
Membaca antrean moderasi. Wajib header `x-admin-token: <ADMIN_MODERATION_TOKEN>`
(atau `Authorization: Bearer <token>`); tanpa token yang benar membalas `401`,
dan bila token belum diatur di server membalas `503`.
Query `?status=pending_review|approved|rejected|all` (default `pending_review`, maks 200 baris, terbaru dulu).
Respons: `{ ok, storage, status, count, contributions: [...] }` dengan header `Cache-Control: no-store`.

## 2c. `PATCH /api/contributions` (moderator)
Mengubah status kiriman. Header token sama seperti GET.
Body: `{ "id": "...", "status": "approved" | "rejected" }` (divalidasi Zod).
Respons: `200` dengan baris terbaru (termasuk `reviewedAt`), `400` bila body tidak valid,
`404` bila ID tidak ditemukan. Panel siap pakai: `/admin/kontribusi` (noindex).

## 3. `POST /api/tanya-loka`
Asisten budaya **Tanya Loka** berbasis basis pengetahuan LokaLampung.
- **Request Body:** `{ "question": "string (2..500 karakter)" }`
- **Jika `GEMINI_API_KEY` tersedia di server:** Menjawab pertanyaan menggunakan Gemini API dengan konteks terbatas pada entri LokaLampung yang relevan, disertai referensi tautan.
- **Jika `GEMINI_API_KEY` tidak dikonfigurasi:** Mengembalikan `aiActive: false`, `mode: "local-knowledge-search"`, pemberitahuan transparan, serta daftar referensi terverifikasi dari pencarian lokal. API key tidak pernah dikirim ke frontend.
