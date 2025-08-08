'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ShoppingBag, Star, ArrowLeft, Heart, Share2, Minus, Plus, Loader2 } from "lucide-react";
import { useCartStoreHydrated } from "@/stores/cartStore";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { Product, Category } from "@/services/aws-database";

interface ProductDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function ProductDetailPage({ params }: ProductDetailPageProps) {
  const router = useRouter();
  const { addItem, getTotalItems, toggleCart } = useCartStoreHydrated();
  const [product, setProduct] = useState<Product | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [productId, setProductId] = useState<string | null>(null);

  // Resolve params
  useEffect(() => {
    params.then(({ id }) => {
      setProductId(id);
    });
  }, [params]);

  // Load product data
  useEffect(() => {
    if (!productId) return;

    const loadProduct = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`/api/products/${productId}`);
        const data = await response.json();

        if (data.success) {
          setProduct(data.product);
          setCategory(data.category);
        } else {
          setError(data.error || 'Failed to load product');
        }
      } catch (err) {
        console.error('Error loading product:', err);
        setError('Failed to load product');
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [productId]);

  const handleAddToCart = async () => {
    if (!product) return;
    
    try {
      await addItem(product, quantity);
      setQuantity(1);
    } catch (error) {
      console.error('Failed to add to cart:', error);
    }
  };

  // Loading state
  if (loading) {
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
                <Button variant="ghost" size="sm">Deals</Button>
                <Link href="/admin/">
                  <Button variant="ghost" size="sm">Admin</Button>
                </Link>
                <Button variant="outline" size="sm" onClick={toggleCart}>
                  <ShoppingBag className="h-4 w-4 mr-2" />
                  Cart ({getTotalItems()})
                </Button>
              </nav>
            </div>
          </div>
        </header>

        <div className="container px-4 py-8">
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin mr-2" />
            <span>Loading product...</span>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !product) {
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
                <Button variant="ghost" size="sm">Deals</Button>
                <Link href="/admin/">
                  <Button variant="ghost" size="sm">Admin</Button>
                </Link>
                <Button variant="outline" size="sm" onClick={toggleCart}>
                  <ShoppingBag className="h-4 w-4 mr-2" />
                  Cart ({getTotalItems()})
                </Button>
              </nav>
            </div>
          </div>
        </header>

        <div className="container px-4 py-8">
          <div className="text-center py-12">
            <ShoppingBag className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Product not found</h3>
            <p className="text-muted-foreground mb-4">
              {error || 'The product you\'re looking for doesn\'t exist'}
            </p>
            <Link href="/products/">
              <Button>Browse Products</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isInStock = product.quantity > 0;
  const hasDiscount = product.comparePrice && product.comparePrice > product.price;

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
              <Button variant="ghost" size="sm">Deals</Button>
              <Link href="/admin/">
                <Button variant="ghost" size="sm">Admin</Button>
              </Link>
              <Button variant="outline" size="sm" onClick={toggleCart}>
                <ShoppingBag className="h-4 w-4 mr-2" />
                Cart ({getTotalItems()})
              </Button>
            </nav>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Breadcrumb */}
        <div className="flex items-center justify-center lg:justify-start space-x-2 text-sm text-muted-foreground mb-8">
          <Link href="/" className="hover:text-primary">Home</Link>
          <span>/</span>
          <Link href="/products/" className="hover:text-primary">Products</Link>
          <span>/</span>
          <span className="truncate">{product.name}</span>
        </div>

