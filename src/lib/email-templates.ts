// AWS SES Email Templates Configuration
// This file contains the HTML and text templates for SES

export const EMAIL_TEMPLATE_CONFIGS = {
  'iwishbag-order-confirmation': {
    TemplateName: 'iwishbag-order-confirmation',
    Subject: 'Order Confirmation - {{orderNumber}}',
    HtmlPart: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Order Confirmation</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #1f2937; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f9fafb; }
        .order-details { background: white; padding: 15px; border-radius: 8px; margin: 15px 0; }
        .item { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e5e7eb; }
        .total { font-weight: bold; font-size: 1.2em; color: #1f2937; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 0.9em; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>iwishBag Store</h1>
            <h2>Order Confirmation</h2>
        </div>
        
        <div class="content">
            <h3>Hi {{recipientName}},</h3>
            <p>Thank you for your order! We've received your order and will begin processing it soon.</p>
            
            <div class="order-details">
                <h4>Order Details:</h4>
                <p><strong>Order Number:</strong> {{orderNumber}}</p>
                <p><strong>Order Date:</strong> {{orderDate}}</p>
                
                <h4>Items Ordered:</h4>
                {{#items}}
                <div class="item">
                    <div>
                        <strong>{{name}}</strong><br>
                        Quantity: {{quantity}}
                    </div>
                    <div>{{price}} {{currency}}</div>
                </div>
                {{/items}}
                
                <div class="item total">
                    <div>Total:</div>
                    <div>{{orderTotal}} {{currency}}</div>
                </div>
            </div>
            
            {{#shippingAddress}}
            <div class="order-details">
                <h4>Shipping Address:</h4>
                <p>
                    {{name}}<br>
                    {{line1}}<br>
                    {{#line2}}{{line2}}<br>{{/line2}}
                    {{city}}, {{state}} {{postalCode}}<br>
                    {{country}}
                </p>
            </div>
            {{/shippingAddress}}
            
            <p>We'll send you another email with tracking information once your order ships.</p>
            <p>Thank you for choosing iwishBag!</p>
        </div>
        
        <div class="footer">
            <p>iwishBag Store | Visit us at <a href="https://iwishbag.store">iwishbag.store</a></p>
        </div>
    </div>
</body>
</html>`,
    TextPart: `
Hi {{recipientName}},

Thank you for your order! We've received your order and will begin processing it soon.

Order Details:
Order Number: {{orderNumber}}
Order Date: {{orderDate}}

Items Ordered:
{{#items}}
- {{name}} (Qty: {{quantity}}) - {{price}} {{currency}}
{{/items}}

Total: {{orderTotal}} {{currency}}

{{#shippingAddress}}
Shipping Address:
{{name}}
{{line1}}
{{#line2}}{{line2}}{{/line2}}
{{city}}, {{state}} {{postalCode}}
{{country}}
{{/shippingAddress}}

We'll send you another email with tracking information once your order ships.

Thank you for choosing iwishBag!

iwishBag Store
Visit us at https://iwishbag.store
`
  },

  'iwishbag-order-shipped': {
    TemplateName: 'iwishbag-order-shipped',
    Subject: 'Your Order Has Shipped - {{orderNumber}}',
    HtmlPart: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Order Shipped</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #059669; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f0fdf4; }
        .tracking-info { background: white; padding: 20px; border-radius: 8px; margin: 15px 0; text-align: center; }
        .tracking-number { font-size: 1.5em; font-weight: bold; color: #059669; }
        .button { display: inline-block; background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>📦 Your Order Has Shipped!</h1>
        </div>
        
        <div class="content">
            <h3>Hi {{recipientName}},</h3>
            <p>Great news! Your order <strong>{{orderNumber}}</strong> is on its way!</p>
            
            {{#trackingNumber}}
            <div class="tracking-info">
                <h4>Tracking Information</h4>
                <div class="tracking-number">{{trackingNumber}}</div>
                <a href="#" class="button">Track Your Package</a>
                {{#estimatedDelivery}}
                <p><strong>Estimated Delivery:</strong> {{estimatedDelivery}}</p>
                {{/estimatedDelivery}}
            </div>
            {{/trackingNumber}}
            
            <p>We'll notify you again once your package is delivered.</p>
            <p>Thank you for your business!</p>
        </div>
        
        <div class="footer">
            <p>iwishBag Store | Visit us at <a href="https://iwishbag.store">iwishbag.store</a></p>
        </div>
    </div>
</body>
</html>`,
    TextPart: `
Hi {{recipientName}},

Great news! Your order {{orderNumber}} is on its way!

{{#trackingNumber}}
Tracking Number: {{trackingNumber}}
{{#estimatedDelivery}}
Estimated Delivery: {{estimatedDelivery}}
{{/estimatedDelivery}}
{{/trackingNumber}}

We'll notify you again once your package is delivered.

Thank you for your business!

iwishBag Store
Visit us at https://iwishbag.store
`
  },

  'iwishbag-payment-success': {
    TemplateName: 'iwishbag-payment-success',
    Subject: 'Payment Successful - {{amount}} {{currency}}',
    HtmlPart: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Payment Successful</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #10b981; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f0fdf4; }
        .payment-details { background: white; padding: 15px; border-radius: 8px; margin: 15px 0; }
        .success-icon { font-size: 3em; color: #10b981; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="success-icon">✅</div>
            <h1>Payment Successful!</h1>
        </div>
        
        <div class="content">
            <h3>Hi {{recipientName}},</h3>
            <p>Your payment has been processed successfully!</p>
            
            <div class="payment-details">
                <h4>Payment Details:</h4>
                <p><strong>Amount:</strong> {{amount}} {{currency}}</p>
                <p><strong>Payment Method:</strong> {{paymentMethod}}</p>
                {{#transactionId}}
                <p><strong>Transaction ID:</strong> {{transactionId}}</p>
                {{/transactionId}}
                <p><strong>Order ID:</strong> {{orderId}}</p>
            </div>
            
            <p>Your order is now being processed and you'll receive a shipping confirmation soon.</p>
            <p>Thank you for your purchase!</p>
        </div>
        
        <div class="footer">
            <p>iwishBag Store | Visit us at <a href="https://iwishbag.store">iwishbag.store</a></p>
        </div>
    </div>
</body>
</html>`,
    TextPart: `
Hi {{recipientName}},

Your payment has been processed successfully!

Payment Details:
Amount: {{amount}} {{currency}}
Payment Method: {{paymentMethod}}
{{#transactionId}}Transaction ID: {{transactionId}}{{/transactionId}}
Order ID: {{orderId}}

Your order is now being processed and you'll receive a shipping confirmation soon.

Thank you for your purchase!

iwishBag Store
Visit us at https://iwishbag.store
`
  },

  'iwishbag-welcome': {
    TemplateName: 'iwishbag-welcome',
    Subject: 'Welcome to iwishBag!',
    HtmlPart: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Welcome to iwishBag</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #3b82f6; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #eff6ff; }
        .welcome-message { text-align: center; padding: 20px; }
        .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🎉 Welcome to iwishBag!</h1>
        </div>
        
        <div class="content">
            <div class="welcome-message">
                <h3>Hi {{recipientName}},</h3>
                <p>Welcome to iwishBag! We're thrilled to have you join our community.</p>
                <p>Get ready to discover amazing products from around the world, all delivered right to your door.</p>
            </div>
            
            <div style="text-align: center;">
                <a href="https://iwishbag.store/products" class="button">Start Shopping</a>
                <a href="https://iwishbag.store/account" class="button">Manage Account</a>
            </div>
            
            <p>If you have any questions, our support team is here to help!</p>
            <p>Happy shopping!</p>
        </div>
        
        <div class="footer">
            <p>iwishBag Store | Visit us at <a href="https://iwishbag.store">iwishbag.store</a></p>
        </div>
    </div>
</body>
</html>`,
    TextPart: `
Hi {{recipientName}},

Welcome to iwishBag! We're thrilled to have you join our community.

Get ready to discover amazing products from around the world, all delivered right to your door.

Start Shopping: https://iwishbag.store/products
Manage Account: https://iwishbag.store/account

If you have any questions, our support team is here to help!

Happy shopping!

iwishBag Store
Visit us at https://iwishbag.store
`
  },

  'iwishbag-password-reset': {
    TemplateName: 'iwishbag-password-reset',
    Subject: 'Reset Your iwishBag Password',
    HtmlPart: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Password Reset</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #dc2626; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #fef2f2; }
        .reset-button { display: inline-block; background: #dc2626; color: white; padding: 15px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; font-weight: bold; }
        .security-note { background: #fbbf24; padding: 10px; border-radius: 6px; margin: 15px 0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🔒 Password Reset Request</h1>
        </div>
        
        <div class="content">
            <h3>Hi {{recipientName}},</h3>
            <p>We received a request to reset your iwishBag account password.</p>
            
            {{#resetUrl}}
            <div style="text-align: center;">
                <a href="{{resetUrl}}" class="reset-button">Reset Your Password</a>
            </div>
            <p><strong>This link will expire in 1 hour.</strong></p>
            {{/resetUrl}}
            
            {{#resetToken}}
            <p>Alternatively, you can use this reset code: <strong>{{resetToken}}</strong></p>
            {{/resetToken}}
            
            <div class="security-note">
                <strong>Security Note:</strong> If you didn't request this password reset, please ignore this email. Your account remains secure.
            </div>
            
            <p>If you're having trouble, contact our support team.</p>
        </div>
        
        <div class="footer">
            <p>iwishBag Store | Visit us at <a href="https://iwishbag.store">iwishbag.store</a></p>
        </div>
    </div>
</body>
</html>`,
    TextPart: `
Hi {{recipientName}},

We received a request to reset your iwishBag account password.

{{#resetUrl}}
Reset Your Password: {{resetUrl}}
This link will expire in 1 hour.
{{/resetUrl}}

{{#resetToken}}
Alternatively, you can use this reset code: {{resetToken}}
{{/resetToken}}

Security Note: If you didn't request this password reset, please ignore this email. Your account remains secure.

If you're having trouble, contact our support team.

iwishBag Store
Visit us at https://iwishbag.store
`
  }
};

// Utility function to create/update SES templates
export const createSESTemplates = async () => {
  const { SESClient, CreateTemplateCommand, UpdateTemplateCommand } = await import('@aws-sdk/client-ses');
  
  const sesClient = new SESClient({
    region: process.env.AWS_REGION || 'ap-southeast-1',
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
    }
  });

  const results = [];

  for (const [templateName, config] of Object.entries(EMAIL_TEMPLATE_CONFIGS)) {
    try {
      // Try to create the template
      const createCommand = new CreateTemplateCommand({
        Template: config
      });
      
      await sesClient.send(createCommand);
      results.push({ template: templateName, status: 'created' });
    } catch (error: any) {
      if (error.name === 'AlreadyExistsException') {
        try {
          // Template exists, try to update it
          const updateCommand = new UpdateTemplateCommand({
            Template: config
          });
          
          await sesClient.send(updateCommand);
          results.push({ template: templateName, status: 'updated' });
        } catch (updateError) {
          results.push({ template: templateName, status: 'error', error: updateError });
        }
      } else {
        results.push({ template: templateName, status: 'error', error: error });
      }
    }
  }

  return results;
};