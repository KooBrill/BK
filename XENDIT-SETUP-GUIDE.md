# 🚀 XENDIT SETUP GUIDE - BangunKarya

## ✅ CHECKLIST SETUP (30 MENIT)

### Phase 1: Registrasi & Konfigurasi (10 menit)

#### 1. Daftar Akun Xendit
```
✅ Buka: https://dashboard.xendit.co/register
✅ Isi form:
   - Email
   - Password
   - Business Name: BangunKarya
   - Business Type: Marketplace
✅ Verify email
✅ Login ke dashboard
```

#### 2. Get API Keys
```
✅ Dashboard → Settings → Developers → API Keys
✅ Copy:
   - Secret Key (xnd_development_...)
   - Public Key (xnd_public_development_...)
✅ Simpan sementara di notepad
```

#### 3. Generate Webhook Token
```bash
# Windows PowerShell
✅ -join ((48..57) + (97..102) | Get-Random -Count 32 | ForEach-Object {[char]$_})

# Atau gunakan: https://randomkeygen.com/
# Pilih "256-bit WPA Key"
```

---

### Phase 2: Install Dependencies (5 menit)

#### 1. Install Xendit Package
```bash
# Buka terminal (PowerShell as Administrator)
npm install xendit-node
```

#### 2. Copy Environment Variables
```bash
# Copy template
copy .env.xendit.example .env.local

# Atau buat manual:
# 1. Buka .env.xendit.example
# 2. Copy isinya
# 3. Paste ke .env.local (create if not exists)
# 4. Replace semua placeholder values
```

#### 3. Update .env.local
```env
# Paste API keys yang tadi kamu copy
XENDIT_SECRET_KEY=xnd_development_paste_disini
NEXT_PUBLIC_XENDIT_PUBLIC_KEY=xnd_public_development_paste_disini
XENDIT_WEBHOOK_TOKEN=paste_generated_token_disini
XENDIT_IS_PRODUCTION=false

# Keep existing Supabase vars
NEXT_PUBLIC_SUPABASE_URL=https://supa.muimsa.tech
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_existing_key
```

---

### Phase 3: Database Setup (5 menit)

#### 1. Run SQL Schema
```
✅ Buka Supabase Dashboard: https://supa.muimsa.tech
✅ Go to: SQL Editor
✅ Click: New Query
✅ Copy isi file: xendit-database-schema.sql
✅ Paste ke SQL Editor
✅ Click: Run
✅ Success message muncul ✅
```

#### 2. Verify Tables Created
```sql
-- Check payments table
SELECT * FROM payments LIMIT 1;

-- Check disbursements table
SELECT * FROM disbursements LIMIT 1;

-- Check profiles has bank columns
SELECT bank_name, bank_account_number FROM profiles LIMIT 1;
```

---

### Phase 4: Setup Webhook (5 menit)

#### Option A: Local Testing (Ngrok)

```bash
# 1. Install ngrok: https://ngrok.com/download
# 2. Run your app
npm run dev

# 3. In another terminal:
ngrok http 3000

# 4. Copy ngrok URL (https://xxxx.ngrok.io)
# 5. Go to Xendit Dashboard
# 6. Settings → Webhooks → Add Webhook
# 7. URL: https://xxxx.ngrok.io/api/payment/xendit/webhook
# 8. Events: Select "Invoice Paid"
# 9. Verification Token: Paste XENDIT_WEBHOOK_TOKEN
# 10. Save
```

#### Option B: Production (After Deploy)

```
✅ Deploy app to production
✅ Get production URL (e.g., https://bankar.muimsa.tech)
✅ Xendit Dashboard → Settings → Webhooks
✅ Add Webhook URL:
   https://bankar.muimsa.tech/api/payment/xendit/webhook
✅ Select Events: Invoice Paid, Invoice Expired
✅ Verification Token: Your XENDIT_WEBHOOK_TOKEN
✅ Save
```

---

### Phase 5: Testing (5 menit)

#### 1. Start Development Server
```bash
npm run dev
```

#### 2. Test Payment Flow
```
✅ Login sebagai Owner
✅ Buka project yang sudah dibuat
✅ Klik "BAYAR PROYEK"
✅ API akan create Xendit invoice
✅ Redirect ke Xendit payment page
✅ Pilih payment method (test mode):
   - Virtual Account (BCA)
   - E-Wallet (OVO)
   - Credit Card (4000 0000 0000 0002)
✅ Complete payment
✅ Redirect ke /payment/success
✅ Check database: status = 'success' ✅
```

#### 3. Test Disbursement Flow
```
✅ Login sebagai Contractor
✅ Update profile → Add bank info:
   - Bank Name: BCA
   - Account Number: 1234567890
   - Account Holder: Nama Contractor
✅ Save
✅ Login sebagai Owner
✅ Approve milestone di project
✅ API trigger disbursement
✅ Check: Dana "transferred" ke contractor ✅
```

---

## 🧪 SANDBOX TEST DATA

### Credit Card (Always Success)
```
Card Number: 4000 0000 0000 0002
CVV: 123
Exp Date: 12/25
Cardholder: Test User

Status: SUCCESS ✅
```

### Virtual Account
```
Bank: BCA
VA Number: Auto-generated
Amount: Any

Payment: Otomatis success dalam 1-2 menit
```

