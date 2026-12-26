// Cadangan tabel kontribusi Supabase ke berkas JSON bertanggal.
// Pakai: SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/backup-supabase.mjs [folder-tujuan]
import fs from "fs";
import path from "path";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib diisi lewat environment.");
  process.exit(1);
}
const destDir = process.argv[2] || path.join(process.cwd(), "backups");
fs.mkdirSync(destDir, { recursive: true });
const res = await fetch(`${url}/rest/v1/culture_contributions?select=*&order=created_at.asc`, {
  headers: { apikey: key, Authorization: `Bearer ${key}` },
});
if (!res.ok) {
  console.error(`Gagal mengambil data: HTTP ${res.status}`);
  process.exit(1);
}
const rows = await res.json();
const stamp = new Date().toISOString().slice(0, 10);
const file = path.join(destDir, `culture-contributions-${stamp}.json`);
fs.writeFileSync(file, JSON.stringify({ exportedAt: new Date().toISOString(), count: rows.length, rows }, null, 2));
console.log(`Cadangan tersimpan: ${file} (${rows.length} baris)`);
