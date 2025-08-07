'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingBag, Search, User, ShoppingCart, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCartStore } from '@/stores/cartStore';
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
  const { items, toggleCart } = useCartStore();
  const { user, isAuthenticated } = useAuth();
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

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

            {/* Mobile Menu */}
            <Button variant="ghost" size="sm" className="md:hidden">
              <Menu className="h-4 w-4" />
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
      </div>
    </header>
  );
}