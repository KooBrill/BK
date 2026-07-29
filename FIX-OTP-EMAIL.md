# 🔧 Fix: OTP Email Tidak Masuk

## 🎯 Masalah
User daftar dengan email + password tapi **OTP tidak masuk ke email**.

---

## ✅ Solusi Step-by-Step

### 1️⃣ **Cek SMTP Configuration di Dokploy**

Buka **Dokploy Dashboard** → **Supabase App** → **Environment Variables**

Pastikan ada dan benar:

```env
# SMTP Gmail Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-16-digit-app-password
SMTP_ADMIN_EMAIL=admin@bangunkarya.com

# Email Settings
ENABLE_EMAIL_SIGNUP=true
MAILER_AUTOCONFIRM=false
ENABLE_EMAIL_AUTOCONFIRM=false
```

**⚠️ PENTING:**
- `SMTP_PASS` HARUS pakai **App Password**, BUKAN password Gmail biasa
- App Password: 16 digit tanpa spasi

---

### 2️⃣ **Cara Dapat Gmail App Password**

1. Pastikan **2-Step Verification** aktif di akun Gmail
   - Buka: https://myaccount.google.com/security
   - Aktifkan **2-Step Verification** jika belum

2. Generate App Password:
   - Buka: https://myaccount.google.com/apppasswords
   - Pilih **App**: Mail
   - Pilih **Device**: Other (Custom name) → ketik "Supabase BangunKarya"
   - Klik **Generate**
   - Copy **16 digit password** (contoh: `abcd efgh ijkl mnop`)
   - Paste ke `SMTP_PASS` **tanpa spasi**: `abcdefghijklmnop`

---

### 3️⃣ **Restart Supabase App di Dokploy**

Setelah update environment variables:

1. Buka **Dokploy Dashboard**
2. Pilih **Supabase App**
3. Klik tombol **Restart** atau **Redeploy**
4. Tunggu sampai status jadi **Running**

---

### 4️⃣ **Test Email dengan Halaman Test**

Akses: `http://localhost:3000/test-email` atau `https://your-domain.com/test-email`

1. Masukkan email Anda
2. Klik **Test Signup + OTP**
3. Lihat hasilnya:
   - ✅ **Success** → Cek inbox/spam email Anda
   - ❌ **Error** → Lihat pesan error, biasanya masalah SMTP

---

### 5️⃣ **Cek Logs Supabase di Dokploy**

Jika masih error:

1. Buka **Dokploy Dashboard** → **Supabase App** → **Logs**
2. Cari error terkait email/SMTP:
   ```
   SMTP error
   Failed to send email
   Authentication failed
   535 Authentication failed
   Connection timeout
   ```

**Error Umum & Solusi:**

| Error | Penyebab | Solusi |
|-------|----------|--------|
| `535 Authentication failed` | Password salah | Gunakan App Password, bukan password Gmail |
| `Connection timeout` | Port salah atau firewall | Pastikan SMTP_PORT=587 |
| `SMTP not configured` | Env vars belum di-set | Set semua SMTP_* variables |
| `Email not sent` | SMTP_USER salah | Cek email benar & verified |

---

### 6️⃣ **Alternatif SMTP Providers**

Jika Gmail ribet, bisa pakai provider lain:

#### **A. Resend (Recommended - Gratis 3000 email/bulan)**
```env
SMTP_HOST=smtp.resend.com
SMTP_PORT=587
SMTP_USER=resend
SMTP_PASS=your-resend-api-key
```
Daftar: https://resend.com

#### **B. SendGrid (Gratis 100 email/hari)**
```env
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=your-sendgrid-api-key
```
Daftar: https://sendgrid.com

#### **C. Mailgun**
```env
SMTP_HOST=smtp.mailgun.org
SMTP_PORT=587
SMTP_USER=your-mailgun-username
SMTP_PASS=your-mailgun-password
```
Daftar: https://mailgun.com

---

### 7️⃣ **Solusi Cepat: Auto-Confirm (Untuk Development)**

Jika hanya untuk testing dan tidak perlu verifikasi email:

Di **Dokploy** → **Supabase Environment Variables**, ubah:

```env
MAILER_AUTOCONFIRM=true
ENABLE_EMAIL_AUTOCONFIRM=true
```

**Restart Supabase app.**

**Dengan ini:**
- User langsung bisa login tanpa verifikasi
- TIDAK perlu setup SMTP
- **⚠️ JANGAN dipakai di production!**

---

## 🧪 Test Flow Lengkap

Setelah fix:

1. **Daftar** di `/register` dengan email test
2. **Cek email** (inbox atau spam)
3. **Masukkan OTP** atau klik link verifikasi
4. **Redirect** ke dashboard
5. **Login** bisa pakai email + password

---

## 📋 Checklist Final

- [ ] SMTP environment variables sudah di-set di Supabase (Dokploy)
- [ ] SMTP_PASS menggunakan App Password (16 digit)
- [ ] Supabase app sudah di-restart
- [ ] Test dengan `/test-email` → Success
- [ ] Cek email masuk (inbox atau spam)
- [ ] Test signup lengkap sampai verify OTP
- [ ] Test login dengan email + password

---

## 🎉 Selesai!

Kalau masih ada masalah, share:
1. Screenshot error di `/test-email`
2. Logs dari Dokploy (Supabase app)
3. Environment variables yang sudah di-set (sensor password!)

**Good luck! 🚀**
