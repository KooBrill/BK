import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    // Verify webhook token
    const callbackToken = req.headers.get('x-callback-token');
    if (callbackToken !== process.env.XENDIT_WEBHOOK_TOKEN) {
      console.error('Invalid webhook token');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { 
      external_id, 
      status, 
      paid_amount, 
      payment_method,
      payment_channel,
      id: invoice_id 
    } = body;

    console.log('Xendit webhook received:', { external_id, status });

    // Map Xendit status to our status
    let paymentStatus = 'pending';
    if (status === 'PAID' || status === 'SETTLED') {
      paymentStatus = 'success';
    } else if (status === 'EXPIRED') {
      paymentStatus = 'expired';
    } else if (status === 'FAILED') {
      paymentStatus = 'failed';
    }

    // Update payment in database
    const { error: updateError } = await supabase
      .from('payments')
      .update({
        status: paymentStatus,
        paid_amount: paid_amount,
        payment_method: payment_method,
        payment_channel: payment_channel,
        updated_at: new Date().toISOString(),
      })
      .eq('external_id', external_id);

    if (updateError) {
      console.error('Failed to update payment:', updateError);
      throw updateError;
    }

    // If payment success, update project status
    if (paymentStatus === 'success') {
      const { data: payment } = await supabase
        .from('payments')
        .select('project_id')
        .eq('external_id', external_id)
        .single();

      if (payment) {
        // Update project to paid & in progress
        await supabase
          .from('projects')
          .update({ 
            payment_status: 'paid',
            status: 'on_progress',
            updated_at: new Date().toISOString(),
          })
          .eq('id', payment.project_id);

        console.log(`Project ${payment.project_id} marked as paid`);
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
