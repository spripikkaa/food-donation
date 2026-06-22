"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/AuthContext";
import { ChefHat, ArrowRight, ShieldCheck, Truck, HeartHandshake, Award } from "lucide-react";

export default function Home() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    mealsSaved: 0,
    activeDonations: 0,
    activeVolunteers: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch("/api/admin/stats");
        if (res.ok) {
          const data = await res.json();
          setStats({
            mealsSaved: data.mealsSaved || 0,
            activeDonations: data.activeDonations || 0,
            activeVolunteers: data.activeVolunteers || 0,
          });
        }
      } catch (err) {
        console.error("Error fetching stats:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-emerald-600 to-green-500 text-white overflow-hidden py-24 sm:py-32">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent pointer-events-none"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center space-x-2 bg-emerald-500/30 border border-emerald-400/20 px-3.5 py-1.5 rounded-full text-sm font-semibold tracking-wide text-emerald-100 mb-6 uppercase">
              <Award className="h-4.5 w-4.5 text-emerald-300" />
              <span>Real-Time Food Rescue System</span>
            </div>
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight mb-6 leading-tight">
              Share Food, <br />
              <span className="bg-gradient-to-r from-yellow-300 to-amber-200 bg-clip-text text-transparent">
                Reduce Waste.
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-emerald-50 max-w-2xl mx-auto mb-10 leading-relaxed">
              FoodShare connects food donors, receivers, and volunteers in real-time. Join us to divert surplus meals from landfills to those in need.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href={user ? `/dashboard/${user.role}` : "/login"}
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 bg-white text-emerald-700 font-semibold rounded-xl shadow-lg hover:shadow-xl hover:bg-emerald-50 transition-all duration-200"
              >
                Donate Food
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <Link
                href={user ? `/dashboard/${user.role}` : "/login"}
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 bg-emerald-700/40 text-white border border-emerald-400/30 font-semibold rounded-xl hover:bg-emerald-700/60 transition-all duration-200"
              >
                Find Food Near You
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Live Impact Stats Section */}
      <section className="relative z-10 -mt-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center p-4 border-b md:border-b-0 md:border-r border-gray-100">
            <p className="text-5xl font-black text-emerald-600 mb-1">
              {loading ? "..." : stats.mealsSaved.toLocaleString()}
            </p>
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
              Meals Saved
            </p>
          </div>
          <div className="text-center p-4 border-b md:border-b-0 md:border-r border-gray-100">
            <p className="text-5xl font-black text-emerald-600 mb-1">
              {loading ? "..." : stats.activeDonations.toLocaleString()}
            </p>
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
              Active Donations
            </p>
          </div>
          <div className="text-center p-4">
            <p className="text-5xl font-black text-emerald-600 mb-1">
              {loading ? "..." : stats.activeVolunteers.toLocaleString()}
            </p>
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
              Active Volunteers
            </p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            How It Works
          </h2>
          <p className="text-lg text-gray-500">
            Our platform enables seamless, transparent, and direct logistics. Here is how each role makes an impact.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Card 1 */}
          <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300">
            <div className="inline-flex p-3 rounded-xl bg-green-50 text-green-600 mb-6">
              <ChefHat className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">1. Donors Post Food</h3>
            <p className="text-gray-500 leading-relaxed">
              Restaurants, catering services, or individuals post listings of excess food, noting quantity, type, and expiry window.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300">
            <div className="inline-flex p-3 rounded-xl bg-blue-50 text-blue-600 mb-6">
              <HeartHandshake className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">2. Receivers Claim</h3>
            <p className="text-gray-500 leading-relaxed">
              NGOs, community centers, or people in need view active listings and request meals with a single click.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300">
            <div className="inline-flex p-3 rounded-xl bg-amber-50 text-amber-600 mb-6">
              <Truck className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">3. Volunteers Deliver</h3>
            <p className="text-gray-500 leading-relaxed">
              Volunteer delivery agents accept pickup tasks, transport the food safely, and verify delivery status.
            </p>
          </div>
        </div>
      </section>

      {/* Safety Section */}
      <section className="bg-white border-t border-gray-100 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:flex lg:items-center lg:justify-between gap-10">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl mb-4">
                Safety & Transparency First
              </h2>
              <p className="text-lg text-gray-500 leading-relaxed mb-6">
                All donation posts feature auto-calculated expiry count-downs. Our team monitors active deliveries and audits platform usage to ensure food safety guidelines are fully met.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex items-center space-x-3 text-sm text-gray-700 font-semibold">
                  <ShieldCheck className="h-6 w-6 text-emerald-500 flex-shrink-0" />
                  <span>Real-time Expiry Deactivation</span>
                </div>
                <div className="flex items-center space-x-3 text-sm text-gray-700 font-semibold">
                  <ShieldCheck className="h-6 w-6 text-emerald-500 flex-shrink-0" />
                  <span>Admin User Moderation</span>
                </div>
              </div>
            </div>
            <div className="mt-10 lg:mt-0 flex-shrink-0">
              <div className="inline-flex items-center justify-center p-6 rounded-3xl bg-emerald-50 border border-emerald-100 text-emerald-600">
                <HeartHandshake className="h-28 w-28 animate-pulse" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
