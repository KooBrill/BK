# 💳 MIDTRANS vs XENDIT - Perbandingan Lengkap

## 🤔 MANA YANG LEBIH COCOK UNTUK BANGUNKARYA?

---

## 📊 PERBANDINGAN CEPAT

| Fitur | Midtrans | Xendit | Pemenang |
|-------|----------|--------|----------|
| **Registrasi** | 5 menit | 5 menit | 🤝 TIE |
| **Verifikasi Prod** | 1-3 hari | 1-5 hari | ✅ Midtrans |
| **Sandbox** | ✅ Gratis selamanya | ✅ Gratis selamanya | 🤝 TIE |
| **Fee Production** | 2.9% + Rp 2,000 | 2.9% (varies) | 🤝 TIE |
| **Metode Bayar** | 20+ | 30+ | ✅ Xendit |
| **UI Checkout** | Snap (Popup) | Invoice (Hosted) | 🤷 Tergantung |
| **Escrow Built-in** | ❌ Manual | ✅ Disbursement API | ✅ **XENDIT** |
| **Split Payment** | ❌ Tidak ada | ✅ Ada | ✅ **XENDIT** |
| **Virtual Account** | ✅ Ada | ✅ Ada | 🤝 TIE |
| **QRIS** | ✅ Ada | ✅ Ada | 🤝 TIE |
| **Recurring/Subscription** | ✅ Ada | ✅ Ada | 🤝 TIE |
| **Docs Quality** | ⭐⭐⭐⭐⭐ Excellent | ⭐⭐⭐⭐⭐ Excellent | 🤝 TIE |
| **Dashboard UX** | ⭐⭐⭐⭐ Good | ⭐⭐⭐⭐⭐ Better | ✅ Xendit |
| **Indonesia Focus** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ✅ Midtrans |
| **NPM Package** | `midtrans-client` | `xendit-node` | 🤝 TIE |

---

## 🏗️ **UNTUK BANGUNKARYA - CASE KHUSUS**

### Use Case BangunKarya:
```
Owner bayar untuk proyek
  ↓
Dana ditahan (ESCROW)
  ↓
Contractor kerja & update progress
  ↓
Owner approve milestone
  ↓
Dana dicairkan ke contractor (DISBURSEMENT)
```

### ⚠️ **PENTING: ESCROW SYSTEM**

Ini adalah **KEBUTUHAN UTAMA** untuk marketplace seperti BangunKarya!

#### **Midtrans:**
- ❌ Tidak ada built-in escrow
- ⚠️ Harus manual: terima ke akun kamu → transfer manual ke contractor
- 🤔 Ribet untuk scale up
- ⚠️ Risiko tinggi (kamu yang pegang uang customer)

#### **Xendit:**
- ✅ Ada **Disbursement API**
- ✅ Bisa hold dana, lalu transfer otomatis
- ✅ Split payment (bagi hasil langsung)
- ✅ Lebih aman & otomatis
- ✅ Cocok untuk marketplace

---

## 🎯 **REKOMENDASI UNTUK BANGUNKARYA:**

### ⭐ **PILIH XENDIT!** ⭐

### Alasan:

#### 1. **Disbursement API** (CRITICAL!)
```javascript
// Owner bayar Rp 10,000,000
// Dana masuk ke Xendit balance kamu
// Setelah owner approve milestone:

xendit.Disbursement.create({
  external_id: `PAYOUT-${projectId}`,
  bank_code: 'BCA',
  account_holder_name: 'Nama Contractor',
  account_number: '1234567890',
  amount: 10000000,
  description: 'Pembayaran Project #123'
});

// Dana langsung ke rekening contractor
// Tanpa kamu harus manual transfer! 🎉
```

#### 2. **Split Payment**
```javascript
// Bisa langsung potong platform fee!
// Misal: 10jt proyek, fee 5%

- Owner bayar: 10,000,000
- Ke contractor: 9,500,000 (95%)
- Ke platform (kamu): 500,000 (5%)
- Otomatis split!
```

