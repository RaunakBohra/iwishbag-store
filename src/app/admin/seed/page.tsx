'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShoppingBag, Database, Loader2, CheckCircle, XCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
// Import server action
import { seedDatabase } from "@/app/actions/seed-data";

export default function SeedDataPage() {
  const [isSeeding, setIsSeeding] = useState(false);
  const [seedResults, setSeedResults] = useState<{
    categories: number;
    products: number;
    success: boolean;
    error?: string;
  } | null>(null);

  const handleSeedData = async () => {
    setIsSeeding(true);
    setSeedResults(null);

    try {
      console.log('🚀 Starting seed request...');
      
      const response = await fetch('/api/seed', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      console.log('📡 Response status:', response.status);
      console.log('📡 Response headers:', Object.fromEntries(response.headers.entries()));
      
      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
      }
      
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const textResponse = await response.text();
        console.error('❌ Non-JSON response received:', textResponse.substring(0, 200));
        throw new Error(`Expected JSON response, got: ${contentType}. Response: ${textResponse.substring(0, 100)}...`);
      }
      
      const results = await response.json();
      console.log('📊 API Response:', results);
      
      if (results.success) {
        setSeedResults({
          categories: results.categories,
          products: results.products,
          success: true
        });
      } else {
        throw new Error(results.error || results.details || 'Seeding failed');
      }
    } catch (error) {
      console.error('💥 Seeding error:', error);
      setSeedResults({
        categories: 0,
        products: 0,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    } finally {
      setIsSeeding(false);
    }
  };

  const handleSeedWithServerAction = async () => {
    setIsSeeding(true);
    setSeedResults(null);

    try {
      console.log('🚀 Starting server action seeding...');
      
      const result = await seedDatabase();
      
      console.log('📊 Server Action Result:', result);
      
      if (result.success) {
        setSeedResults({
          categories: result.categories || 0,
          products: result.products || 0,
          success: true
        });
      } else {
        throw new Error(result.error || 'Server action seeding failed');
      }
    } catch (error) {
      console.error('💥 Server action error:', error);
      setSeedResults({
        categories: 0,
        products: 0,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    } finally {
      setIsSeeding(false);
    }
  };

  const handleTestAPI = async () => {
    try {
      console.log('🧪 Testing API connection...');
      const response = await fetch('/api/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const result = await response.json();
      console.log('✅ API Test Result:', result);
      alert(`API Test Successful! ${result.message}`);
    } catch (error) {
      console.error('❌ API Test Failed:', error);
      alert(`API Test Failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  // Simplified - just use the main seed function for now
  const handleSeedCategoriesOnly = () => {
    alert('For now, use "Seed All Data" which includes both categories and products.');
  };

  const handleSeedProductsOnly = () => {
    alert('For now, use "Seed All Data" which includes both categories and products.');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center">
          <div className="mr-4 hidden md:flex">
            <Link className="mr-6 flex items-center space-x-2" href="/">
              <ShoppingBag className="h-6 w-6" />
              <span className="font-bold text-xl">iwishBag</span>
            </Link>
          </div>
          <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
            <nav className="flex items-center space-x-2">
              <Link href="/products/">
                <Button variant="ghost" size="sm">Products</Button>
              </Link>
              <Link href="/admin/">
                <Button variant="ghost" size="sm">Admin</Button>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <div className="container px-4 py-8 max-w-4xl mx-auto">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2 flex items-center">
            <Database className="h-8 w-8 mr-3" />
            Database Seeding
          </h1>
          <p className="text-muted-foreground">
            Populate your AWS Amplify database with sample categories and products
          </p>
        </div>

        {/* Warning Card */}
        <Card className="mb-8 border-yellow-200 bg-yellow-50">
          <CardHeader>
            <CardTitle className="text-yellow-800 flex items-center">
              ⚠️ Important Notice
            </CardTitle>
          </CardHeader>
          <CardContent className="text-yellow-700">
            <ul className="space-y-2">
              <li>• This will create sample data in your AWS DynamoDB database</li>
              <li>• Make sure your Amplify backend is deployed and configured</li>
              <li>• Duplicate entries may cause errors if data already exists</li>
              <li>• This action cannot be easily undone</li>
            </ul>
          </CardContent>
        </Card>

        {/* API Test */}
        <Card className="mb-6 border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-blue-800 flex items-center">
              🧪 API Test
            </CardTitle>
          </CardHeader>
          <CardContent className="text-blue-700">
            <p className="mb-4 text-sm">
              Test the API connection before seeding data. This will verify that the backend routes are working properly.
            </p>
            <Button 
              onClick={handleTestAPI}
              variant="outline"
              className="border-blue-300 hover:bg-blue-100"
            >
              Test API Connection
            </Button>
          </CardContent>
        </Card>

        {/* Seeding Options */}
        <div className="grid gap-6 md:grid-cols-2 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Seed with Server Action</CardTitle>
              <p className="text-sm text-muted-foreground">
                🚀 Recommended: Direct server-side seeding (bypasses API issues)
              </p>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={handleSeedWithServerAction}
                disabled={isSeeding}
                className="w-full"
                size="lg"
              >
                {isSeeding ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Seeding...
                  </>
                ) : (
                  'Seed Database (Direct)'
                )}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Seed via API Route</CardTitle>
              <p className="text-sm text-muted-foreground">
                Alternative: Via API endpoint (test API first if this fails)
              </p>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={handleSeedData}
                disabled={isSeeding}
                className="w-full"
                size="lg"
                variant="outline"
              >
                {isSeeding ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Seeding...
                  </>
                ) : (
                  'Seed via API'
                )}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Seed Categories Only</CardTitle>
              <p className="text-sm text-muted-foreground">
                Create product categories first
              </p>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={handleSeedCategoriesOnly}
                disabled={isSeeding}
                variant="outline"
                className="w-full"
                size="lg"
              >
                {isSeeding ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Seeding...
                  </>
                ) : (
                  'Seed Categories'
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Products Only Option */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Seed Products Only</CardTitle>
            <p className="text-sm text-muted-foreground">
              Add products to existing categories (categories must exist first)
            </p>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={handleSeedProductsOnly}
              disabled={isSeeding}
              variant="outline"
              className="w-full"
              size="lg"
            >
              {isSeeding ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Seeding...
                </>
              ) : (
                'Seed Products Only'
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Results */}
        {seedResults && (
          <Card className={`border-2 ${
            seedResults.success 
              ? 'border-green-200 bg-green-50' 
              : 'border-red-200 bg-red-50'
          }`}>
            <CardHeader>
              <CardTitle className={`flex items-center ${
                seedResults.success ? 'text-green-800' : 'text-red-800'
              }`}>
                {seedResults.success ? (
                  <>
                    <CheckCircle className="h-5 w-5 mr-2" />
                    Seeding Successful!
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 mr-2" />
                    Seeding Failed
                  </>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className={
              seedResults.success ? 'text-green-700' : 'text-red-700'
            }>
              {seedResults.success ? (
                <div className="space-y-2">
                  <p>✅ Categories created: {seedResults.categories}</p>
                  <p>✅ Products created: {seedResults.products}</p>
                  <p className="mt-4">
                    <Link href="/products/" className="text-green-600 hover:underline">
                      → View Products
                    </Link>
                  </p>
                </div>
              ) : (
                <div>
                  <p>❌ Error: {seedResults.error}</p>
                  <p className="mt-2 text-sm">
                    Check the console for more details or ensure your Amplify backend is properly configured.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Sample Data Info */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>What will be created?</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <h4 className="font-semibold mb-2">Categories (6)</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Electronics</li>
                  <li>• Wearables</li>
                  <li>• Lifestyle</li>
                  <li>• Accessories</li>
                  <li>• Fashion</li>
                  <li>• Home & Garden</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Products (8)</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Premium Wireless Headphones</li>
                  <li>• Smart Fitness Watch</li>
                  <li>• Ultra HD 4K Webcam</li>
                  <li>• Eco-Friendly Water Bottle</li>
                  <li>• Leather Laptop Bag</li>
                  <li>• Organic Cotton T-Shirt</li>
                  <li>• Smart LED Light Bulb Set</li>
                  <li>• Wireless Charging Pad</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}