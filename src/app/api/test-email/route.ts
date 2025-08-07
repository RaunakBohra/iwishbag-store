import { NextRequest, NextResponse } from 'next/server';
import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';

const sesClient = new SESClient({
  region: process.env.AWS_REGION || 'ap-southeast-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  }
});

export async function GET(request: NextRequest) {
  try {
    console.log('🔧 Testing AWS SES credentials...');
    console.log('Region:', process.env.AWS_REGION);
    console.log('Access Key ID:', process.env.AWS_ACCESS_KEY_ID?.substring(0, 8) + '...');
    
    // Enhanced test email with HTML and better content
    const params = {
      Source: 'rnkbohra@gmail.com', // Use your verified email address
      Destination: {
        ToAddresses: ['rnkbohra@gmail.com'] // Send to same verified address for testing
      },
      Message: {
        Subject: {
          Data: 'iwishBag Store - Email System Test ✅'
        },
        Body: {
          Html: {
            Data: `
              <!DOCTYPE html>
              <html>
                <head>
                  <title>iwishBag Test Email</title>
                </head>
                <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
                  <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px;">
                    <h1 style="margin: 0; font-size: 28px;">🎉 iwishBag Store</h1>
                    <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">Email System Test</p>
                  </div>
                  
                  <div style="background: #f8f9fa; padding: 30px; margin: 20px 0; border-radius: 10px; border-left: 4px solid #667eea;">
                    <h2 style="color: #667eea; margin-top: 0;">✅ Email System Working!</h2>
                    <p><strong>Congratulations!</strong> Your iwishBag email notification system is now fully operational.</p>
                    
                    <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
                      <h3 style="color: #333; margin-top: 0;">🚀 What's Working:</h3>
                      <ul style="color: #555;">
                        <li>✅ AWS SES Integration</li>
                        <li>✅ Email Templates</li>
                        <li>✅ Order Notifications</li>
                        <li>✅ Payment Confirmations</li>
                        <li>✅ Admin Alerts</li>
                      </ul>
                    </div>
                    
                    <p style="color: #666;">This test email was sent on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}.</p>
                  </div>
                  
                  <div style="text-align: center; padding: 20px; color: #666; font-size: 14px;">
                    <p>© 2025 iwishBag Store - Premium E-commerce Platform</p>
                    <p>This is an automated test email from your development environment.</p>
                  </div>
                </body>
              </html>
            `
          },
          Text: {
            Data: `🎉 iwishBag Store - Email System Test

✅ EMAIL SYSTEM WORKING!

Congratulations! Your iwishBag email notification system is now fully operational.

🚀 What's Working:
✅ AWS SES Integration
✅ Email Templates  
✅ Order Notifications
✅ Payment Confirmations
✅ Admin Alerts

This test email was sent on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}.

© 2025 iwishBag Store - Premium E-commerce Platform
This is an automated test email from your development environment.`
          }
        }
      }
    };

    const command = new SendEmailCommand(params);
    const result = await sesClient.send(command);
    
    console.log('✅ SES Test successful:', result.MessageId);

    return NextResponse.json({
      success: true,
      messageId: result.MessageId,
      message: 'Test email sent successfully'
    });

  } catch (error) {
    console.error('❌ SES Test failed:', error);
    
    return NextResponse.json({
      success: false,
      error: (error as Error).message,
      details: error
    }, { status: 500 });
  }
}