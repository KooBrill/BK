# 💬 CHAT & 💳 MIDTRANS INTEGRATION GUIDE

---

## 💬 CARA KONTRAKTOR & PEMILIK BERBICARA

### ✅ CHAT SUDAH ADA & BERFUNGSI!

**File**: `src/app/chat/page.tsx`

### 🎯 Fitur Chat:

#### 1. **Real-time Messaging** ⚡
- Menggunakan Supabase Realtime
- Message langsung muncul tanpa refresh
- Status "dibaca" (✓✓) & "terkirim" (✓)

#### 2. **Conversation Sidebar** 📋
- List semua percakapan
- Last message preview
- Unread counter (badge merah)
- Search conversation

#### 3. **Chat Features** ✨
- Send text messages
- Timestamp per message
- Date separator
- Auto-scroll to bottom
- Optimistic updates
- Typing indicator ready

---

## 📱 CARA MENGGUNAKAN CHAT

### A. **Dari Halaman Contractor Detail**

```
Owner buka /contractors/[id]
  ↓
Klik button "TINGGALKAN PESAN"
  ↓
Redirect ke: /chat?to=[contractor_id]
  ↓
Auto-open conversation dengan contractor
  ↓
Langsung bisa chat! 💬
```

### B. **Dari Dashboard**

```
Owner/Contractor klik menu "Chat"
  ↓
Buka /chat
  ↓
Sidebar menampilkan semua percakapan
  ↓
Klik salah satu conversation
  ↓
Chat terbuka
```

### C. **First Time Chat**

```
Belum pernah chat dengan user X
  ↓
Klik "TINGGALKAN PESAN" atau "KONSULTASI"
  ↓
Redirect ke /chat?to=[user_id]
  ↓
Auto-create conversation baru
  ↓
Langsung bisa chat!
```

---

## 🗃️ DATABASE STRUCTURE (Chat)

### Table: `messages`
```sql
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sender_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  receiver_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Index untuk performance
CREATE INDEX idx_messages_sender ON messages(sender_id);
CREATE INDEX idx_messages_receiver ON messages(receiver_id);
CREATE INDEX idx_messages_read ON messages(receiver_id, is_read);
```

### Real-time Subscription:
```javascript
supabase
  .channel('chat-[conv_id]')
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'messages',
    filter: `receiver_id=eq.${currentUser.id}`
  }, (payload) => {
    // Update UI dengan message baru
  })
  .subscribe();
```

---

## 🔗 INTEGRASI CHAT KE PROJECT

### Update Link "KONSULTASI" di Contractor Card:

**File**: `src/app/contractors/page.tsx`

```tsx
// Ganti button KONSULTASI
<Link 
  href={`/chat?to=${contractor.id}`} 
  className="px-6 py-3 bg-secondary text-white rounded-xl text-xs font-bold hover:bg-primary transition-colors flex items-center gap-2"
>
  KONSULTASI <MessageSquare size={14} />
</Link>
```

### Update Button di Contractor Detail:

**File**: `src/app/contractors/[id]/page.tsx`

```tsx
<Link
  href={`/chat?to=${contractor.id}`}
  className="w-full py-4 bg-white/10 text-white rounded-2xl font-bold text-sm hover:bg-white/20 transition-all flex items-center justify-center gap-2"
>
  <MessageSquare size={18} /> TINGGALKAN PESAN
</Link>
```

---

## 💳 MIDTRANS INTEGRATION GUIDE

### ❓ Apakah Midtrans Ribet?

**JAWABAN: TIDAK! Malah cukup mudah.** ✅

---

## 📝 LANGKAH REGISTRASI MIDTRANS

### 1. **Daftar Akun** (5 menit)

```
Buka: https://dashboard.midtrans.com/register
  ↓
Isi form:
  - Email
  - Password
  - Nama bisnis: BangunKarya
  - Tipe bisnis: Marketplace
  - Phone number
  ↓
Verify email
  ↓
Login ke dashboard
```

### 2. **Pilih Environment** (1 menit)

Midtrans punya 2 environment:

#### A. **Sandbox** (Testing) 🧪
- GRATIS selamanya
- Untuk development & testing
- Pakai kartu kredit dummy
- Tidak ada transaksi real

#### B. **Production** (Live) 🚀
- Butuh verifikasi bisnis
- Dokumen: KTP, NPWP, SK Perusahaan
- Review 1-3 hari kerja
- Transaksi real

**REKOMENDASI**: Mulai dengan **Sandbox** dulu!

### 3. **Get API Keys** (30 detik)

```
Dashboard → Settings → Access Keys
  ↓
Copy:
  - Server Key
  - Client Key
  ↓
Simpan di .env.local
```

---

## ⚙️ SETUP MIDTRANS DI BANGUNKARYA

### 1. Install Package

