# 🏗️ ALUR APLIKASI BANGUNKARYA - DOKUMENTASI LENGKAP

## 📋 DAFTAR ISI
1. [Arsitektur Umum](#arsitektur-umum)
2. [Alur Autentikasi](#alur-autentikasi)
3. [Alur User Journey](#alur-user-journey)
4. [Alur Navigasi](#alur-navigasi)
5. [Alur Data Flow](#alur-data-flow)
6. [Status Checklist](#status-checklist)

---

## 🏛️ ARSITEKTUR UMUM

### Stack Teknologi
- **Frontend**: Next.js 14 (App Router), React, TypeScript
- **Styling**: Tailwind CSS, Framer Motion (animasi)
- **Backend**: Supabase (self-hosted di Dokploy)
- **Auth**: Supabase Auth (Email/Password + OAuth GitHub/Google)
- **Database**: PostgreSQL (via Supabase)
- **Email**: SMTP Hostinger (smtp.hostinger.com:465)

### Struktur Role
1. **Owner** (Pemilik Proyek) - Role default saat register
2. **Contractor** (Kontraktor) - Harus pilih saat register
3. **Admin** - Manage sistem

---

## 🔐 ALUR AUTENTIKASI

### 1. REGISTER (Pendaftaran)
**File**: `src/app/register/page.tsx`

#### Langkah-langkah:
1. User buka `/register`
2. Pilih role: **Owner** atau **Contractor**
3. Isi form:
   - Nama depan & belakang
   - Email
   - No. telepon (min 10 digit)
   - Password (min 8 karakter)
   - Checkbox agree terms & conditions
4. Submit form → Supabase `auth.signUp()`
5. **Ada 2 skenario**:
   
   **A. Email Auto-Confirm** (jika `ENABLE_EMAIL_AUTOCONFIRM=true`):
   - User langsung masuk, redirect ke `/dashboard`
   - Profile auto-created via database trigger
   
   **B. Email Verification Required** (default production):
   - Supabase kirim OTP 6 digit ke email
   - Redirect ke `/verify?email=xxx`
   - User harus input OTP

#### OAuth Alternative:
- Klik button Google/GitHub
- Redirect ke OAuth provider
- Setelah auth, kembali ke `/verify`
- Profile auto-created dengan role default: `owner`

---

### 2. VERIFY (Verifikasi Email)
**File**: `src/app/verify/page.tsx`

#### 3 Skenario:

**A. Via Link Email** (magic link):
- User klik link di email
- URL contains hash token
- Auto verify & redirect success
- Auto-create profile jika belum ada

**B. Via OTP Manual**:
- User masuk ke `/verify?email=xxx`
- Form input 6 digit OTP muncul
- Submit OTP → `supabase.auth.verifyOtp()`
- Success → Tampil success page
- Auto redirect ke `/` setelah 2 detik

**C. OAuth Callback**:
- Setelah OAuth, redirect ke `/verify` dengan hash
- Auto verify session
- Ensure profile exists (create if not)
- Success page

#### Profile Creation:
- Trigger database function: `handle_new_user()`
- Auto-create row di table `profiles`:
  - `id` = user.id
  - `role` = dari metadata atau default 'owner'
  - `full_name` = first_name + last_name
  - `phone` = dari metadata
  - `is_verified` = false (untuk contractor)

---

### 3. LOGIN (Masuk)
**File**: `src/app/login/page.tsx`

#### Langkah-langkah:
1. User buka `/login`
2. Isi email & password
3. Optional: checkbox "Ingat saya"
4. Submit → `supabase.auth.signInWithPassword()`
5. **Success**: Ambil profile untuk cek role
6. **Redirect berdasarkan role**:
   - `admin` → `/admin`
   - `contractor` → `/contractor`
   - `owner` → `/dashboard`
7. **Error**: Tampilkan pesan error

#### OAuth Login:
- Sama seperti register OAuth
- Redirect ke `/verify` untuk OAuth callback

#### Forgot Password:
- Link ke `/forgot-password`
- Input email → kirim reset link
- Reset via `/reset-password?token=xxx`

---

### 4. LOGOUT (Keluar)
**File**: `src/app/logout/page.tsx`, `src/components/Layout.tsx`

#### Langkah-langkah:
1. User klik icon logout di navbar
2. Redirect ke `/logout`
3. Tampil loading state (icon berputar)
4. Execute `supabase.auth.signOut()`
5. Tampil success dengan checkmark hijau
6. Auto redirect ke `/` setelah 2 detik
7. Session cleared, user logged out

#### 3 State UI:
- **Loading**: Animasi logout icon
- **Success**: Checkmark + "Berhasil Keluar!"
- **Error**: Message + button kembali

---

## 👤 ALUR USER JOURNEY

### A. OWNER (PEMILIK PROYEK)

#### 1. First Time Login
**File**: `src/app/dashboard/page.tsx`

- Redirect ke `/dashboard`
- Tampil **Onboarding Tour** (6 langkah):
  1. Welcome
  2. Cari Kontraktor
  3. Buat Proyek
  4. Tugaskan Kontraktor
  5. Pantau Progress
  6. Beri Ulasan
- Tour tersimpan di localStorage (`onboarding_owner`)

#### 2. Dashboard Features
- **Stats Cards**:
  - Total Proyek
  - Proyek Berjalan
  - Proyek Selesai
- **Button**: "MULAI PROYEK BARU"
  - Buka modal form
  - Input: title, desc, location, budget, deadline
  - Submit → Insert ke table `projects`
  - Status default: `planning`
- **List Proyek**:
  - Show semua proyek owner
  - Status badge (planning/on_progress/completed)
  - Progress bar
  - Link detail: `/project/[id]`

#### 3. Cari Kontraktor
**File**: `src/app/contractors/page.tsx`

- Buka `/contractors` (public page)
- **Filter & Search**:
  - Search by nama/lokasi
  - Filter by kategori (Semua, Konstruksi, Interior, dll)
- **Kontraktor Display**:
  - **Jika DB kosong**: Tampil 6 dummy rekomendasi
  - **Jika ada data**: Tampil kontraktor verified dari DB
- **Kontraktor Card**:
  - Avatar/foto
  - Rating & jumlah ulasan
  - Badge verified
  - Kategori & price range
  - Lokasi
  - Button KONSULTASI (untuk real) atau INFO (untuk dummy)
- **Klik Dummy**: Alert info sedang verifikasi
- **Klik Real**: Ke `/contractors/[id]` (detail page)

#### 4. Detail Kontraktor
**File**: `src/app/contractors/[id]/page.tsx`

- Profile kontraktor lengkap
- Bio & info kontak
- Portfolio foto (lightbox viewer)
- Rating & ulasan klien
- **Jika owner logged in**:
  - Button "KONSULTASI SEKARANG"
  - Link chat
  - Bisa tulis/edit ulasan
- **Review System**:
  - Form rating (1-5 stars) + comment
  - Submit → Insert/update ke table `reviews`
  - Tampil list semua review

#### 5. Buat/Kelola Proyek
- Create project dari dashboard
- Assign contractor dari detail proyek
- Monitor progress real-time
- Chat dengan contractor
- Mark complete → beri ulasan

---

### B. CONTRACTOR (KONTRAKTOR)

#### 1. First Time Login
**File**: `src/app/contractor/page.tsx`

- Redirect ke `/contractor`
- Tampil **Onboarding Tour** (6 langkah):
  1. Welcome Kontraktor
  2. Lengkapi Profil
  3. Upload Portfolio
  4. Proses Verifikasi
  5. Terima Permintaan
  6. Update Progress
- Tour tersimpan di localStorage (`onboarding_contractor`)

#### 2. Dashboard Features
- **Stats Cards**:
  - Proyek Aktif
  - Pesan Baru
  - Rating
  - Total Proyek
- **Proyek Berjalan**:
  - List proyek assigned ke contractor
  - Progress bar tiap proyek
  - Deadline & nama klien
  - Link ke detail proyek
- **Quick Actions**:
  - Chat (pesan masuk)
  - Rating display
  - Tips performa

#### 3. Profile Management
**File**: `src/app/contractor/profile/page.tsx`

- Update profile:
  - Avatar upload
  - Full name
  - Phone
  - Location
  - Category (Konstruksi, Interior, dll)
  - Bio/description
  - Price range
- Upload portfolio:
  - Multiple foto hasil karya
  - Title & description
- **Verifikasi**:
  - Contractor submit profile lengkap
  - Admin review & approve
  - Set `is_verified = true`
  - Contractor dapat badge verified

#### 4. Permintaan Proyek
**File**: `src/app/contractor/requests/page.tsx`

- List proyek yang membutuhkan contractor
- Status `pending_contractor`
- Contractor bisa accept/reject
- Accept → Status jadi `on_progress`
- Contractor assigned ke proyek

#### 5. Kelola Proyek
**File**: `src/app/contractor/projects/page.tsx`

- List semua proyek aktif
- Update progress (0-100%)
- Chat dengan owner
- Upload foto progress
- Mark complete → tunggu owner verify

---

### C. ADMIN

#### Dashboard
**File**: `src/app/admin/page.tsx`

- Overview stats sistem
- Manage users
- Verify contractors
- Monitor transaksi
- Handle disputes

---

## 🧭 ALUR NAVIGASI

### Navigation State Logic
**File**: `src/components/Layout.tsx`

#### Active Tab Detection:
```javascript
const isActive = link.path === '/' 
  ? pathname === '/'  // Homepage: exact match
  : pathname === link.path || pathname.startsWith(link.path + '/');
```

#### Contoh:
- Path: `/` → Beranda active ✅
- Path: `/contractors` → Cari Kontraktor active ✅
- Path: `/contractors/123` → Cari Kontraktor tetap active ✅
- Path: `/about` → Tentang Kami active ✅

#### Menu Items:
1. **Beranda** (`/`) - Public
2. **Cari Kontraktor** (`/contractors`) - Public
3. **Tentang Kami** (`/about`) - Public
4. **Login/Register** - Guest only
5. **Dashboard** - Authenticated only
6. **Logout** - Authenticated only

---

### Route Protection
**File**: `src/app/ClientLayout.tsx`

#### Public Pages (No auth required):
- `/` - Homepage
- `/about` - About page
- `/contractors` - Contractors list
- `/contractors/[id]` - Contractor detail
- `/project/[id]` - Project detail (for sharing)
- `/login`, `/register`, `/verify`
- `/forgot-password`, `/reset-password`
- `/terms`, `/privacy`, `/cookies`

#### Protected Pages (Auth required):
- `/dashboard` - Owner only
- `/contractor` - Contractor only
- `/contractor/*` - Contractor pages
- `/admin` - Admin only
- `/admin/*` - Admin pages
- `/chat` - All authenticated users

#### Protection Logic:
1. Check session
2. Check profile role
3. Redirect unauthorized:
   - Not logged in + protected → `/login`
   - Wrong role + role-specific → `/`
4. Show loading only for protected pages

---

## 📊 ALUR DATA FLOW

### 1. Authentication Flow
```
User Register
    ↓
Supabase Auth (email/password or OAuth)
    ↓
Database Trigger: handle_new_user()
    ↓
Auto-create row in profiles table
    ↓
Email OTP sent (if verification required)
    ↓
User verify OTP
    ↓
Session created
    ↓
Redirect to dashboard based on role
```

### 2. Project Creation Flow
```
Owner clicks "Mulai Proyek Baru"
    ↓
Modal form opens
    ↓
Owner fills project details
    ↓
Submit → Insert to projects table
    |
    ├─ owner_id: current user
    ├─ status: 'planning'
    ├─ progress: 0
    └─ contractor_id: null
    ↓
Project appears in owner dashboard
    ↓
Visible to contractors in requests
```

### 3. Contractor Assignment Flow
```
Owner assigns contractor
    ↓
Update projects table
    |
    ├─ contractor_id: selected contractor
    └─ status: 'pending_contractor'
    ↓
Contractor sees in requests
    ↓
Contractor accepts
    ↓
Update projects table
    |
    └─ status: 'on_progress'
    ↓
Project active for both parties
```

### 4. Stats Calculation Flow
```
Homepage/About page load
    ↓
Fetch from Supabase:
    |
    ├─ Count projects (all time)
    |
    ├─ Count contractors (role='contractor' AND is_verified=true)
    |
    └─ Unique cities from contractor locations
        (Extract first part before comma)
    ↓
Display dynamic stats:
    - X+ Proyek Selesai
    - Y+ Kontraktor Terverifikasi
    - Z+ Kota Terjangkau
```

### 5. Review/Rating Flow
```
Owner visits contractor detail page
    ↓
Clicks "Tulis Ulasan"
    ↓
Form: rating (1-5 stars) + comment
    ↓
Submit → Insert to reviews table
    |
    ├─ contractor_id
    ├─ owner_id
    ├─ rating
    └─ comment
    ↓
Trigger recalculates contractor avg rating
    ↓
Update profiles table
    |
    ├─ rating: AVG(reviews.rating)
    └─ reviews_count: COUNT(reviews)
```

---

## ✅ STATUS CHECKLIST

### ✅ COMPLETED FEATURES

#### Authentication & Security
- [x] Email/Password registration
- [x] OAuth (Google + GitHub)
- [x] Email OTP verification
- [x] Forgot/Reset password
- [x] Account linking (same email = 1 account)
- [x] Auto-create profile trigger
- [x] Session management
- [x] Logout with feedback page
- [x] Route protection middleware

#### User Interface
- [x] Landing page with dynamic stats
- [x] Responsive navbar with active states
- [x] Public pages (About, Terms, Privacy, Cookies)
- [x] Contractors listing with search & filter
- [x] Contractor detail page
- [x] Onboarding tours (Owner & Contractor)
- [x] Smooth animations (Framer Motion)
- [x] Floating badges with camera shake effect
- [x] Loading states & skeletons

#### Owner Features
- [x] Owner dashboard
- [x] Create new project (modal form)
- [x] View projects list with stats
- [x] Project detail page
- [x] Search contractors
- [x] View contractor profiles
- [x] Write/edit reviews
- [x] Chat integration (page exists)

#### Contractor Features
- [x] Contractor dashboard
- [x] Profile management page
- [x] Portfolio upload
- [x] View assigned projects
- [x] Project requests page
- [x] Update project progress
- [x] View ratings & reviews
- [x] Verification badge system

#### Data & Integration
- [x] Supabase self-hosted integration
- [x] SMTP email configuration (Hostinger)
- [x] Database triggers & functions
- [x] Real-time stats from database
- [x] Dynamic city extraction
- [x] Dummy data for empty state

#### UI/UX Improvements
- [x] Navigation active state fix
- [x] Logout feedback page
- [x] Recommended contractors (fallback)
- [x] Dummy contractor click handling
- [x] Camera shake animation on badges
- [x] Public page loading optimization

---

### 🔄 CURRENT STATE

#### Working Flows:
1. ✅ Full authentication cycle
2. ✅ Owner can register → verify → login → dashboard
3. ✅ Contractor can register → verify → login → dashboard
4. ✅ Public can browse contractors
5. ✅ Dynamic stats from database
6. ✅ Profile creation & management
7. ✅ Project CRUD operations
8. ✅ Review & rating system
9. ✅ Navigation & routing
10. ✅ Logout with visual feedback

#### Known Behavior:
- **Empty Database**: Shows 6 recommended contractors
- **With Real Data**: Shows actual verified contractors
- **Dummy Contractors**: Click shows info alert, tidak bisa detail
- **Real Contractors**: Bisa lihat detail & konsultasi
- **Stats**: Otomatis update dari database
- **Cities**: Auto-extract dari contractor location field

---

### 🚀 POTENTIAL IMPROVEMENTS

#### Phase 2 Features (Future):
- [ ] Real-time chat implementation (WebSocket/Pusher)
- [ ] Payment gateway integration
- [ ] Escrow system
- [ ] Document upload (quotes, contracts)
- [ ] Project timeline visualization
- [ ] Advanced search filters
- [ ] Notification system
- [ ] Mobile app (React Native)
- [ ] Admin panel full features
- [ ] Dispute resolution system
- [ ] Multi-language support
- [ ] Progressive Web App (PWA)

#### Nice to Have:
- [ ] Dark mode
- [ ] Export project reports (PDF)
- [ ] Calendar integration
- [ ] Geo-location based search
- [ ] Video portfolio
- [ ] Before/after photo slider
- [ ] Contractor availability calendar
- [ ] Auto-matching algorithm
- [ ] Referral program
- [ ] Loyalty points

---

## 🎯 KESIMPULAN

### Alur Sudah Benar ✅
1. **Authentication**: Complete dari register sampai logout
2. **Role-based Access**: Owner, Contractor, Admin terpisah jelas
3. **Navigation**: Active state & routing sudah fix
4. **Data Flow**: From database → UI dinamis
5. **User Experience**: Onboarding, loading states, feedback messages
6. **Empty State Handling**: Fallback ke dummy data
7. **Public Access**: Guest bisa browse, harus login untuk action

### Tidak Ada Bug Major ✅
- Session management: ✅ Bekerja
- Route protection: ✅ Bekerja
- Database integration: ✅ Bekerja
- Email OTP: ✅ Bekerja (setelah GOTRUE fix)
- OAuth: ✅ Bekerja
- Stats calculation: ✅ Bekerja
- Logout flow: ✅ Bekerja dengan feedback

### Ready for Production? 🚀
**HAMPIR SIAP**, perlu:
1. Testing menyeluruh di production environment
2. Security audit (env variables, SQL injection prevention)
3. Performance optimization (caching, lazy loading)
4. Error tracking (Sentry/LogRocket)
5. Analytics setup (Google Analytics/Plausible)
6. Backup strategy
7. Monitoring & alerting

---

**Dokumentasi ini dibuat pada**: 2026-07-09
**Last Updated**: Context transfer conversation
**Status**: ✅ All major flows documented and verified

