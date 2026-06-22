"use client";

import Link from "next/link";
import { useAuth } from "@/lib/AuthContext";
import { useState } from "react";
import { ChefHat, Menu, X, LogOut, User as UserIcon, LayoutDashboard } from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const getDashboardLink = (role) => {
    return `/dashboard/${role}`;
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case "donor":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "receiver":
        return "bg-sky-50 text-sky-700 border-sky-100";
      case "volunteer":
        return "bg-amber-50 text-amber-700 border-amber-100";
      case "admin":
        return "bg-violet-50 text-violet-700 border-violet-100";
      default:
        return "bg-zinc-50 text-zinc-700 border-zinc-100";
    }
  };

  return (
    <nav className="glass-panel sticky top-0 z-40 border-b border-zinc-100/80 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.02)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2 group">
              <ChefHat className="h-8 w-8 text-emerald-500 group-hover:rotate-12 transition-transform duration-350" />
              <span className="text-xl font-black tracking-tight bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
                FoodShare
              </span>
            </Link>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <>
                <Link
                  href={getDashboardLink(user.role)}
                  className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold text-zinc-650 hover:text-emerald-600 hover:bg-emerald-50/40 transition-all duration-200"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Dashboard</span>
                </Link>
                <div className="flex items-center space-x-2 px-3 py-1.5 rounded-full border border-zinc-100 bg-white/80 shadow-[0_2px_8px_rgba(0,0,0,0.01)]">
                  <UserIcon className="h-4 w-4 text-zinc-400" />
                  <span className="text-sm font-semibold text-zinc-700 max-w-[120px] truncate">
                    {user.name}
                  </span>
                  <span
                    className={`text-[10px] px-2.5 py-0.5 rounded-full border font-bold capitalize tracking-wider ${getRoleBadgeColor(
                      user.role
                    )}`}
                  >
                    {user.role}
                  </span>
                </div>
                <button
                  onClick={logout}
                  className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-50/55 hover:text-red-650 transition-all duration-200"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-3.5 py-2 rounded-xl text-sm font-semibold text-zinc-600 hover:text-emerald-650 hover:bg-emerald-50/30 transition-all duration-200"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="px-3.5 py-2 rounded-xl text-sm font-semibold text-zinc-600 hover:text-emerald-650 hover:bg-emerald-50/30 transition-all duration-200"
                >
                  Sign Up
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center px-4.5 py-2.5 rounded-xl shadow-sm text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 hover:-translate-y-0.5 transition-all duration-200 active:translate-y-0"
                >
                  Donate Food
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-xl text-zinc-500 hover:text-emerald-600 hover:bg-zinc-100/65 focus:outline-none"
            >
              {isOpen ? <X className="block h-6 w-6" /> : <Menu className="block h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden border-t border-zinc-100 bg-white/95 backdrop-blur-md px-2 pt-2 pb-3 space-y-1">
          {user ? (
            <>
              <div className="px-3 py-2.5 border-b border-zinc-100 mb-2.5">
                <p className="text-base font-bold text-zinc-800">{user.name}</p>
                <p className="text-xs text-zinc-400">{user.email}</p>
                <span
                  className={`inline-block text-[10px] px-2.5 py-0.5 rounded-full border font-bold capitalize mt-2 ${getRoleBadgeColor(
                    user.role
                  )}`}
                >
                  {user.role}
                </span>
              </div>
              <Link
                href={getDashboardLink(user.role)}
                onClick={() => setIsOpen(false)}
                className="flex items-center space-x-2.5 px-3 py-3 rounded-xl text-base font-semibold text-zinc-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors"
              >
                <LayoutDashboard className="h-5 w-5 text-zinc-400" />
                <span>Dashboard</span>
              </Link>
              <button
                onClick={() => {
                  setIsOpen(false);
                  logout();
                }}
                className="w-full text-left flex items-center space-x-2.5 px-3 py-3 rounded-xl text-base font-semibold text-red-500 hover:bg-red-50 hover:text-red-650 transition-colors"
              >
                <LogOut className="h-5 w-5 text-red-400" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                onClick={() => setIsOpen(false)}
                className="block px-3 py-3 rounded-xl text-base font-semibold text-zinc-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={() => setIsOpen(false)}
                className="block px-3 py-3 rounded-xl text-base font-semibold text-zinc-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors"
              >
                Sign Up
              </Link>
              <Link
                href="/login"
                onClick={() => setIsOpen(false)}
                className="block text-center px-3 py-3 rounded-xl text-base font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors"
              >
                Donate Food
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
