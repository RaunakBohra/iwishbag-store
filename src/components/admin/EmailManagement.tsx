'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle, Mail, Send, Settings, Users } from 'lucide-react';
import { useSendEmail, useSendPlainEmail } from '@/hooks/useEmail';

interface EmailTemplate {
  id: string;
  name: string;
  description: string;
  type: 'order' | 'payment' | 'auth' | 'review' | 'inventory' | 'plain';
}

const EMAIL_TEMPLATES: EmailTemplate[] = [
  { id: 'confirmation', name: 'Order Confirmation', description: 'Sent when order is confirmed', type: 'order' },
  { id: 'shipped', name: 'Order Shipped', description: 'Sent when order ships', type: 'order' },
  { id: 'delivered', name: 'Order Delivered', description: 'Sent when order is delivered', type: 'order' },
  { id: 'cancelled', name: 'Order Cancelled', description: 'Sent when order is cancelled', type: 'order' },
  { id: 'success', name: 'Payment Success', description: 'Sent when payment succeeds', type: 'payment' },
  { id: 'failed', name: 'Payment Failed', description: 'Sent when payment fails', type: 'payment' },
  { id: 'welcome', name: 'Welcome Email', description: 'Sent to new users', type: 'auth' },
  { id: 'verification', name: 'Account Verification', description: 'Sent for account verification', type: 'auth' },
  { id: 'password-reset', name: 'Password Reset', description: 'Sent for password resets', type: 'auth' },
  { id: 'review-submitted', name: 'Review Submitted', description: 'Thank you for review', type: 'review' },
  { id: 'low-inventory', name: 'Low Inventory Alert', description: 'Admin inventory alerts', type: 'inventory' },
];

