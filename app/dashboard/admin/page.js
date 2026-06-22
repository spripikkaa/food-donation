"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { useToast } from "@/lib/ToastContext";
import {
  Users,
  Package,
  Heart,
  TrendingUp,
  ShieldAlert,
  ShieldCheck,
  Award,
  Loader2,
  Calendar,
  Layers,
} from "lucide-react";

export default function AdminDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState("users"); // users or donations
  const [users, setUsers] = useState([]);
  const [donations, setDonations] = useState([]);
  const [stats, setStats] = useState({
    mealsSaved: 0,
    activeDonations: 0,
    activeVolunteers: 0,
    donorCount: 0,
    receiverCount: 0,
    totalUsers: 0,
    totalDonations: 0,
    successRate: 0,
  });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/admin/stats");
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUsers = async (silent = false) => {
    if (!silent && activeTab === "users") setLoading(true);
    try {
      const res = await fetch("/api/admin/users");
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const fetchAllDonations = async (silent = false) => {
    if (!silent && activeTab === "donations") setLoading(true);
    try {
      const res = await fetch("/api/donations?my=true"); // Admins see all in 'my' route on backend
      if (res.ok) {
        const data = await res.json();
        setDonations(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    if (activeTab === "users") {
      fetchUsers();
    } else {
      fetchAllDonations();
    }
  }, [activeTab]);

  useEffect(() => {
    const interval = setInterval(() => {
      fetchStats();
      if (activeTab === "users") {
        fetchUsers(true);
      } else {
        fetchAllDonations(true);
      }
    }, 8000);

    return () => clearInterval(interval);
  }, [activeTab]);

  const handleToggleUserStatus = async (userId, currentStatus) => {
    const nextStatus = currentStatus === "approved" ? "blocked" : "approved";
    setActionLoading(userId);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, status: nextStatus }),
      });

      if (res.ok) {
        showToast(
          `User ${nextStatus === "approved" ? "approved" : "blocked"} successfully!`,
          "success"
        );
        setUsers((prev) =>
          prev.map((u) => (u._id === userId ? { ...u, status: nextStatus } : u))
        );
        fetchStats();
      } else {
        const data = await res.json();
        showToast(data.error || "Failed to update user", "error");
      }
    } catch (err) {
      showToast("An error occurred", "error");
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Admin Control Panel</h1>
        <p className="mt-1 text-sm text-gray-500 font-medium">
          Monitor platform metrics, manage active donations, and moderate user accounts.
        </p>
      </div>

      {/* Analytics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center space-x-3 mb-2">
            <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
              <Award className="h-5 w-5" />
            </div>
            <span className="text-sm font-semibold text-gray-400">Meals Delivered</span>
          </div>
          <p className="text-3xl font-black text-gray-800">{stats.mealsSaved}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center space-x-3 mb-2">
            <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
              <Package className="h-5 w-5" />
            </div>
            <span className="text-sm font-semibold text-gray-400">Active Listings</span>
          </div>
          <p className="text-3xl font-black text-gray-800">{stats.activeDonations}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center space-x-3 mb-2">
            <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
              <Users className="h-5 w-5" />
            </div>
            <span className="text-sm font-semibold text-gray-400">Total Users</span>
          </div>
          <p className="text-3xl font-black text-gray-800">{stats.totalUsers}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center space-x-3 mb-2">
            <div className="p-2 bg-yellow-50 rounded-lg text-yellow-600">
              <TrendingUp className="h-5 w-5" />
            </div>
            <span className="text-sm font-semibold text-gray-400">Success Rate</span>
          </div>
          <p className="text-3xl font-black text-gray-800">{stats.successRate}%</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-8 space-x-6">
        <button
          onClick={() => {
            setActiveTab("users");
            setLoading(true);
          }}
          className={`pb-4 text-base font-bold transition-all border-b-2 ${
            activeTab === "users"
              ? "border-emerald-500 text-emerald-600"
              : "border-transparent text-gray-400 hover:text-gray-600"
          }`}
        >
          User Accounts Management
        </button>
        <button
          onClick={() => {
            setActiveTab("donations");
            setLoading(true);
          }}
          className={`pb-4 text-base font-bold transition-all border-b-2 ${
            activeTab === "donations"
              ? "border-emerald-500 text-emerald-600"
              : "border-transparent text-gray-400 hover:text-gray-600"
          }`}
        >
          Platform Donation Tracker
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="h-10 w-10 text-emerald-500 animate-spin" />
        </div>
      ) : activeTab === "users" ? (
        /* Users List Table */
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-400 text-xs font-semibold uppercase tracking-wider border-b border-gray-100">
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-gray-900">{u.name}</td>
                    <td className="px-6 py-4">{u.email}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-0.5 rounded-full text-xs font-bold capitalize bg-gray-100 border border-gray-200">
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {u.status === "approved" ? (
                        <span className="inline-flex items-center text-emerald-600 font-semibold">
                          <ShieldCheck className="h-4.5 w-4.5 mr-1" />
                          Approved
                        </span>
                      ) : (
                        <span className="inline-flex items-center text-red-600 font-semibold">
                          <ShieldAlert className="h-4.5 w-4.5 mr-1" />
                          Blocked
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleToggleUserStatus(u._id, u.status)}
                        disabled={actionLoading === u._id}
                        className={`inline-flex items-center px-3 py-1.5 rounded-lg border text-xs font-bold transition-colors ${
                          u.status === "approved"
                            ? "border-red-200 text-red-600 hover:bg-red-50"
                            : "border-emerald-200 text-emerald-600 hover:bg-emerald-50"
                        } disabled:opacity-50`}
                      >
                        {actionLoading === u._id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
                        ) : null}
                        {u.status === "approved" ? "Block Account" : "Approve Account"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Donations List Display */
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          {donations.length === 0 ? (
            <div className="text-center py-20">
              <Package className="h-12 w-12 text-gray-350 mx-auto mb-2" />
              <p className="text-gray-500 font-semibold">No donations created on the platform yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {donations.map((d) => (
                <div
                  key={d._id}
                  className="border border-gray-100 rounded-2xl p-5 hover:shadow-md transition-shadow relative bg-gray-50/50 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="font-extrabold text-lg text-gray-900 leading-tight">
                        {d.foodName}
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold capitalize bg-gray-100 border border-gray-200 text-gray-700">
                        {d.status}
                      </span>
                    </div>

                    <div className="space-y-2.5 my-4 text-xs sm:text-sm text-gray-650">
                      <div className="flex items-center">
                        <Layers className="h-4.5 w-4.5 text-emerald-500 mr-2" />
                        <span>
                          {d.quantity} {d.quantity === 1 ? "serving" : "servings"}{" "}
                          <span className="font-bold capitalize text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 ml-1">
                            {d.foodType}
                          </span>
                        </span>
                      </div>

                      <div className="flex items-center">
                        <MapPin className="h-4.5 w-4.5 text-gray-400 mr-2 flex-shrink-0" />
                        <span className="truncate">{d.pickupLocation}</span>
                      </div>

                      <div className="flex items-center">
                        <Calendar className="h-4.5 w-4.5 text-gray-400 mr-2" />
                        <span>Expires: {new Date(d.expiryTime).toLocaleString()}</span>
                      </div>

                      <div className="border-t border-gray-100 pt-2 mt-2 space-y-1">
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                          Donor
                        </p>
                        <p className="font-bold text-gray-800">{d.donor?.name || "Unknown Donor"}</p>
                      </div>

                      {d.receiver && (
                        <div className="border-t border-gray-100 pt-2 space-y-1">
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                            NGO Claimed
                          </p>
                          <p className="font-bold text-gray-800">{d.receiver.name}</p>
                        </div>
                      )}

                      {d.volunteer && (
                        <div className="border-t border-gray-100 pt-2 space-y-1">
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                            Courier Volunteer
                          </p>
                          <p className="font-bold text-gray-800">{d.volunteer.name}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
