'use client';

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  ShoppingBag, 
  Laptop, 
  Watch, 
  Shirt, 
  Dumbbell, 
  Home,
  Headphones,
  Camera,
  Book,
  Coffee,
  Car,
  Paintbrush,
  Music
} from "lucide-react";
import Link from "next/link";
import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";

// Mock categories data
const categories = [
  {
    id: "electronics",
    name: "Electronics",
    description: "Latest gadgets and electronic devices",
    productCount: 245,
    icon: Laptop,
    color: "blue",
    subcategories: ["Smartphones", "Laptops", "Audio", "Gaming"]
  },
  {
    id: "wearables", 
    name: "Wearables",
    description: "Smart watches and fitness trackers",
    productCount: 89,
    icon: Watch,
    color: "purple",
    subcategories: ["Smartwatches", "Fitness Trackers", "Accessories"]
  },
  {
    id: "clothing",
    name: "Clothing",
    description: "Fashion and apparel for all occasions",
    productCount: 567,
    icon: Shirt,
    color: "green",
    subcategories: ["Men's Wear", "Women's Wear", "Kids", "Accessories"]
  },
  {
    id: "fitness",
    name: "Fitness & Sports",
    description: "Equipment for health and fitness",
    productCount: 123,
    icon: Dumbbell,
    color: "orange",
    subcategories: ["Exercise Equipment", "Supplements", "Sportswear"]
  },
  {
    id: "home",
    name: "Home & Garden",
    description: "Everything for your home and outdoor spaces",
    productCount: 334,
    icon: Home,
    color: "teal",
    subcategories: ["Furniture", "Decor", "Kitchen", "Garden"]
  },
  {
    id: "audio",
    name: "Audio & Music",
    description: "Speakers, headphones, and music equipment",
    productCount: 156,
    icon: Headphones,
    color: "red",
    subcategories: ["Headphones", "Speakers", "Instruments", "Recording"]
  },
  {
    id: "photography",
    name: "Photography",
    description: "Cameras and photography equipment",
    productCount: 78,
    icon: Camera,
    color: "yellow",
    subcategories: ["Cameras", "Lenses", "Tripods", "Accessories"]
  },
  {
    id: "books",
    name: "Books & Media",
    description: "Books, e-books, and educational materials",
    productCount: 445,
    icon: Book,
    color: "indigo",
    subcategories: ["Fiction", "Non-fiction", "Textbooks", "E-books"]
  }
];

const getColorClasses = (color: string) => {
  const colorMap = {
    blue: "border-blue-200 hover:border-blue-300 bg-blue-50 text-blue-600",
    purple: "border-purple-200 hover:border-purple-300 bg-purple-50 text-purple-600",
    green: "border-green-200 hover:border-green-300 bg-green-50 text-green-600", 
    orange: "border-orange-200 hover:border-orange-300 bg-orange-50 text-orange-600",
    teal: "border-teal-200 hover:border-teal-300 bg-teal-50 text-teal-600",
    red: "border-red-200 hover:border-red-300 bg-red-50 text-red-600",
    yellow: "border-yellow-200 hover:border-yellow-300 bg-yellow-50 text-yellow-600",
    indigo: "border-indigo-200 hover:border-indigo-300 bg-indigo-50 text-indigo-600"
  };
  return colorMap[color as keyof typeof colorMap] || colorMap.blue;
};

export default function CategoriesPage() {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    category.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Page Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Product Categories</h1>
          <p className="text-xl text-muted-foreground mb-8">
            Discover our wide range of product categories
          </p>
          
          {/* Search Categories */}
          <div className="max-w-md mx-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Search categories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </div>

        {/* Category Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredCategories.map((category) => {
            const IconComponent = category.icon;
            return (
              <Link key={category.id} href={`/products?category=${category.id}`}>
                <Card className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${getColorClasses(category.color)} border-2`}>
                  <CardContent className="p-6">
                    <div className="text-center space-y-4">
                      {/* Icon */}
                      <div className="mx-auto w-16 h-16 rounded-full bg-white/80 flex items-center justify-center">
                        <IconComponent className="h-8 w-8" />
                      </div>
                      
                      {/* Category Info */}
                      <div>
                        <h3 className="text-xl font-semibold mb-2">{category.name}</h3>
                        <p className="text-sm text-gray-600 mb-3">{category.description}</p>
                        <Badge variant="secondary" className="mb-4">
                          {category.productCount} products
                        </Badge>
                      </div>

                      {/* Subcategories */}
                      <div className="space-y-1">
                        {category.subcategories.slice(0, 3).map((sub, index) => (
                          <div key={index} className="text-xs text-gray-500">
                            {sub}
                          </div>
                        ))}
                        {category.subcategories.length > 3 && (
                          <div className="text-xs text-gray-500">
                            +{category.subcategories.length - 3} more
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        {filteredCategories.length === 0 && (
          <div className="text-center py-12">
            <ShoppingBag className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No categories found</h3>
            <p className="text-gray-600">Try adjusting your search terms</p>
          </div>
        )}

        {/* Quick Stats */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">
              {categories.length}
            </div>
            <div className="text-sm text-blue-600">Categories</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">
              {categories.reduce((sum, cat) => sum + cat.productCount, 0)}
            </div>
            <div className="text-sm text-green-600">Total Products</div>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">24/7</div>
            <div className="text-sm text-purple-600">Support</div>
          </div>
          <div className="text-center p-4 bg-orange-50 rounded-lg">
            <div className="text-2xl font-bold text-orange-600">FREE</div>
            <div className="text-sm text-orange-600">Shipping $75+</div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}