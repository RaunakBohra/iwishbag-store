'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, Search, User, ShoppingCart, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCartStoreHydrated } from '@/stores/cartStore';
import { useAuth } from '@/contexts/AuthContext';

interface HeaderProps {
  showSearchBar?: boolean;
  showUserMenu?: boolean;
  className?: string;
}

export default function Header({ 
  showSearchBar = true, 
  showUserMenu = true,
  className = ""
}: HeaderProps) {
  const { items, toggleCart } = useCartStoreHydrated();
  const { user, isAuthenticated } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <header className={`sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 ${className}`}>
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link className="flex items-center space-x-2" href="/">
            <ShoppingBag className="h-6 w-6" />
            <span className="font-bold text-xl">iwishBag</span>
          </Link>

          {/* Search Bar */}
          {showSearchBar && (
            <div className="hidden md:flex flex-1 max-w-lg mx-8">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="search"
                  placeholder="Search products..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          )}

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
            <Link href="/products" className="hover:text-primary">
              Products
            </Link>
            <Link href="/categories" className="hover:text-primary">
              Categories
            </Link>
            <Link href="/test-features" className="hover:text-primary text-blue-600 font-semibold">
              🧪 Test Features
            </Link>
            <Link href="/about" className="hover:text-primary">
              About
            </Link>
          </nav>

          {/* Right Side Actions */}
          <div className="flex items-center space-x-2">
            {/* User Menu */}
            {showUserMenu && (
              <div className="hidden md:flex items-center space-x-2">
                {isAuthenticated ? (
                  <div className="flex items-center space-x-2">
                    <Link href="/admin">
                      <Button variant="ghost" size="sm" className="text-purple-600 hover:text-purple-700">
                        ⚙️ Admin
                      </Button>
                    </Link>
                    <Link href="/account">
                      <Button variant="ghost" size="sm" className="flex items-center space-x-1">
                        <User className="h-4 w-4" />
                        <span className="hidden lg:block">{user?.name || 'Account'}</span>
                      </Button>
                    </Link>
                    <Link href="/orders">
                      <Button variant="ghost" size="sm">
                        Orders
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Link href="/auth">
                      <Button variant="ghost" size="sm">
                        Sign In
                      </Button>
                    </Link>
                    <Link href="/auth">
                      <Button size="sm">
                        Sign Up
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* Cart */}
            <Button
              variant="ghost"
              size="sm"
              className="relative"
              onClick={toggleCart}
            >
              <ShoppingCart className="h-4 w-4" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {totalItems}
                </span>
              )}
              <span className="hidden lg:block ml-1">Cart</span>
            </Button>

            {/* Mobile Menu Button */}
            <Button 
              variant="ghost" 
              size="sm" 
              className="md:hidden"
              onClick={toggleMobileMenu}
              aria-label="Toggle mobile menu"
            >
              {isMobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        {showSearchBar && (
          <div className="md:hidden pb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="search"
                placeholder="Search products..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        )}

        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            {/* Background Overlay */}
            <div 
              className="fixed inset-0 bg-black/50" 
              onClick={closeMobileMenu}
            />
            
            {/* Mobile Menu Panel */}
            <div className="fixed right-0 top-0 h-full w-80 max-w-[90vw] bg-white dark:bg-gray-900 shadow-xl transform transition-transform">
              {/* Menu Header */}
              <div className="flex items-center justify-between p-4 border-b">
                <div className="flex items-center space-x-2">
                  <ShoppingBag className="h-6 w-6" />
                  <span className="font-bold text-xl">iwishBag</span>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={closeMobileMenu}
                  className="p-2"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>

              {/* Menu Content */}
              <div className="flex flex-col h-full">
                {/* User Section */}
                <div className="p-4 border-b bg-gray-50 dark:bg-gray-800">
                  {isAuthenticated ? (
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                        <User className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold">{user?.name || 'User'}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {user?.email || 'user@example.com'}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Link href="/auth" onClick={closeMobileMenu}>
                        <Button className="w-full mb-2">
                          Sign In
                        </Button>
                      </Link>
                      <Link href="/auth" onClick={closeMobileMenu}>
                        <Button variant="outline" className="w-full">
                          Sign Up
                        </Button>
                      </Link>
                    </div>
                  )}
                </div>

                {/* Navigation Links */}
                <nav className="flex-1 p-4">
                  <div className="space-y-1">
                    <Link href="/products" onClick={closeMobileMenu}>
                      <div className="flex items-center px-3 py-3 text-base font-medium rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                        <ShoppingBag className="h-5 w-5 mr-3" />
                        Products
                      </div>
                    </Link>
                    <Link href="/categories" onClick={closeMobileMenu}>
                      <div className="flex items-center px-3 py-3 text-base font-medium rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                        <Menu className="h-5 w-5 mr-3" />
                        Categories
                      </div>
                    </Link>
                    <Link href="/test-features" onClick={closeMobileMenu}>
                      <div className="flex items-center px-3 py-3 text-base font-medium rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-blue-600">
                        🧪 Test Features
                      </div>
                    </Link>
                    <Link href="/about" onClick={closeMobileMenu}>
                      <div className="flex items-center px-3 py-3 text-base font-medium rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                        About
                      </div>
                    </Link>
                    
                    {isAuthenticated && (
                      <>
                        <div className="border-t pt-3 mt-3">
                          <Link href="/account" onClick={closeMobileMenu}>
                            <div className="flex items-center px-3 py-3 text-base font-medium rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                              <User className="h-5 w-5 mr-3" />
                              My Account
                            </div>
                          </Link>
                          <Link href="/orders" onClick={closeMobileMenu}>
                            <div className="flex items-center px-3 py-3 text-base font-medium rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                              <ShoppingCart className="h-5 w-5 mr-3" />
                              Orders
                            </div>
                          </Link>
                          <Link href="/admin" onClick={closeMobileMenu}>
                            <div className="flex items-center px-3 py-3 text-base font-medium rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-purple-600">
                              ⚙️ Admin Panel
                            </div>
                          </Link>
                        </div>
                      </>
                    )}
                  </div>
                </nav>

                {/* Cart Summary */}
                <div className="p-4 border-t">
                  <Button
                    onClick={() => {
                      toggleCart();
                      closeMobileMenu();
                    }}
                    className="w-full flex items-center justify-between"
                  >
                    <span className="flex items-center">
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      View Cart
                    </span>
                    {totalItems > 0 && (
                      <span className="bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                        {totalItems}
                      </span>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}