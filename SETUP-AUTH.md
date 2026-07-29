# 🔐 Setup Authentication - Email & GitHub (Account Linking)

Dokumentasi lengkap untuk mengaktifkan login dengan Email dan GitHub yang bisa di-link ke akun yang sama.

---

## 🎯 Fitur yang Diaktifkan

- ✅ Login dengan Email + Password
- ✅ Login dengan GitHub OAuth
- ✅ **Account Linking**: User dengan email yang sama otomatis ter-link
  - Contoh: Jika user daftar dengan `user@example.com` via email, lalu login dengan GitHub yang emailnya juga `user@example.com`, akan jadi 1 akun yang sama
- ✅ Auto-create profile di database saat login pertama kali

---

## 📋 Setup di Dokploy

### 1️⃣ Environment Variables - Next.js App

Di **Dokploy Dashboard** → Aplikasi Next.js Anda → **Environment Variables**, tambahkan:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-supabase-domain.com
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

**Cara dapat nilai:**
- Buka Supabase project di Dokploy
- Akses Supabase Studio: `https://your-supabase-domain.com`
- Masuk ke **Settings** → **API**
- Copy **URL** dan **anon public key**

---

### 2️⃣ Environment Variables - Supabase App

Di **Dokploy Dashboard** → Aplikasi Supabase Anda → **Environment Variables**, tambahkan/update:

```env
# Site Configuration
SITE_URL=https://your-nextjs-app.com
ADDITIONAL_REDIRECT_URLS=https://your-nextjs-app.com/verify,http://localhost:3000/verify

# Email Auth Configuration (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-gmail-app-password
SMTP_ADMIN_EMAIL=admin@bangunkarya.com

# Enable Email Signup
ENABLE_EMAIL_SIGNUP=true
ENABLE_EMAIL_AUTOCONFIRM=false
MAILER_AUTOCONFIRM=false

# GitHub OAuth Configuration
GOTRUE_EXTERNAL_GITHUB_ENABLED=true
GOTRUE_EXTERNAL_GITHUB_CLIENT_ID=your-github-client-id
GOTRUE_EXTERNAL_GITHUB_SECRET=your-github-client-secret
GOTRUE_EXTERNAL_GITHUB_REDIRECT_URI=https://your-supabase-domain.com/auth/v1/callback

# Account Linking (PENTING!)
# Set ke false agar otomatis link accounts dengan email yang sama
GOTRUE_SECURITY_MANUAL_LINKING_ENABLED=false

# Security
JWT_EXPIRY=3600
REFRESH_TOKEN_ROTATION_ENABLED=true
SECURITY_REFRESH_TOKEN_REUSE_INTERVAL=10
```

**Catatan SMTP Gmail:**
- Jangan pakai password Gmail biasa
- Gunakan **App Password**: 
  1. Buka https://myaccount.google.com/apppasswords
  2. Generate App Password untuk "Mail"
  3. Copy password 16 digit tanpa spasi

---

### 3️⃣ Setup GitHub OAuth App

1. Buka: https://github.com/settings/developers
2. Klik **OAuth Apps** → **New OAuth App**
3. Isi form:
   ```
   Application name: BangunKarya
   Homepage URL: https://your-nextjs-app.com
   Authorization callback URL: https://your-supabase-domain.com/auth/v1/callback
   ```
4. Klik **Register application**
5. Copy **Client ID**
6. Klik **Generate a new client secret** → Copy **Client Secret**
7. Paste kedua nilai ini ke environment variables Supabase (langkah 2)

---

### 4️⃣ Setup Database (SQL)

Jalankan SQL script yang sudah disediakan:

1. Akses Supabase Studio: `https://your-supabase-domain.com`
2. Login dengan credentials Supabase Anda
3. Masuk ke **SQL Editor**
4. Copy-paste isi file `supabase-account-linking.sql`
5. Klik **Run**

**Apa yang dilakukan SQL script:**
- Membuat trigger untuk auto-create profile saat user baru signup
- Setup Row Level Security (RLS) policies
- Enable account linking berdasarkan email

---

### 5️⃣ Restart Aplikasi

Setelah semua konfigurasi selesai:

1. **Restart Supabase** di Dokploy (agar env vars diterapkan)
2. **Restart Next.js app** di Dokploy (agar env vars terbaca)
3. Tunggu kedua aplikasi selesai restart

---

## 🧪 Testing

### Test Email Auth:
1. Buka `https://your-nextjs-app.com/register`
2. Daftar dengan email, misal: `test@example.com`
3. Cek inbox email untuk kode OTP / link verifikasi
4. Masukkan OTP atau klik link
5. Seharusnya redirect ke dashboard

### Test GitHub OAuth:
1. Buka `https://your-nextjs-app.com/login`
2. Klik tombol **GitHub**
3. Authorize aplikasi di GitHub
4. Seharusnya redirect ke aplikasi dan otomatis login

### Test Account Linking:
1. Daftar dengan email: `user@example.com` (via register)
2. Logout
3. Login dengan GitHub yang emailnya juga: `user@example.com`
4. Cek di database, seharusnya hanya ada 1 profile dengan ID yang sama
5. User bisa login dengan email atau GitHub, tetap ke akun yang sama

---

## 🔍 Troubleshooting

### Email tidak terkirim:
- Cek SMTP configuration benar
- Pastikan Gmail App Password benar (bukan password biasa)
- Cek logs Supabase di Dokploy untuk error SMTP

### GitHub OAuth error:
- Pastikan Callback URL di GitHub OAuth App sama persis dengan `https://your-supabase-domain.com/auth/v1/callback`
- Cek Client ID dan Secret sudah benar di Supabase env vars
- Pastikan `GOTRUE_EXTERNAL_GITHUB_ENABLED=true`

### Profile tidak terbuat otomatis:
- Pastikan SQL script sudah dijalankan
- Cek trigger `on_auth_user_created` ada di database
- Cek logs Supabase untuk error

### Account tidak ter-link:
- Pastikan `GOTRUE_SECURITY_MANUAL_LINKING_ENABLED=false` di Supabase env vars
- Email di GitHub harus verified dan match dengan email account

---

## 📝 Development Lokal

File `.env.local` sudah dibuat untuk development lokal. Pastikan sudah diisi:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-supabase-domain.com
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

Untuk GitHub OAuth di localhost:
- Buat OAuth App terpisah untuk development
- Set callback URL: `https://your-supabase-domain.com/auth/v1/callback` (tetap pakai Supabase production)
- Set homepage URL: `http://localhost:3000`

---

## 🎉 Selesai!

Sekarang aplikasi BangunKarya sudah support:
- ✅ Login dengan Email
- ✅ Login dengan GitHub
- ✅ Account Linking otomatis
- ✅ Auto-create profile di database

**Next Steps:**
- Test semua flow login
- Setup Google OAuth (opsional, mirip dengan GitHub)
- Customize email templates di Supabase
- Add more OAuth providers jika perlu

---

## 📞 Support

Jika ada masalah:
1. Cek logs di Dokploy (Supabase & Next.js)
2. Cek browser console untuk error
3. Cek Supabase Studio untuk data users & profiles

**Happy Coding! 🚀**
