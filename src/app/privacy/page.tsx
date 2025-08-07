'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Lock, Eye, Users, Globe, Mail } from "lucide-react";
import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";

const sections = [
  {
    id: "information-collection",
    title: "Information We Collect",
    icon: Users,
    content: `We collect information you provide directly to us, such as when you create an account, make a purchase, or contact us. This includes:
    
    • Personal information (name, email, phone number, address)
    • Payment information (processed securely by our payment providers)
    • Account preferences and shopping history
    • Communication history with our customer service team`
  },
  {
    id: "information-usage",
    title: "How We Use Your Information", 
    icon: Eye,
    content: `We use the information we collect to:
    
    • Process and fulfill your orders
    • Communicate with you about your account and orders
    • Provide customer service and technical support
    • Send you marketing communications (with your consent)
    • Improve our services and develop new features
    • Comply with legal obligations and prevent fraud`
  },
  {
    id: "information-sharing",
    title: "Information Sharing",
    icon: Globe,
    content: `We do not sell, trade, or otherwise transfer your personal information to third parties except:
    
    • With service providers who help us operate our business
    • When required by law or to protect our rights
    • In connection with a business transfer or acquisition
    • With your explicit consent
    
    All third parties are contractually obligated to keep your information confidential.`
  },
  {
    id: "data-security",
    title: "Data Security",
    icon: Lock,
    content: `We implement appropriate security measures to protect your personal information:
    
    • SSL encryption for all data transmissions
    • Secure servers with regular security updates
    • Limited access to personal information on a need-to-know basis
    • Regular security audits and monitoring
    • PCI DSS compliance for payment processing`
  },
  {
    id: "cookies",
    title: "Cookies and Tracking",
    icon: Globe,
    content: `We use cookies and similar technologies to:
    
    • Remember your preferences and login information
    • Analyze site traffic and user behavior
    • Provide personalized content and advertisements
    • Enable social media features
    
    You can control cookie settings through your browser preferences.`
  },
  {
    id: "your-rights",
    title: "Your Rights",
    icon: Shield,
    content: `Depending on your location, you may have the right to:
    
    • Access the personal information we hold about you
    • Request correction of inaccurate information
    • Request deletion of your personal information
    • Object to or restrict processing of your information
    • Data portability (receive your information in a portable format)
    • Withdraw consent for marketing communications`
  }
];

export default function PrivacyPolicyPage() {
  const lastUpdated = "January 15, 2025";

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        {/* Page Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <Shield className="h-12 w-12 text-blue-600" />
          </div>
          <h1 className="text-4xl font-bold mb-4">Privacy Policy</h1>
          <p className="text-xl text-muted-foreground mb-2">
            Your privacy is important to us. This policy explains how we collect, use, and protect your information.
          </p>
          <p className="text-sm text-muted-foreground">
            Last updated: {lastUpdated}
          </p>
        </div>

        {/* Introduction */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <p className="text-lg leading-relaxed text-muted-foreground">
              iwishBag ("we," "our," or "us") respects your privacy and is committed to protecting your personal information. 
              This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our 
              international shopping platform and related services.
            </p>
          </CardContent>
        </Card>

        {/* Privacy Sections */}
        <div className="space-y-8">
          {sections.map((section, index) => (
            <Card key={section.id} id={section.id}>
              <CardHeader>
                <CardTitle className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <section.icon className="h-5 w-5 text-blue-600" />
                  </div>
                  <span>{section.title}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose prose-gray max-w-none">
                  {section.content.split('\n').map((paragraph, pIndex) => (
                    <p key={pIndex} className="mb-3 leading-relaxed text-muted-foreground whitespace-pre-line">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* International Transfers */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Globe className="h-5 w-5 text-green-600" />
              </div>
              <span>International Transfers</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground leading-relaxed">
              As an international shopping platform, we may transfer your personal information across borders 
              to provide our services. We ensure that such transfers comply with applicable data protection laws 
              and implement appropriate safeguards, including:
            </p>
            <ul className="mt-4 space-y-2 text-muted-foreground">
              <li>• Standard contractual clauses approved by regulatory authorities</li>
              <li>• Adequacy decisions for transfers to certain countries</li>
              <li>• Your explicit consent where required by law</li>
            </ul>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Mail className="h-5 w-5 text-purple-600" />
              </div>
              <span>Contact Us</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground leading-relaxed mb-4">
              If you have questions about this Privacy Policy or our privacy practices, please contact us:
            </p>
            <div className="space-y-2 text-muted-foreground">
              <p><strong>Email:</strong> privacy@iwishbag.store</p>
              <p><strong>Phone:</strong> +1 (555) 123-4567</p>
              <p><strong>Address:</strong> 123 Commerce Street, Business District, New York, NY 10001</p>
            </div>
          </CardContent>
        </Card>

        {/* Updates Notice */}
        <Card className="mt-8 bg-blue-50 border-blue-200">
          <CardContent className="p-6">
            <h3 className="font-semibold text-blue-900 mb-2">Policy Updates</h3>
            <p className="text-blue-800 text-sm">
              We may update this Privacy Policy from time to time. We will notify you of any material changes 
              by posting the new policy on this page and updating the "Last updated" date. We encourage you to 
              review this policy periodically to stay informed about how we protect your information.
            </p>
          </CardContent>
        </Card>
      </div>

      <Footer />
    </div>
  );
}