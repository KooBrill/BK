import { NextRequest, NextResponse } from 'next/server';
import { Payout, generateExternalId } from '@/lib/xendit';
import { supabase } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const { projectId, contractorId, amount, description } = await req.json();

    // Validate input
    if (!projectId || !contractorId || !amount) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get contractor bank details
    const { data: contractor, error: contractorError } = await supabase
      .from('profiles')
      .select('full_name, email, bank_name, bank_account_number, bank_account_holder')
      .eq('id', contractorId)
      .single();

    if (contractorError || !contractor) {
      console.error('Contractor not found:', contractorError);
      return NextResponse.json(
        { success: false, error: 'Contractor not found' },
        { status: 404 }
      );
    }

    // Check if bank info is complete
    if (!contractor.bank_name || !contractor.bank_account_number || !contractor.bank_account_holder) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Contractor bank information incomplete. Please ask contractor to update profile.' 
        },
        { status: 400 }
      );
    }

    const externalId = generateExternalId('DISB', projectId);

    // Create payout / disbursement
    const disbursement = await Payout.createPayout({
      idempotencyKey: externalId,
      data: {
        referenceId: externalId,
        channelCode: contractor.bank_name.toUpperCase(), // e.g. 'BCA', 'MANDIRI', 'BNI'
        channelProperties: {
          accountHolderName: contractor.bank_account_holder,
          accountNumber: contractor.bank_account_number,
        },
        amount: amount,
        currency: 'IDR',
        description: description || `Pembayaran Project #${projectId} - BangunKarya`,
        receiptNotification: {
          emailTo: [contractor.email],
        }
      }
    });

    // Save disbursement record
    const { error: dbError } = await supabase.from('disbursements').insert({
      external_id: externalId,
      disbursement_id: disbursement.id,
      project_id: projectId,
      contractor_id: contractorId,
      amount: amount,
      status: 'pending',
    });

    if (dbError) {
      console.error('Failed to save disbursement:', dbError);
      throw new Error('Failed to save disbursement record');
    }

    return NextResponse.json({
      success: true,
      disbursementId: disbursement.id,
      externalId: externalId,
      status: disbursement.status,
      message: 'Disbursement initiated successfully',
    });
  } catch (error: any) {
    console.error('Disbursement error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Failed to create disbursement' 
      },
      { status: 500 }
    );
  }
}
