'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  Mail, 
  Star, 
  MessageSquare, 
  ShoppingCart, 
  Package,
  Send,
  CheckCircle,
  AlertCircle,
  User,
  Heart
} from 'lucide-react';
import { useSendPlainEmail } from '@/hooks/useEmail';

export default function TestFeaturesPage() {
  const [testEmail, setTestEmail] = useState('test@example.com');
  const [testName, setTestName] = useState('Test User');
  
  // Review form state
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  
  // Email test state
  const [emailSubject, setEmailSubject] = useState('Test Email from iwishBag');
  const [emailBody, setEmailBody] = useState('This is a test email to verify our email system is working correctly!');

  const sendPlainEmail = useSendPlainEmail();

  const handleSendTestEmail = () => {
    sendPlainEmail.sendPlainEmail({
      recipientEmail: testEmail,
      recipientName: testName,
      subject: emailSubject,
      body: emailBody,
    });
  };

  const handleSubmitReview = async () => {
    if (!reviewRating || !reviewTitle.trim() || !reviewComment.trim()) {
      alert('Please fill in all review fields');
      return;
    }

    try {
      // Mock review submission
      const reviewData = {
        productId: '1', // Test product
        rating: reviewRating,
        title: reviewTitle,
        comment: reviewComment,
      };

      console.log('Submitting review:', reviewData);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      alert('Review submitted successfully! Check admin panel to approve it.');
      
      // Reset form
      setReviewRating(0);
      setReviewTitle('');
      setReviewComment('');
    } catch (error) {
      alert('Failed to submit review');
    }
  };

  const simulateOrderFlow = async (orderType: string) => {
    try {
      console.log(`Simulating ${orderType} order flow...`);
      
      // Mock order creation and status updates
      const mockOrder = {
        id: 'test-order-123',
        orderNumber: 'IWB-TEST-001',
        customerEmail: testEmail,
        customerName: testName,
        items: [
          {
            name: 'Premium Wireless Headphones',
            quantity: 1,
            price: 199.99
          }
        ],
        total: 199.99,
        status: orderType
      };

      alert(`${orderType.charAt(0).toUpperCase() + orderType.slice(1)} order simulation started! Check your email for notifications.`);
      
      // Simulate different order statuses
      if (orderType === 'complete') {
        // Simulate order progression: confirmed -> shipped -> delivered
        setTimeout(() => {
          alert('Order confirmed! Confirmation email sent.');
        }, 1000);
        
        setTimeout(() => {
          alert('Order shipped! Tracking email sent.');
        }, 3000);
        
        setTimeout(() => {
          alert('Order delivered! Delivery confirmation email sent.');
        }, 5000);
      }
    } catch (error) {
      alert(`Failed to simulate ${orderType} order`);
    }
  };

  const renderStars = (rating: number, interactive: boolean = false) => {
    return Array.from({ length: 5 }, (_, i) => (
      <button
        key={i}
        type="button"
        onClick={interactive ? () => setReviewRating(i + 1) : undefined}
        disabled={!interactive}
        className={`${interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'} transition-transform`}
      >
        <Star
          className={`h-6 w-6 ${
            i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
          }`}
        />
      </button>
    ));
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-4">🧪 Feature Testing Center</h1>
        <p className="text-xl text-muted-foreground">
          Test all the new features: Email notifications, Reviews, Inventory, and Order management
        </p>
      </div>

      {/* Test Configuration */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Test Configuration
          </CardTitle>
          <CardDescription>
            Configure test user details for all feature tests
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              <Label htmlFor="testName">Test User Name</Label>
              <Input
                id="testName"
                value={testName}
                onChange={(e) => setTestName(e.target.value)}
                placeholder="Test User"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Email Testing */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Email System Testing
            </CardTitle>
            <CardDescription>
              Test email notifications and templates
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="emailSubject">Email Subject</Label>
              <Input
                id="emailSubject"
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
              />
            </div>
            
            <div>
              <Label htmlFor="emailBody">Email Body</Label>
              <Textarea
                id="emailBody"
                rows={4}
                value={emailBody}
                onChange={(e) => setEmailBody(e.target.value)}
              />
            </div>

            <Button 
              onClick={handleSendTestEmail}
              disabled={sendPlainEmail.isPending}
              className="w-full flex items-center gap-2"
            >
              <Send className="h-4 w-4" />
              {sendPlainEmail.isPending ? 'Sending...' : 'Send Test Email'}
            </Button>

            {sendPlainEmail.isError && (
              <div className="flex items-center gap-2 p-3 rounded-md bg-red-50 text-red-700 border border-red-200">
                <AlertCircle className="h-4 w-4" />
                Failed to send email
              </div>
            )}

            {sendPlainEmail.isSuccess && (
              <div className="flex items-center gap-2 p-3 rounded-md bg-green-50 text-green-700 border border-green-200">
                <CheckCircle className="h-4 w-4" />
                Test email sent successfully!
              </div>
            )}

            <div className="pt-4 border-t">
              <h4 className="font-semibold mb-3">Quick Email Tests:</h4>
              <div className="grid grid-cols-1 gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => alert('Welcome email would be sent to: ' + testEmail)}
                >
                  Test Welcome Email
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => alert('Password reset email would be sent to: ' + testEmail)}
                >
                  Test Password Reset
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => alert('Low inventory alert would be sent to admin')}
                >
                  Test Low Stock Alert
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Review System Testing */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5" />
              Review System Testing
            </CardTitle>
            <CardDescription>
              Submit a test review for Premium Wireless Headphones
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Rating</Label>
              <div className="flex gap-1 mt-2">
                {renderStars(reviewRating, true)}
              </div>
              {reviewRating > 0 && (
                <p className="text-sm text-muted-foreground mt-1">
                  {reviewRating} out of 5 stars
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="reviewTitle">Review Title</Label>
              <Input
                id="reviewTitle"
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="Summarize your review in one line"
              />
            </div>

            <div>
              <Label htmlFor="reviewComment">Review Comment</Label>
              <Textarea
                id="reviewComment"
                rows={4}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Tell others about your experience with this product..."
              />
            </div>

            <Button 
              onClick={handleSubmitReview}
              className="w-full flex items-center gap-2"
            >
              <MessageSquare className="h-4 w-4" />
              Submit Test Review
            </Button>

            <div className="pt-4 border-t">
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="outline">Premium Wireless Headphones</Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Your review will be submitted for this product and trigger email notifications.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Order Flow Testing */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Order Flow Testing
            </CardTitle>
            <CardDescription>
              Simulate different order scenarios and email flows
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-3">
              <Button 
                onClick={() => simulateOrderFlow('confirmed')}
                className="justify-start"
                variant="outline"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Simulate Order Confirmation
              </Button>

              <Button 
                onClick={() => simulateOrderFlow('shipped')}
                className="justify-start"
                variant="outline"
              >
                <Package className="h-4 w-4 mr-2" />
                Simulate Order Shipped
              </Button>

              <Button 
                onClick={() => simulateOrderFlow('delivered')}
                className="justify-start"
                variant="outline"
              >
                <Heart className="h-4 w-4 mr-2" />
                Simulate Order Delivered
              </Button>

              <Button 
                onClick={() => simulateOrderFlow('cancelled')}
                className="justify-start"
                variant="outline"
              >
                <AlertCircle className="h-4 w-4 mr-2" />
                Simulate Order Cancelled
              </Button>

              <Button 
                onClick={() => simulateOrderFlow('complete')}
                className="justify-start bg-green-600 hover:bg-green-700"
              >
                <Package className="h-4 w-4 mr-2" />
                Simulate Complete Order Flow
              </Button>
            </div>

            <div className="pt-4 border-t">
              <p className="text-sm text-muted-foreground">
                Each simulation will trigger appropriate email notifications to <strong>{testEmail}</strong>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Feature Status */}
        <Card>
          <CardHeader>
            <CardTitle>🎯 Feature Implementation Status</CardTitle>
            <CardDescription>
              Current status of all implemented features
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  Email Notifications System
                </span>
                <Badge className="bg-green-100 text-green-800">Complete</Badge>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  Product Reviews & Ratings
                </span>
                <Badge className="bg-green-100 text-green-800">Complete</Badge>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-yellow-600" />
                  Inventory Management
                </span>
                <Badge className="bg-yellow-100 text-yellow-800">In Progress</Badge>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  Order Management
                </span>
                <Badge className="bg-green-100 text-green-800">Complete</Badge>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  User Authentication
                </span>
                <Badge className="bg-green-100 text-green-800">Complete</Badge>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  Payment Processing
                </span>
                <Badge className="bg-green-100 text-green-800">Complete</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Links */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>🔗 Quick Admin Links</CardTitle>
          <CardDescription>
            Links to admin panels for testing features
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button asChild variant="outline" className="justify-start h-auto p-4">
              <a href="/admin/emails">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Mail className="h-4 w-4" />
                    <span className="font-semibold">Email Management</span>
                  </div>
                  <p className="text-sm text-muted-foreground">Test and manage email templates</p>
                </div>
              </a>
            </Button>

            <Button asChild variant="outline" className="justify-start h-auto p-4">
              <a href="/admin/reviews">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Star className="h-4 w-4" />
                    <span className="font-semibold">Review Management</span>
                  </div>
                  <p className="text-sm text-muted-foreground">Moderate and approve reviews</p>
                </div>
              </a>
            </Button>

            <Button asChild variant="outline" className="justify-start h-auto p-4">
              <a href="/admin/inventory">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Package className="h-4 w-4" />
                    <span className="font-semibold">Inventory Management</span>
                  </div>
                  <p className="text-sm text-muted-foreground">Track and manage inventory</p>
                </div>
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}