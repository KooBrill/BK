import { NextRequest, NextResponse } from 'next/server';
import { Invoice, generateExternalId } from '@/lib/xendit';
import { supabase } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const { projectId, amount, userId, userName, userEmail } = await req.json();

    // Validate input
    if (!projectId || !amount || !userId || !userEmail) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const externalId = generateExternalId('INV', projectId);
    const platformFee = amount * 0.05; // 5% platform fee

    // Create Xendit Invoice
    const invoice = await Invoice.createInvoice({
      data: {
        externalId: externalId,
        amount: amount,
        payerEmail: userEmail,
        description: `Pembayaran Proyek BangunKarya #${projectId}`,
        currency: 'IDR',
        invoiceDuration: 86400, // 24 hours
        successRedirectUrl: `${process.env.NEXT_PUBLIC_BASE_URL || ''}/payment/success?invoice=${externalId}`,
        failureRedirectUrl: `${process.env.NEXT_PUBLIC_BASE_URL || ''}/payment/failed`,
        customer: {
          givenNames: userName,
          email: userEmail,
        },
        items: [
          {
            name: 'Pembayaran Proyek Konstruksi',
            quantity: 1,
            price: amount,
            category: 'Construction Service',
          },
        ],
        fees: [
          {
            type: 'Platform Fee',
            value: platformFee,
          },
        ],
      }
    });

    // Save to database
    const { error: dbError } = await supabase.from('payments').insert({
      external_id: externalId,
      invoice_id: invoice.id,
      project_id: projectId,
      user_id: userId,
      amount: amount,
      platform_fee: platformFee,
      status: 'pending',
      invoice_url: invoice.invoiceUrl,
    });

    if (dbError) {
      console.error('Database insert error:', dbError);
      throw new Error('Failed to save payment record');
    }

    return NextResponse.json({
      success: true,
      invoiceUrl: invoice.invoiceUrl,
      invoiceId: invoice.id,
      externalId: externalId,
    });
  } catch (error: any) {
    console.error('Xendit invoice creation error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Failed to create payment invoice' 
      },
      { status: 500 }
    );
  }
}
