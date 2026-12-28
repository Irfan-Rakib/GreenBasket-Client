"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import {
  Menu, X, ShoppingCart, User, LogOut, Home, Search, Category, Building2,
  Phone, Mail, MapPin, Shield, Truck, Star, DollarSign, LayoutGrid,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

const NavLinks = [
  { name: "Home", href: "/" },
  { name: "Browse", href: "/browse" },
  { name: "Categories", href: "/categories" },
  { name: "About Us", href: "/about" },
  { name: "Contact", href: "/contact" },
];

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    apiFetch("/api/categories/")
      .then((data) => setCategories(data.data || []))
      .catch(() => {});
  }, []);

  if (loading) return null;

  const isAuthenticated = !!user;
  const isSeller = user?.role === "seller";
  const isApprovedSeller = isSeller && user.sellerStatus === "approved";
  const isAdmin = user?.role === "admin";

  return (
    <nav className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur-lg">
      <div className="flex items-center justify-between px-4 py-3 lg:px-8 lg:py-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-green-600 flex items-center justify-center text-white font-bold">
            G
          </div>
          <span className="font-bold text-xl tracking-tight text-green-900">GreenBasket</span>
        </Link>

        <div className="hidden lg:flex items-center gap-8 text-sm font-medium">
          {NavLinks.map((link) => (
            <Link key={link.name} href={link.href} className="text-gray-600 hover:text-green-600 transition-colors">
              {link.name}
            </Link>
          ))}
          {categories.length > 0 && (
            <div className="relative group">
              <button className="text-gray-600 hover:text-green-600 flex items-center gap-1">
                Categories <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </button>
              <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg py-2 hidden group-hover:block">
                {categories.map((cat) => (
                  <Link key={cat._id || cat.name} href={`/browse?category=${cat.name}`} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-green-600">
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
          <Link href="/about" className="text-gray-600 hover:text-green-600">About</Link>
          <Link href="/contact" className="text-gray-600 hover:text-green-600">Contact</Link>
        </div>

        <div className="flex items-center gap-4">
          <button className="lg:hidden text-gray-600" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {!isAuthenticated ? (
            <>
              <button className="hidden sm:block px-4 py-2 text-sm font-medium text-gray-600 hover:text-green-600">Login</button>
              <button className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors">Register</button>
            </>
          ) : (
            <div className="relative group">
              <button className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium">
                <User className="w-4 h-4" /> {user.name}
                <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </button>
              <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg py-2 hidden group-hover:block z-50">
                <Link href="/dashboard/user" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2">
                  <Home className="w-4 h-4" /> Dashboard
                </Link>
                {isSeller && (
                  <Link href="/dashboard/seller" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2">
                    <Building2 className="w-4 h-4" /> Seller Dashboard
                  </Link>
                )}
                {isAdmin && (
                  <Link href="/dashboard/admin" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2">
                    <Shield className="w-4 h-4" /> Admin Dashboard
                  </Link>
                )}
                <hr className="my-1" />
                <Link href="/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2">
                  <User className="w-4 h-4" /> Profile
                </Link>
                <Link href="/orders" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4" /> My Orders
                </Link>
                <hr className="my-1" />
                <button onClick={logout} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2">
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-white border-t absolute top-full left-0 right-0 z-50 py-4">
          <div className="px-4 space-y-3">
            {NavLinks.map((link) => (
              <Link key={link.name} href={link.href} onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">
                {link.name}
              </Link>
            ))}
            {isAuthenticated ? (
              <>
                <Link href="/dashboard/user" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">Dashboard</Link>
                <button onClick={logout} className="w-full text-left px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg">Logout</button>
              </>
            ) : (
              <>
                <button onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">Login</button>
                <button onClick={() => setMobileOpen(false)} className="w-full text-left px-3 py-2 bg-green-600 text-white rounded-lg">Register</button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
