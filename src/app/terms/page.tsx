'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Shield, CreditCard, Truck, AlertTriangle, Scale } from "lucide-react";
import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";

const sections = [
  {
    id: "acceptance",
    title: "Acceptance of Terms",
    icon: FileText,
    content: `By accessing and using the iwishBag platform, you accept and agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.

These terms apply to all users of the site, including browsers, vendors, customers, merchants, and contributors of content.`
  },
  {
    id: "account-registration", 
    title: "Account Registration",
    icon: Shield,
    content: `To use certain features of our platform, you must register for an account:

• You must provide accurate, current, and complete information
• You are responsible for maintaining the confidentiality of your account
• You must be at least 18 years old to create an account
• You are responsible for all activities under your account
• You must notify us immediately of any unauthorized use`
  },
  {
    id: "platform-usage",
    title: "Platform Usage",
    icon: Shield,
    content: `You agree to use our platform only for lawful purposes and in accordance with these terms:

• Do not use the platform for any illegal or unauthorized purposes
• Do not violate any laws in your jurisdiction
• Do not transmit malicious code or engage in harmful activities
• Do not attempt to gain unauthorized access to our systems
• Respect intellectual property rights of others`
  },
  {
    id: "orders-payments",
    title: "Orders and Payments", 
    icon: CreditCard,
    content: `When placing orders through our platform:

• All orders are subject to acceptance and availability
• Prices are subject to change without notice
• We reserve the right to refuse or cancel any order
• Payment must be received before order processing
• You authorize us to charge your payment method
• All prices are in USD unless otherwise stated`
  },
  {
    id: "shipping-delivery",
    title: "Shipping and Delivery",
    icon: Truck,
    content: `Shipping and delivery terms:

• Delivery times are estimates and not guaranteed
• Risk of loss passes to you upon delivery
• We are not responsible for delays caused by carriers
• Additional customs fees may apply for international orders
• You must provide accurate shipping information
• Undelivered packages may be returned to sender`
  },
  {
    id: "returns-refunds", 
    title: "Returns and Refunds",
    icon: AlertTriangle,
    content: `Our return and refund policy:

• Items may be returned within 30 days of delivery
• Items must be in original condition and packaging
• Some items may not be eligible for return
• Return shipping costs may apply
• Refunds will be processed to the original payment method
• Processing time for refunds is 5-10 business days`
  },
  {
    id: "intellectual-property",
    title: "Intellectual Property",
    icon: Scale,
    content: `All content on our platform is protected by intellectual property laws:

• We own or license all content, trademarks, and logos
• You may not use our intellectual property without permission
• User-generated content may be used by us for promotional purposes
• You grant us a license to use content you submit
• Respect third-party intellectual property rights`
  },
  {
    id: "limitation-liability",
    title: "Limitation of Liability", 
    icon: AlertTriangle,
    content: `To the maximum extent permitted by law:

• Our liability is limited to the amount you paid for the service
• We are not liable for indirect, incidental, or consequential damages
• We do not guarantee uninterrupted or error-free service
• We are not responsible for third-party content or services
• Some jurisdictions do not allow limitation of liability`
  }
];

export default function TermsOfServicePage() {
  const lastUpdated = "January 15, 2025";
  const effectiveDate = "January 1, 2025";

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        {/* Page Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <Scale className="h-12 w-12 text-blue-600" />
          </div>
          <h1 className="text-4xl font-bold mb-4">Terms of Service</h1>
          <p className="text-xl text-muted-foreground mb-2">
            Please read these terms carefully before using our international shopping platform.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4 text-sm text-muted-foreground">
            <p>Effective Date: {effectiveDate}</p>
            <p>Last Updated: {lastUpdated}</p>
          </div>
        </div>

        {/* Introduction */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <p className="text-lg leading-relaxed text-muted-foreground">
              Welcome to iwishBag, an international shopping platform that connects you to global marketplaces. 
              These Terms of Service ("Terms") govern your use of our website, mobile applications, and related 
              services (collectively, the "Platform"). By using our Platform, you agree to these Terms.
            </p>
          </CardContent>
        </Card>

        {/* Terms Sections */}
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

        {/* International Commerce */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Truck className="h-5 w-5 text-green-600" />
              </div>
              <span>International Commerce</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground leading-relaxed mb-4">
              As an international shopping platform, additional terms apply:
            </p>
            <ul className="space-y-2 text-muted-foreground">
              <li>• You are responsible for compliance with local import/export laws</li>
              <li>• Customs duties, taxes, and fees are your responsibility</li>
              <li>• Some products may not be available in all countries</li>
              <li>• Currency conversion rates may fluctuate</li>
              <li>• International shipping times may vary significantly</li>
            </ul>
          </CardContent>
        </Card>

        {/* Dispute Resolution */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Scale className="h-5 w-5 text-purple-600" />
              </div>
              <span>Dispute Resolution</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Any disputes arising from these Terms or your use of our Platform will be resolved as follows:
            </p>
            <ul className="space-y-2 text-muted-foreground">
              <li>• First, contact our customer service team to resolve the matter</li>
              <li>• If unresolved, disputes will be subject to binding arbitration</li>
              <li>• Arbitration will be conducted under the rules of the American Arbitration Association</li>
              <li>• The arbitration will take place in New York, NY</li>
              <li>• These Terms are governed by the laws of New York State</li>
            </ul>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card className="mt-8 bg-blue-50 border-blue-200">
          <CardContent className="p-6">
            <h3 className="font-semibold text-blue-900 mb-2">Questions About These Terms?</h3>
            <p className="text-blue-800 text-sm mb-4">
              If you have any questions about these Terms of Service, please contact us:
            </p>
            <div className="space-y-1 text-blue-800 text-sm">
              <p><strong>Email:</strong> legal@iwishbag.store</p>
              <p><strong>Phone:</strong> +1 (555) 123-4567</p>
              <p><strong>Address:</strong> 123 Commerce Street, Business District, New York, NY 10001</p>
            </div>
          </CardContent>
        </Card>

        {/* Updates Notice */}
        <Card className="mt-8 bg-yellow-50 border-yellow-200">
          <CardContent className="p-6">
            <h3 className="font-semibold text-yellow-900 mb-2">Changes to Terms</h3>
            <p className="text-yellow-800 text-sm">
              We reserve the right to modify these Terms at any time. We will notify you of material changes 
              by posting the updated Terms on our Platform and updating the "Last Updated" date. Your continued 
              use of the Platform after changes constitutes acceptance of the new Terms.
            </p>
          </CardContent>
        </Card>
      </div>

      <Footer />
    </div>
  );
}