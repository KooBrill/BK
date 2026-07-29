# ⚡ XENDIT QUICK START - 5 LANGKAH MUDAH

## 🎯 YANG SUDAH DIBUAT:

✅ **API Routes**:
- `/api/payment/xendit/create` - Buat invoice
- `/api/payment/xendit/webhook` - Terima notifikasi
- `/api/payment/xendit/disburse` - Transfer ke contractor

✅ **Pages**:
- `/payment/success` - Payment berhasil
- `/payment/failed` - Payment gagal

✅ **Config**:
- `src/lib/xendit.ts` - Xendit client
- `xendit-database-schema.sql` - Database schema
- `.env.xendit.example` - Environment template

---

## 🚀 5 LANGKAH SETUP:

### 1️⃣ INSTALL PACKAGE (1 menit)
```bash
# Buka PowerShell as Administrator
npm install xendit-node
```

### 2️⃣ DAFTAR XENDIT (3 menit)
```
1. Buka: https://dashboard.xendit.co/register
2. Isi email & password
3. Business name: BangunKarya
4. Business type: Marketplace
5. Verify email
6. Login
```

### 3️⃣ COPY API KEYS (1 menit)
```
1. Dashboard → Settings → Developers → API Keys
2. Copy Secret Key (xnd_development_...)
3. Copy Public Key (xnd_public_development_...)
4. Save di notepad
```

### 4️⃣ SETUP ENV VARIABLES (2 menit)
```bash
# Copy template
copy .env.xendit.example .env.local

# Edit .env.local, tambahkan:
XENDIT_SECRET_KEY=xnd_development_paste_disini
NEXT_PUBLIC_XENDIT_PUBLIC_KEY=xnd_public_development_paste_disini
XENDIT_WEBHOOK_TOKEN=generate_random_32_chars
XENDIT_IS_PRODUCTION=false
```

**Generate Webhook Token**:
```powershell
# PowerShell
-join ((48..57) + (97..102) | Get-Random -Count 32 | ForEach-Object {[char]$_})

# Atau pakai: https://randomkeygen.com/
```

### 5️⃣ RUN DATABASE SCHEMA (1 menit)
```
1. Buka: https://supa.muimsa.tech
2. SQL Editor → New Query
3. Copy isi file: xendit-database-schema.sql
4. Paste & Run
5. Success! ✅
```

---

## 🧪 TEST PAYMENT (2 menit)

### Test dengan Credit Card:
```
Card: 4000 0000 0000 0002
CVV: 123
Exp: 12/25
Name: Test User

→ AUTO SUCCESS ✅
```

### Test dengan Virtual Account:
```
Bank: BCA
VA Number: Auto-generated
→ Bayar → AUTO SUCCESS dalam 1 menit ✅
```

### Test dengan E-Wallet:
```
OVO: 08123456789
PIN: 000000
→ AUTO SUCCESS ✅
```

---

## 📝 TODO SETELAH SETUP:

### A. Add Payment Button
**File**: `src/app/project/[id]/page.tsx`

```tsx
const handlePayment = async () => {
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
    window.location.href = data.invoiceUrl; // Redirect ke Xendit
  }
};

// Button
<button onClick={handlePayment}>
  BAYAR SEKARANG
</button>
```

### B. Add Bank Info Form (Contractor)
**File**: `src/app/contractor/profile/page.tsx`

```tsx
// Add 3 fields:
- Bank Name (select: BCA, Mandiri, BNI, BRI, etc)
- Account Number (input)
- Account Holder Name (input)

// Save to profiles table:
- bank_name
- bank_account_number
- bank_account_holder
```

---

## 🎯 FLOW LENGKAP:

```
1. Owner bayar proyek
   ↓
2. API create Xendit invoice
   ↓
3. Owner redirect ke Xendit payment page
   ↓
4. Owner pilih payment method & bayar
   ↓
5. Webhook update status di database
   ↓
6. Project status = 'paid' & 'on_progress'
   ↓
7. Contractor update progress
   ↓
8. Owner approve milestone
   ↓
9. API trigger disbursement
   ↓
10. Dana transfer ke contractor ✅
```

---

## ✅ CHECKLIST:

Setup (Required):
- [ ] npm install xendit-node
- [ ] Daftar Xendit account
- [ ] Copy API keys
- [ ] Setup .env.local
- [ ] Run database schema

Integration (Next):
- [ ] Add payment button di project page
- [ ] Add bank info form untuk contractor
- [ ] Test payment flow
- [ ] Test disbursement flow

---

## 🆘 ERROR COMMON:

### "Cannot find module 'xendit-node'"
```bash
npm install xendit-node
```

### "Invalid API key"
```
Check .env.local:
- Key harus dimulai dengan: xnd_development_
- Tidak ada spasi extra
- Restart dev server setelah edit .env
```

### Webhook tidak terima notif
```
For local testing:
1. Install ngrok: https://ngrok.com/download
2. Run: ngrok http 3000
3. Copy URL (https://xxx.ngrok.io)
4. Xendit Dashboard → Settings → Webhooks
5. Add: https://xxx.ngrok.io/api/payment/xendit/webhook
```

---

## 📚 DOKUMENTASI LENGKAP:

1. **XENDIT-SETUP-GUIDE.md** - Setup detail
2. **MIDTRANS-VS-XENDIT.md** - Comparison
3. **Xendit Docs**: https://developers.xendit.co/

---

**SIAP MULAI! 🚀**

Total setup time: **10 menit**