```bash
npm install midtrans-client
```

### 2. Environment Variables

**File**: `.env.local`

```env
# Midtrans Sandbox (Testing)
MIDTRANS_SERVER_KEY=SB-Mid-server-xxxxxxxxxxxxx
MIDTRANS_CLIENT_KEY=SB-Mid-client-xxxxxxxxxxxxx
MIDTRANS_IS_PRODUCTION=false

# Midtrans Production (Live)
# MIDTRANS_SERVER_KEY=Mid-server-xxxxxxxxxxxxx
# MIDTRANS_CLIENT_KEY=Mid-client-xxxxxxxxxxxxx
# MIDTRANS_IS_PRODUCTION=true
```

### 3. Create Midtrans Config

**File**: `src/lib/midtrans.ts`

```typescript
import midtransClient from 'midtrans-client';

export const snap = new midtransClient.Snap({
  isProduction: process.env.MIDTRANS_IS_PRODUCTION === 'true',
  serverKey: process.env.MIDTRANS_SERVER_KEY || '',
  clientKey: process.env.MIDTRANS_CLIENT_KEY || '',
});

export const core = new midtransClient.CoreApi({
  isProduction: process.env.MIDTRANS_IS_PRODUCTION === 'true',
  serverKey: process.env.MIDTRANS_SERVER_KEY || '',
  clientKey: process.env.MIDTRANS_CLIENT_KEY || '',
});
```

### 4. Create Payment API Route

**File**: `src/app/api/payment/create/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { snap } from '@/lib/midtrans';
import { supabase } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const { projectId, amount, userId, userName, userEmail } = await req.json();

    // Create unique order ID
    const orderId = `ORDER-${projectId}-${Date.now()}`;

    // Midtrans transaction parameter
    const parameter = {
      transaction_details: {
        order_id: orderId,
        gross_amount: amount, // dalam Rupiah
      },
      customer_details: {
        first_name: userName,
        email: userEmail,
      },
      item_details: [
        {
          id: projectId,
          price: amount,
          quantity: 1,
          name: 'Pembayaran Proyek BangunKarya',
        },
      ],
      callbacks: {
        finish: `${process.env.NEXT_PUBLIC_BASE_URL}/payment/success?order_id=${orderId}`,
        error: `${process.env.NEXT_PUBLIC_BASE_URL}/payment/failed`,
        pending: `${process.env.NEXT_PUBLIC_BASE_URL}/payment/pending`,
      },
    };

    // Create transaction
    const transaction = await snap.createTransaction(parameter);

    // Save to database
    await supabase.from('payments').insert({
      order_id: orderId,
      project_id: projectId,
      user_id: userId,
      amount: amount,
      status: 'pending',
      midtrans_token: transaction.token,
      redirect_url: transaction.redirect_url,
    });

    return NextResponse.json({
      success: true,
      token: transaction.token,
      redirect_url: transaction.redirect_url,
    });
  } catch (error: any) {
    console.error('Payment creation error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
```

### 5. Create Payment Notification Handler

**File**: `src/app/api/payment/notification/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { core } from '@/lib/midtrans';
import { supabase } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const notification = await req.json();

    // Verify notification from Midtrans
    const statusResponse = await core.transaction.notification(notification);

    const orderId = statusResponse.order_id;
    const transactionStatus = statusResponse.transaction_status;
    const fraudStatus = statusResponse.fraud_status;

    let paymentStatus = 'pending';

    if (transactionStatus === 'capture') {
      if (fraudStatus === 'accept') {
        paymentStatus = 'success';
      }
    } else if (transactionStatus === 'settlement') {
      paymentStatus = 'success';
    } else if (
      transactionStatus === 'cancel' ||
      transactionStatus === 'deny' ||
      transactionStatus === 'expire'
    ) {
      paymentStatus = 'failed';
    } else if (transactionStatus === 'pending') {
      paymentStatus = 'pending';
    }

    // Update payment status in database
    await supabase
      .from('payments')
      .update({
        status: paymentStatus,
        transaction_status: transactionStatus,
        fraud_status: fraudStatus,
        updated_at: new Date().toISOString(),
      })
      .eq('order_id', orderId);

    // If payment success, update project status
    if (paymentStatus === 'success') {
      const { data: payment } = await supabase
        .from('payments')
        .select('project_id')
        .eq('order_id', orderId)
        .single();

      if (payment) {
        await supabase
          .from('projects')
          .update({ payment_status: 'paid' })
          .eq('id', payment.project_id);
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Notification handler error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
```

### 6. Frontend Payment Button

**File**: `src/app/project/[id]/page.tsx`

