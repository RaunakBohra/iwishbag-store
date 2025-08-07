import { NextRequest, NextResponse } from 'next/server';
import { createSESTemplates } from '@/lib/email-templates';
import { logApiError, logInfo } from '@/lib/logger';
import { HTTP_STATUS, ERROR_MESSAGES } from '@/lib/constants';

export async function POST(request: NextRequest) {
  try {
    // TODO: In production, add admin authentication
    // const currentUser = await getCurrentUser(request);
    // if (!currentUser || !currentUser.isAdmin) {
    //   return NextResponse.json(
    //     { error: 'Unauthorized - Admin access required' },
    //     { status: HTTP_STATUS.UNAUTHORIZED }
    //   );
    // }

    logInfo('Setting up SES email templates');

    const results = await createSESTemplates();
    
    const successCount = results.filter(r => r.status === 'created' || r.status === 'updated').length;
    const errorCount = results.filter(r => r.status === 'error').length;

    logInfo('SES template setup completed', {
      totalTemplates: results.length,
      successful: successCount,
      errors: errorCount
    });

    return NextResponse.json({
      success: true,
      message: `Email templates setup completed: ${successCount} successful, ${errorCount} errors`,
      results,
      summary: {
        total: results.length,
        successful: successCount,
        errors: errorCount
      }
    });

  } catch (error) {
    logApiError('SES template setup failed', request, error as Error);
    return NextResponse.json(
      { 
        success: false,
        error: ERROR_MESSAGES.INTERNAL_ERROR,
        details: (error as Error).message 
      },
      { status: HTTP_STATUS.INTERNAL_SERVER_ERROR }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Email Templates Setup Endpoint',
    description: 'POST to this endpoint to create/update AWS SES email templates',
    templates: [
      'iwishbag-order-confirmation',
      'iwishbag-order-shipped',
      'iwishbag-order-delivered',
      'iwishbag-order-cancelled',
      'iwishbag-payment-success',
      'iwishbag-payment-failed',
      'iwishbag-welcome',
      'iwishbag-password-reset',
      'iwishbag-account-verification',
      'iwishbag-review-submitted',
      'iwishbag-low-inventory'
    ]
  });
}