#### 3. **Better for Marketplace**
- Xendit designed untuk marketplace (Tokopedia, Traveloka pakai ini)
- Midtrans lebih ke e-commerce biasa
- Xendit punya fitur untuk hold & release funds

#### 4. **Dashboard Lebih Lengkap**
- Real-time balance tracking
- Transaction timeline jelas
- Disbursement history
- Reconciliation tools

---

## ⚙️ **SETUP XENDIT - QUICK START**

### 1. **Registrasi** (5 menit)

```
Buka: https://dashboard.xendit.co/register
  ↓
Isi form:
  - Email
  - Password
  - Business name: BangunKarya
  - Business type: Marketplace
  ↓
Verify email
  ↓
Login → Dashboard
```

### 2. **Get API Keys** (30 detik)

```
Dashboard → Settings → Developers → API Keys
  ↓
Copy:
  - Secret Key (for backend)
  - Public Key (for frontend)
  ↓
Simpan di .env.local
```

### 3. **Install Package**

```bash
npm install xendit-node
```

### 4. **Environment Variables**

**File**: `.env.local`

```env
# Xendit Sandbox (Testing)
XENDIT_SECRET_KEY=xnd_development_xxxxxxxxxxxxx
XENDIT_PUBLIC_KEY=xnd_public_development_xxxxxxxxxxxxx
XENDIT_WEBHOOK_TOKEN=xxxxxxxxxxxxx
XENDIT_IS_PRODUCTION=false

# Xendit Production (Live)
# XENDIT_SECRET_KEY=xnd_production_xxxxxxxxxxxxx
# XENDIT_PUBLIC_KEY=xnd_public_production_xxxxxxxxxxxxx
# XENDIT_WEBHOOK_TOKEN=xxxxxxxxxxxxx
# XENDIT_IS_PRODUCTION=true
```

### 5. **Create Xendit Config**

**File**: `src/lib/xendit.ts`

```typescript
import { Xendit } from 'xendit-node';

export const xendit = new Xendit({
  secretKey: process.env.XENDIT_SECRET_KEY || '',
});

// Services
export const { Invoice, VirtualAccount, EWallet, Disbursement, Balance } = xendit;
```

---

## 💰 **PAYMENT FLOW DENGAN XENDIT**

### **Metode 1: Invoice (Recommended for Marketplace)**

#### Create Invoice API