        {/* Back Button */}
        <div className="mb-6 text-center lg:text-left">
          <Button variant="ghost" onClick={() => router.back()} className="p-0">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 max-w-6xl mx-auto">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="aspect-square relative rounded-lg overflow-hidden bg-gray-100">
              {product.images && product.images[selectedImage] ? (
                <img 
                  src={product.images[selectedImage]} 
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                  <ShoppingBag className="h-24 w-24 text-gray-400" />
                </div>
              )}
              {hasDiscount && (
                <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-md">
                  Save ${((product.comparePrice || 0) - product.price).toFixed(2)}
                </div>
              )}
            </div>
            {product.images && product.images.length > 1 && (
              <div className="flex space-x-2">
                {product.images.map((image, i) => (
                  <button
                    key={i}
                    className={`w-20 h-20 rounded-md overflow-hidden border-2 ${
                      selectedImage === i ? 'border-primary' : 'border-gray-200'
                    }`}
                    onClick={() => setSelectedImage(i)}
                  >
                    <img 
                      src={image} 
                      alt={`${product.name} ${i + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              {category && (
                <div className="text-sm text-muted-foreground mb-2">{category.name}</div>
              )}
              <h1 className="text-3xl font-bold mb-4">{product.name}</h1>
              
              {/* Rating - Static for now */}
              <div className="flex items-center mb-4">
                <div className="flex items-center">
                  <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  <span className="ml-1 font-medium">4.8</span>
                </div>
                <span className="text-muted-foreground ml-2">
                  (124 reviews)
                </span>
              </div>

              {/* Price */}
              <div className="flex items-center space-x-4 mb-6">
                <span className="text-3xl font-bold">${product.price}</span>
                {hasDiscount && (
                  <>
                    <span className="text-xl text-muted-foreground line-through">
                      ${product.comparePrice}
                    </span>
                    <span className="bg-red-100 text-red-800 px-2 py-1 rounded text-sm font-medium">
                      Save ${((product.comparePrice || 0) - product.price).toFixed(2)}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Description */}
            <div>
              <h3 className="text-lg font-semibold mb-3">Description</h3>
              <p className="text-muted-foreground leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Tags as Features */}
            {product.tags && product.tags.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-3">Features</h3>
                <div className="flex flex-wrap gap-2">
                  {product.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm"
                    >
                      {tag.replace('-', ' ').toUpperCase()}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity and Add to Cart */}
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <span className="font-medium">Quantity:</span>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="px-4 py-2 border rounded-md min-w-[3rem] text-center">
                    {quantity}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setQuantity(Math.min(product.quantity, quantity + 1))}
                    disabled={quantity >= product.quantity}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <span className="text-sm text-muted-foreground">
                  ({product.quantity} available)
                </span>
              </div>

              <div className="flex space-x-4">
                <Button
                  size="lg"
                  className="flex-1"
                  onClick={handleAddToCart}
                  disabled={!isInStock}
                >
                  <ShoppingBag className="h-5 w-5 mr-2" />
                  {isInStock ? 'Add to Cart' : 'Out of Stock'}
                </Button>
                <Button variant="outline" size="lg">
                  <Heart className="h-5 w-5" />
                </Button>
                <Button variant="outline" size="lg">
                  <Share2 className="h-5 w-5" />
                </Button>
              </div>
            </div>

            {/* Stock Status */}
            <div className={`p-4 rounded-lg ${
              isInStock ? 'bg-green-50' : 'bg-red-50'
            }`}>
              <div className="flex items-center">
                <div className={`w-2 h-2 rounded-full mr-2 ${
                  isInStock ? 'bg-green-500' : 'bg-red-500'
                }`} />
                <span className={`font-medium ${
                  isInStock ? 'text-green-800' : 'text-red-800'
                }`}>
                  {isInStock ? 'In Stock' : 'Out of Stock'}
                </span>
              </div>
              <p className={`text-sm mt-1 ${
                isInStock ? 'text-green-700' : 'text-red-700'
              }`}>
                {isInStock 
                  ? 'Ready to ship within 1-2 business days'
                  : 'This item is currently unavailable'
                }
              </p>
            </div>
          </div>
        </div>

        {/* Product Specifications */}
        {product.weight && (
          <div className="mt-16">
            <Card>
              <CardContent className="p-6">
                <h3 className="text-xl font-semibold mb-6">Product Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="font-medium">SKU</span>
                    <span className="text-muted-foreground">{product.sku}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="font-medium">Weight</span>
                    <span className="text-muted-foreground">{product.weight}kg</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="font-medium">Category</span>
                    <span className="text-muted-foreground">{category?.name || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="font-medium">Availability</span>
                    <span className="text-muted-foreground">
                      {isInStock ? `${product.quantity} in stock` : 'Out of stock'}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}