### E-Wallet (OVO)
```
Phone: 08123456789
PIN: 000000

Status: AUTO SUCCESS ✅
```

### QRIS
```
Scan QR code
Auto success di sandbox
```

---

## 📁 FILE STRUCTURE

```
d:\bankar\BK\
├── src/
│   ├── lib/
│   │   └── xendit.ts ✅ (Created)
│   ├── app/
│   │   ├── api/
│   │   │   └── payment/
│   │   │       └── xendit/
│   │   │           ├── create/
│   │   │           │   └── route.ts ✅ (Created)
│   │   │           ├── webhook/
│   │   │           │   └── route.ts ✅ (Created)
│   │   │           └── disburse/
│   │   │               └── route.ts ✅ (Created)
│   │   └── payment/
│   │       ├── success/
│   │       │   └── page.tsx ✅ (Created)
│   │       └── failed/
│   │           └── page.tsx ✅ (Created)
├── .env.xendit.example ✅ (Created)
├── xendit-database-schema.sql ✅ (Created)
└── XENDIT-SETUP-GUIDE.md ✅ (This file)
```

---

## 🎯 NEXT STEPS

### 1. Manual Steps Required:
```
⏳ Run: npm install xendit-node
⏳ Copy .env.xendit.example to .env.local
⏳ Fill in your Xendit API keys
⏳ Run SQL schema in Supabase
⏳ Setup webhook URL in Xendit dashboard
```

### 2. Add Payment Button to Project Page

**File**: `src/app/project/[id]/page.tsx`

```tsx
// Add this function
const handlePayment = async () => {
  try {
    const res = await fetch('/api/payment/xendit/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        projectId: project.id,
        amount: project.budget,
        userId: user.id,
        userName: user.full_name,
        userEmail: user.email,
      }),
    });

    const data = await res.json();
    
    if (data.success) {
      // Redirect to Xendit invoice page
      window.location.href = data.invoiceUrl;
    } else {
      alert('Gagal membuat invoice: ' + data.error);
    }
  } catch (error) {
    console.error(error);
    alert('Terjadi kesalahan');
  }
};

// Add button in JSX
<button
  onClick={handlePayment}
  className="px-8 py-4 bg-primary text-white rounded-2xl font-bold"
>
  BAYAR PROYEK
</button>
```

### 3. Add Bank Info Form for Contractor

**File**: `src/app/contractor/profile/page.tsx`

```tsx
// Add to contractor profile form
<div className="space-y-4">
  <h3 className="text-xl font-bold">Informasi Bank</h3>
  
  <div>
    <label className="block text-sm font-bold mb-2">Nama Bank</label>
    <select
      value={bankName}
      onChange={(e) => setBankName(e.target.value)}
      className="w-full p-4 bg-gray-50 rounded-2xl"
    >
      <option value="">Pilih Bank</option>
      <option value="BCA">BCA</option>
      <option value="MANDIRI">Mandiri</option>
      <option value="BNI">BNI</option>
      <option value="BRI">BRI</option>
      <option value="CIMB">CIMB Niaga</option>
      <option value="PERMATA">Permata</option>
    </select>
  </div>

  <div>
    <label className="block text-sm font-bold mb-2">Nomor Rekening</label>
    <input
      type="text"
      value={accountNumber}
      onChange={(e) => setAccountNumber(e.target.value)}
      placeholder="1234567890"
      className="w-full p-4 bg-gray-50 rounded-2xl"
    />
  </div>

  <div>
    <label className="block text-sm font-bold mb-2">Nama Pemegang Rekening</label>
    <input
      type="text"
      value={accountHolder}
      onChange={(e) => setAccountHolder(e.target.value)}
      placeholder="Sesuai buku tabungan"
      className="w-full p-4 bg-gray-50 rounded-2xl"
    />
  </div>
</div>
```

---

## ⚠️ TROUBLESHOOTING

### Error: "Cannot load xendit-node"
```bash
# Solution:
npm install xendit-node --save
```

### Error: "Invalid secret key"
```
# Check:
✅ API key starts with xnd_development_ (sandbox)
✅ No extra spaces in .env.local
✅ Restart dev server after changing .env
```

### Webhook tidak terima notifikasi
```
# Check:
✅ Ngrok tunnel is running
✅ Webhook URL is correct
✅ Verification token matches
✅ Check Xendit Dashboard → Webhooks → Logs
```

### Payment status tidak update
```
# Check:
✅ Webhook handler working
✅ Database connection OK
✅ Check Supabase logs
✅ Verify external_id matches
```

---

## 📞 SUPPORT

### Xendit Documentation
- Main Docs: https://developers.xendit.co/
- API Reference: https://developers.xendit.co/api-reference/
- Sandbox Testing: https://developers.xendit.co/guides/testing-guide

### BangunKarya Support
- Email: support@bangunkarya.com
- Dokumentasi: Check other .md files in this project

---

## ✅ CHECKLIST FINAL

Before going to production:

- [ ] All sandbox tests passed
- [ ] Database schema applied
- [ ] Webhook handler tested
- [ ] Payment flow working
- [ ] Disbursement flow working
- [ ] Error handling implemented
- [ ] Logging setup
- [ ] Production API keys ready
- [ ] Production webhook URL configured
- [ ] Business verification completed (Xendit)

---

**SETUP COMPLETE! 🎉**

Ready untuk testing di sandbox mode!