```tsx
'use client';
import { useState } from 'react';
import Script from 'next/script';

export default function ProjectDetail() {
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    setLoading(true);
    try {
      // Call API to create transaction
      const res = await fetch('/api/payment/create', {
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
        // Open Midtrans Snap popup
        (window as any).snap.pay(data.token, {
          onSuccess: function(result: any) {
            alert('Pembayaran berhasil!');
            window.location.href = '/payment/success?order_id=' + result.order_id;
          },
          onPending: function(result: any) {
            alert('Pembayaran menunggu konfirmasi');
            window.location.href = '/payment/pending?order_id=' + result.order_id;
          },
          onError: function(result: any) {
            alert('Pembayaran gagal!');
            console.error(result);
          },
          onClose: function() {
            alert('Anda menutup popup pembayaran');
          }
        });
      }
    } catch (error) {
      console.error(error);
      alert('Gagal membuat transaksi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Load Midtrans Snap.js */}
      <Script
        src={`https://app.${process.env.MIDTRANS_IS_PRODUCTION === 'true' ? '' : 'sandbox.'}midtrans.com/snap/snap.js`}
        data-client-key={process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY}
        strategy="lazyOnload"
      />

      {/* Payment Button */}
      <button
        onClick={handlePayment}
        disabled={loading}
        className="px-8 py-4 bg-primary text-white rounded-2xl font-bold"
      >
        {loading ? 'MEMPROSES...' : 'BAYAR SEKARANG'}
      </button>
    </>
  );
}
```

---

## 💾 DATABASE SCHEMA (Payments)

```sql
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id VARCHAR(255) UNIQUE NOT NULL,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  amount DECIMAL(15, 2) NOT NULL,
  status VARCHAR(50) DEFAULT 'pending', -- pending, success, failed
  transaction_status VARCHAR(50), -- Midtrans status
  fraud_status VARCHAR(50), -- Midtrans fraud check
  midtrans_token TEXT,
  redirect_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_payments_order_id ON payments(order_id);
CREATE INDEX idx_payments_project_id ON payments(project_id);
CREATE INDEX idx_payments_user_id ON payments(user_id);
```

---

## 🧪 TESTING DENGAN SANDBOX

### Kartu Kredit Dummy (Sandbox):

```
Card Number: 4811 1111 1111 1114
CVV: 123
Exp Date: 12/25
OTP: 112233

Status: SUCCESS ✅
```

```
Card Number: 4911 1111 1111 1113
CVV: 123
Exp Date: 12/25
OTP: 112233

Status: FAILED ❌
```

### E-Wallet Dummy:

- **GoPay**: Nomor HP apa saja, akan auto-success
- **OVO**: Nomor HP apa saja, akan auto-success
- **DANA**: Nomor HP apa saja, akan auto-success

### Transfer Bank Dummy:

- Pilih bank apa saja
- Akan dapat virtual account number
- Auto-success setelah beberapa detik

---

## 📋 CHECKLIST MIDTRANS

### Setup:
- [ ] Daftar akun Midtrans (Sandbox)
- [ ] Copy Server Key & Client Key
- [ ] Install `midtrans-client` package
- [ ] Tambah env variables
- [ ] Create `src/lib/midtrans.ts`

### Backend:
- [ ] Create API route: `/api/payment/create`
- [ ] Create API route: `/api/payment/notification`
- [ ] Create table `payments` di database
- [ ] Add payment_status column to projects table

### Frontend:
- [ ] Add Snap.js script
- [ ] Create payment button
- [ ] Handle payment callbacks
- [ ] Create success/pending/failed pages

### Testing:
- [ ] Test dengan kartu kredit dummy
- [ ] Test dengan e-wallet dummy
- [ ] Test dengan bank transfer dummy
- [ ] Verify notification handler
- [ ] Check database updates

---

## 🎯 KESIMPULAN

### Chat: ✅ SUDAH ADA & SIAP PAKAI
- Real-time messaging
- Unread counter
- Read receipts
- Search conversation
- Responsive UI

### Midtrans: ✅ MUDAH & CEPAT
- Registrasi: 5 menit
- Setup: 30 menit
- Sandbox gratis selamanya
- Dokumentasi lengkap: https://docs.midtrans.com
- Support bahasa Indonesia

### Alur Payment di BangunKarya:
```
Owner buat proyek
  ↓
Assign contractor
  ↓
Contractor accept
  ↓
Owner klik "BAYAR SEKARANG"
  ↓
Midtrans Snap popup terbuka
  ↓
Owner pilih metode pembayaran:
  - Kartu Kredit/Debit
  - GoPay, OVO, DANA, LinkAja
  - Transfer Bank (BCA, Mandiri, BNI, dll)
  - Alfamart/Indomaret
  ↓
Payment berhasil
  ↓
Webhook ke /api/payment/notification
  ↓
Update status di database
  ↓
Contractor bisa mulai kerja
```

**READY TO IMPLEMENT!** 🚀