export default function EmailManagement() {
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [testEmail, setTestEmail] = useState('');
  const [testName, setTestName] = useState('Test User');
  
  // Plain email form
  const [plainEmailData, setPlainEmailData] = useState({
    subject: '',
    body: '',
    htmlBody: '',
  });

  // Template setup status
  const [setupStatus, setSetupStatus] = useState<{ success?: boolean; message?: string }>({});
  const [isSettingUp, setIsSettingUp] = useState(false);

  const sendEmailMutation = useSendEmail();
  const sendPlainEmailMutation = useSendPlainEmail();

  const handleSetupTemplates = async () => {
    setIsSettingUp(true);
    try {
      const response = await fetch('/api/emails/templates/setup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();
      setSetupStatus({
        success: result.success,
        message: result.message || (result.success ? 'Templates setup successfully' : 'Setup failed')
      });
    } catch (error) {
      setSetupStatus({
        success: false,
        message: 'Failed to setup templates: ' + (error as Error).message
      });
    } finally {
      setIsSettingUp(false);
    }
  };

  const handleTestEmail = () => {
    if (!selectedTemplate || !testEmail) return;

    // Generate a valid UUID for testing
    const generateTestUUID = () => {
      return crypto.randomUUID();
    };

    // Create mock data for testing
    const mockData = {
      recipientEmail: testEmail,
      recipientName: testName,
      type: selectedTemplate as any,
      // Mock order data
      orderId: generateTestUUID(),
      orderNumber: 'IWB-TEST-001',
      customerName: testName,
      orderTotal: '99.99',
      currency: 'USD',
      items: [
        {
          name: 'Test Product',
          quantity: 1,
          price: '99.99',
          image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500'
        }
      ],
      shippingAddress: {
        name: testName,
        line1: '123 Test Street',
        city: 'Test City',
        state: 'TS',
        postalCode: '12345',
        country: 'US'
      },
      // Mock payment data
      amount: '99.99',
      paymentMethod: 'credit_card',
      transactionId: generateTestUUID(),
      // Mock auth data
      verificationCode: '123456',
      resetUrl: 'https://iwishbag.store/reset-password?token=test',
      // Mock review data
      productName: 'Test Product',
      productUrl: 'https://iwishbag.store/products/test',
      reviewTitle: 'Great product!',
      rating: 5,
      // Mock inventory data
      sku: 'TEST-001',
      currentStock: 5,
      minimumStock: 10,
      productUrl: 'https://iwishbag.store/products/test-product',
    };

    console.log('Sending email with data:', JSON.stringify(mockData, null, 2));
    sendEmailMutation.mutate(mockData);
  };

  const handleSendPlainEmail = () => {
    if (!testEmail || !plainEmailData.subject || !plainEmailData.body) return;

    sendPlainEmailMutation.sendPlainEmail({
      recipientEmail: testEmail,
      recipientName: testName,
      ...plainEmailData,
    });
  };

  const getTypeColor = (type: EmailTemplate['type']) => {
    const colors = {
      order: 'bg-blue-100 text-blue-800',
      payment: 'bg-green-100 text-green-800',
      auth: 'bg-purple-100 text-purple-800',
      review: 'bg-yellow-100 text-yellow-800',
      inventory: 'bg-red-100 text-red-800',
      plain: 'bg-gray-100 text-gray-800',
    };
    return colors[type] || colors.plain;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Email Management</h2>
          <p className="text-muted-foreground">
            Manage email templates and send test emails
          </p>
        </div>
      </div>

      {/* Template Setup */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            AWS SES Template Setup
          </CardTitle>
          <CardDescription>
            Setup or update email templates in AWS SES
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button 
            onClick={handleSetupTemplates}
            disabled={isSettingUp}
            className="flex items-center gap-2"
          >
            <Settings className="h-4 w-4" />
            {isSettingUp ? 'Setting up...' : 'Setup Templates'}
          </Button>

          {setupStatus.message && (
            <div className={`flex items-center gap-2 p-3 rounded-md ${
              setupStatus.success 
                ? 'bg-green-50 text-green-700 border border-green-200' 
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}>
              {setupStatus.success ? (
                <CheckCircle className="h-4 w-4" />
              ) : (
                <AlertCircle className="h-4 w-4" />
              )}
              {setupStatus.message}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Test Email Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Test Email Templates
          </CardTitle>
          <CardDescription>
            Send test emails using predefined templates
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="testEmail">Test Email Address</Label>
              <Input
                id="testEmail"
                type="email"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                placeholder="test@example.com"
              />
            </div>
            <div>
              <Label htmlFor="testName">Recipient Name</Label>
              <Input
                id="testName"
                value={testName}
                onChange={(e) => setTestName(e.target.value)}
                placeholder="Test User"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="template">Email Template</Label>
            <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
              <SelectTrigger>
                <SelectValue placeholder="Select a template to test" />
              </SelectTrigger>
              <SelectContent>
                {EMAIL_TEMPLATES.map((template) => (
                  <SelectItem key={template.id} value={template.id}>
                    <div className="flex items-center justify-between w-full">
                      <span>{template.name}</span>
                      <Badge className={getTypeColor(template.type)}>
                        {template.type}
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button 
            onClick={handleTestEmail}
            disabled={!selectedTemplate || !testEmail || sendEmailMutation.isPending}
            className="flex items-center gap-2"
          >
            <Send className="h-4 w-4" />
            {sendEmailMutation.isPending ? 'Sending...' : 'Send Test Email'}
          </Button>

          {sendEmailMutation.isError && (
            <div className="flex items-center gap-2 p-3 rounded-md bg-red-50 text-red-700 border border-red-200">
              <AlertCircle className="h-4 w-4" />
              Failed to send email: {(sendEmailMutation.error as Error)?.message}
            </div>
          )}

          {sendEmailMutation.isSuccess && (
            <div className="flex items-center gap-2 p-3 rounded-md bg-green-50 text-green-700 border border-green-200">
              <CheckCircle className="h-4 w-4" />
              Test email sent successfully!
            </div>
          )}
        </CardContent>
      </Card>

      {/* Plain Email Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Send Plain Email
          </CardTitle>
          <CardDescription>
            Send custom emails without templates
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="plainTestEmail">Email Address</Label>
              <Input
                id="plainTestEmail"
                type="email"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                placeholder="recipient@example.com"
              />
            </div>
            <div>
              <Label htmlFor="plainTestName">Recipient Name</Label>
              <Input
                id="plainTestName"
                value={testName}
                onChange={(e) => setTestName(e.target.value)}
                placeholder="Recipient Name"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="subject">Subject</Label>
            <Input
              id="subject"
              value={plainEmailData.subject}
              onChange={(e) => setPlainEmailData(prev => ({ ...prev, subject: e.target.value }))}
              placeholder="Email subject"
            />
          </div>

          <div>
            <Label htmlFor="body">Email Body (Plain Text)</Label>
            <Textarea
              id="body"
              rows={6}
              value={plainEmailData.body}
              onChange={(e) => setPlainEmailData(prev => ({ ...prev, body: e.target.value }))}
              placeholder="Plain text email content..."
            />
          </div>

          <div>
            <Label htmlFor="htmlBody">HTML Body (Optional)</Label>
            <Textarea
              id="htmlBody"
              rows={4}
              value={plainEmailData.htmlBody}
              onChange={(e) => setPlainEmailData(prev => ({ ...prev, htmlBody: e.target.value }))}
              placeholder="HTML email content (optional)..."
            />
          </div>

          <Button 
            onClick={handleSendPlainEmail}
            disabled={!testEmail || !plainEmailData.subject || !plainEmailData.body || sendPlainEmailMutation.isPending}
            className="flex items-center gap-2"
          >
            <Send className="h-4 w-4" />
            {sendPlainEmailMutation.isPending ? 'Sending...' : 'Send Plain Email'}
          </Button>

          {sendPlainEmailMutation.isError && (
            <div className="flex items-center gap-2 p-3 rounded-md bg-red-50 text-red-700 border border-red-200">
              <AlertCircle className="h-4 w-4" />
              Failed to send email: {(sendPlainEmailMutation.error as Error)?.message}
            </div>
          )}

          {sendPlainEmailMutation.isSuccess && (
            <div className="flex items-center gap-2 p-3 rounded-md bg-green-50 text-green-700 border border-green-200">
              <CheckCircle className="h-4 w-4" />
              Plain email sent successfully!
            </div>
          )}
        </CardContent>
      </Card>

      {/* Available Templates */}
      <Card>
        <CardHeader>
          <CardTitle>Available Email Templates</CardTitle>
          <CardDescription>
            List of all configured email templates
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {EMAIL_TEMPLATES.map((template) => (
              <div key={template.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium">{template.name}</h4>
                  <Badge className={getTypeColor(template.type)}>
                    {template.type}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{template.description}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}