**File**: `src/app/api/payment/xendit/create/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { Invoice } from '@/lib/xendit';
import { supabase } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const { projectId, amount, userId, userName, userEmail } = await req.json();

    const externalId = `INV-${projectId}-${Date.now()}`;

    // Create invoice
    const invoice = await Invoice.createInvoice({
      externalId: externalId,
      amount: amount,
      payerEmail: userEmail,
      description: `Pembayaran Proyek BangunKarya #${projectId}`,
      currency: 'IDR',
      invoiceDuration: 86400, // 24 hours
      successRedirectUrl: `${process.env.NEXT_PUBLIC_BASE_URL}/payment/success?invoice=${externalId}`,
      failureRedirectUrl: `${process.env.NEXT_PUBLIC_BASE_URL}/payment/failed`,
      customer: {
        givenNames: userName,
        email: userEmail,
      },
      items: [
        {
          name: 'Pembayaran Proyek',
          quantity: 1,
          price: amount,
        },
      ],
      fees: [
        {
          type: 'PLATFORM_FEE', // Your platform fee!
          value: amount * 0.05, // 5% platform fee
        },
      ],
    });

    // Save to database
    await supabase.from('payments').insert({
      external_id: externalId,
      invoice_id: invoice.id,
      project_id: projectId,
      user_id: userId,
      amount: amount,
      status: 'pending',
      invoice_url: invoice.invoiceUrl,
    });

    return NextResponse.json({
      success: true,
      invoiceUrl: invoice.invoiceUrl,
      invoiceId: invoice.id,
    });
  } catch (error: any) {
    console.error('Xendit invoice creation error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
```

#### Webhook Handler

**File**: `src/app/api/payment/xendit/webhook/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    // Verify webhook signature
    const callbackToken = req.headers.get('x-callback-token');
    if (callbackToken !== process.env.XENDIT_WEBHOOK_TOKEN) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const { external_id, status, paid_amount, payment_method } = body;

    let paymentStatus = 'pending';
    if (status === 'PAID' || status === 'SETTLED') {
      paymentStatus = 'success';
    } else if (status === 'EXPIRED') {
      paymentStatus = 'expired';
    }

    // Update payment in database
    await supabase
      .from('payments')
      .update({
        status: paymentStatus,
        paid_amount: paid_amount,
        payment_method: payment_method,
        updated_at: new Date().toISOString(),
      })
      .eq('external_id', external_id);

    // If payment success, update project & trigger disbursement
    if (paymentStatus === 'success') {
      const { data: payment } = await supabase
        .from('payments')
        .select('project_id')
        .eq('external_id', external_id)
        .single();

      if (payment) {
        // Update project status
        await supabase
          .from('projects')
          .update({ 
            payment_status: 'paid',
            status: 'on_progress'
          })
          .eq('id', payment.project_id);

        // Dana sekarang di Xendit balance kamu
        // Akan dicairkan ke contractor setelah owner approve milestone
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Xendit webhook error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
```

#### Disburse to Contractor

**File**: `src/app/api/payment/xendit/disburse/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { Disbursement } from '@/lib/xendit';
import { supabase } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const { projectId, contractorId, amount } = await req.json();

    // Get contractor bank details
    const { data: contractor } = await supabase
      .from('profiles')
      .select('bank_name, bank_account_number, bank_account_holder')
      .eq('id', contractorId)
      .single();

    if (!contractor) throw new Error('Contractor not found');

    const externalId = `DISB-${projectId}-${Date.now()}`;

    // Create disbursement
    const disbursement = await Disbursement.create({
      externalId: externalId,
      bankCode: contractor.bank_name, // e.g. 'BCA', 'MANDIRI'
      accountHolderName: contractor.bank_account_holder,
      accountNumber: contractor.bank_account_number,
      amount: amount,
      description: `Pembayaran Project #${projectId} - BangunKarya`,
      emailTo: [contractor.email], // Optional: send email notification
      emailCc: [],
      emailBcc: [],
    });

    // Save disbursement record
    await supabase.from('disbursements').insert({
      external_id: externalId,
      project_id: projectId,
      contractor_id: contractorId,
      amount: amount,
      status: 'pending',
      disbursement_id: disbursement.id,
    });

    return NextResponse.json({
      success: true,
      disbursementId: disbursement.id,
      status: disbursement.status,
    });
  } catch (error: any) {
    console.error('Disbursement error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
```

---

## 🗃️ **DATABASE SCHEMA (Xendit)**

```sql
-- Payments table
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  external_id VARCHAR(255) UNIQUE NOT NULL,
  invoice_id VARCHAR(255),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  amount DECIMAL(15, 2) NOT NULL,
  paid_amount DECIMAL(15, 2),
  status VARCHAR(50) DEFAULT 'pending', -- pending, success, expired, failed
  payment_method VARCHAR(100),
  invoice_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Disbursements table
CREATE TABLE disbursements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  external_id VARCHAR(255) UNIQUE NOT NULL,
  disbursement_id VARCHAR(255),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  contractor_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  amount DECIMAL(15, 2) NOT NULL,
  status VARCHAR(50) DEFAULT 'pending', -- pending, completed, failed
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Add to profiles table (for contractor bank info)
ALTER TABLE profiles ADD COLUMN bank_name VARCHAR(100);
ALTER TABLE profiles ADD COLUMN bank_account_number VARCHAR(50);
ALTER TABLE profiles ADD COLUMN bank_account_holder VARCHAR(255);
```

---

## 🧪 **TESTING SANDBOX XENDIT**

### Test Payment Methods:

#### 1. **Virtual Account**
```
Bank: BCA
VA Number: Auto-generated
Bayar: Input amount
→ AUTO SUCCESS dalam 1 menit
```

#### 2. **E-Wallet (OVO)**
```
Phone: 08123456789
→ AUTO SUCCESS
```

#### 3. **QRIS**
```
Scan QR code yang muncul
→ AUTO SUCCESS
```

#### 4. **Credit Card**
```
Card: 4000000000000002
Exp: 12/25
CVV: 123
→ AUTO SUCCESS
```

### Test Disbursement:
```
Bank: BCA
Account: 1234567890
Account Name: Test Contractor
Amount: 1000000
→ AUTO SUCCESS (sandbox)
```

---

## 💡 **FLOW LENGKAP DI BANGUNKARYA**

### 1. **Owner Bayar Proyek**
```
Owner klik "BAYAR PROYEK"
  ↓
Call API: /api/payment/xendit/create
  ↓
Get invoice URL
  ↓
Redirect owner ke Xendit Invoice page
  ↓
Owner pilih metode (VA/E-Wallet/CC/QRIS)
  ↓
Owner bayar
  ↓
Webhook ke /api/payment/xendit/webhook
  ↓
Update status: payment_status = 'paid'
  ↓
Dana masuk ke Xendit Balance kamu (HOLD)
```

### 2. **Contractor Update Progress**
```
Contractor update progress ke 50%
  ↓
Owner review & approve milestone
  ↓
Trigger: /api/payment/xendit/disburse
  ↓
Xendit transfer 50% dana ke contractor
  ↓
Contractor terima notif & dana di rekening
```

### 3. **Complete Project**
```
Contractor update 100% done
  ↓
Owner verify & approve
  ↓
Disburse sisa 50%
  ↓
Project complete
  ↓
Owner kasih review
```

---

## 📋 **CHECKLIST SETUP XENDIT**

### Initial Setup:
- [ ] Daftar akun Xendit (Sandbox)
- [ ] Copy Secret Key & Public Key
- [ ] Install `xendit-node` package
- [ ] Setup env variables
- [ ] Create `src/lib/xendit.ts`

### Payment Features:
- [ ] API route: Create invoice
- [ ] API route: Webhook handler
- [ ] Frontend: Payment button
- [ ] Success/Failed pages
- [ ] Database: payments table

### Disbursement Features:
- [ ] API route: Create disbursement
- [ ] Database: disbursements table
- [ ] Add bank fields to profiles table
- [ ] Contractor profile: bank info form
- [ ] Milestone approval system

### Testing:
- [ ] Test payment VA
- [ ] Test payment E-Wallet
- [ ] Test payment Credit Card
- [ ] Test disbursement
- [ ] Test webhook
- [ ] Verify balance updates

---

## 🎯 **KESIMPULAN FINAL**

### **XENDIT >> MIDTRANS untuk BangunKarya**

#### Kenapa?
1. ✅ **Disbursement API** - Critical untuk marketplace
2. ✅ **Split payment** - Otomatis potong platform fee
3. ✅ **Escrow system** - Hold & release funds
4. ✅ **Better for scaling** - Gampang otomasi
5. ✅ **Dashboard lebih lengkap** - Tracking jelas

#### Midtrans Cocok Untuk:
- E-commerce biasa (langsung jual barang)
- Tidak butuh escrow/hold funds
- Direct payment (bayar → selesai)

#### Xendit Cocok Untuk:
- **Marketplace** (BangunKarya!)
- **Service platform** (butuh approval)
- **Escrow needed** (hold dana dulu)
- **Multi-party payment** (split ke banyak pihak)

---

## 🚀 **REKOMENDASI IMPLEMENTASI**

### Phase 1: Basic Payment (Week 1)
```
✅ Setup Xendit account
✅ Create invoice API
✅ Webhook handler
✅ Payment button di frontend
✅ Test dengan sandbox
```

### Phase 2: Disbursement (Week 2)
```
✅ Add bank info form untuk contractor
✅ Create disbursement API
✅ Milestone approval system
✅ Auto disburse setelah approve
✅ Test end-to-end
```

### Phase 3: Advanced (Week 3+)
```
✅ Split payment (platform fee)
✅ Refund system
✅ Multi-milestone payments
✅ Auto-reconciliation
✅ Move to production
```

---

**PILIHAN TERBAIK: XENDIT! 🏆**

Dokumentasi lengkap: https://developers.xendit.co/

