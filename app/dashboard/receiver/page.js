"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { useToast } from "@/lib/ToastContext";
import {
  ChefHat,
  Search,
  Filter,
  MapPin,
  Clock,
  Layers,
  HeartHandshake,
  CheckCircle,
  Loader2,
  Calendar,
} from "lucide-react";

export default function ReceiverDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState("available"); // available or my_requests
  const [availableDonations, setAvailableDonations] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [foodTypeFilter, setFoodTypeFilter] = useState("");

  const fetchAvailable = async (silent = false) => {
    if (!silent && activeTab === "available") setLoading(true);
    try {
      const q = new URLSearchParams();
      if (searchQuery) q.append("search", searchQuery);
      if (foodTypeFilter) q.append("foodType", foodTypeFilter);

      const res = await fetch(`/api/donations?${q.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setAvailableDonations(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const fetchMyRequests = async (silent = false) => {
    if (!silent && activeTab === "my_requests") setLoading(true);
    try {
      const res = await fetch("/api/donations?my=true");
      if (res.ok) {
        const data = await res.json();
        setMyRequests(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "available") {
      fetchAvailable();
    } else {
      fetchMyRequests();
    }
  }, [activeTab, foodTypeFilter]);

  // Handle Live updates polling
  useEffect(() => {
    const interval = setInterval(() => {
      if (activeTab === "available") {
        fetchAvailable(true);
      } else {
        fetchMyRequests(true);
      }
    }, 8000);

    return () => clearInterval(interval);
  }, [activeTab, searchQuery, foodTypeFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchAvailable();
  };

  const handleRequest = async (id) => {
    try {
      const res = await fetch(`/api/donations/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "request" }),
      });

      if (res.ok) {
        showToast("Food request successfully submitted!", "success");
        // Remove from available and refresh
        setAvailableDonations((prev) => prev.filter((d) => d._id !== id));
        fetchAvailable(true);
      } else {
        const data = await res.json();
        showToast(data.error || "Failed to request food", "error");
      }
    } catch (err) {
      showToast("An error occurred", "error");
    }
  };

  const isExpired = (expiry) => {
    return new Date(expiry) <= new Date();
  };

  const getStatusBadge = (donation) => {
    if (isExpired(donation.expiryTime) && donation.status !== "completed") {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200">
          Expired
        </span>
      );
    }

    switch (donation.status) {
      case "requested":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
            Pending Delivery
          </span>
        );
      case "assigned":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
            En Route
          </span>
        );
      case "completed":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800 border border-green-200">
            Completed (Delivered)
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Receiver Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500 font-medium">
          Browse available surplus food listings and request meals.
        </p>
      </div>

      {/* Tabs Layout */}
      <div className="flex border-b border-gray-200 mb-8 space-x-6">
        <button
          onClick={() => {
            setActiveTab("available");
            setLoading(true);
          }}
          className={`pb-4 text-base font-bold transition-all border-b-2 ${
            activeTab === "available"
              ? "border-emerald-500 text-emerald-600"
              : "border-transparent text-gray-400 hover:text-gray-600"
          }`}
        >
          Available Listings
        </button>
        <button
          onClick={() => {
            setActiveTab("my_requests");
            setLoading(true);
          }}
          className={`pb-4 text-base font-bold transition-all border-b-2 ${
            activeTab === "my_requests"
              ? "border-emerald-500 text-emerald-600"
              : "border-transparent text-gray-400 hover:text-gray-600"
          }`}
        >
          My Requested Claims
        </button>
      </div>

      {activeTab === "available" ? (
        <div className="space-y-6">
          {/* Search + Filter Forms */}
          <form
            onSubmit={handleSearchSubmit}
            className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between"
          >
            <div className="relative w-full md:flex-1">
              <Search className="absolute left-3 top-3.5 h-4.5 w-4.5 text-gray-400" />
              <input
                type="text"
                placeholder="Search food by name or pickup location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white text-sm"
              />
            </div>

            <div className="flex w-full md:w-auto items-center gap-3">
              <div className="relative w-full sm:w-48">
                <Filter className="absolute left-3 top-3.5 h-4.5 w-4.5 text-gray-400 pointer-events-none" />
                <select
                  value={foodTypeFilter}
                  onChange={(e) => setFoodTypeFilter(e.target.value)}
                  className="w-full pl-10 pr-8 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white text-sm appearance-none"
                >
                  <option value="">All Food Types</option>
                  <option value="veg">Veg Only</option>
                  <option value="non-veg">Non-Veg Only</option>
                </select>
              </div>

              <button
                type="submit"
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-sm transition-all shadow-sm flex-shrink-0"
              >
                Search
              </button>
            </div>
          </form>

          {/* Listings */}
          {loading ? (
            <div className="flex justify-center items-center py-24">
              <Loader2 className="h-10 w-10 text-emerald-500 animate-spin" />
            </div>
          ) : availableDonations.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
              <ChefHat className="h-14 w-14 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 font-bold text-lg">No active donations found</p>
              <p className="text-gray-400 text-sm mt-1 max-w-sm mx-auto">
                All food listings are currently claimed or expired. Check back in a few minutes!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {availableDonations.map((d) => (
                <div
                  key={d._id}
                  className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="font-extrabold text-xl text-gray-900 tracking-tight leading-tight">
                        {d.foodName}
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold capitalize bg-green-50 text-green-700 border border-green-100">
                        {d.foodType}
                      </span>
                    </div>

                    <div className="space-y-3 mb-6 text-sm text-gray-600">
                      <div className="flex items-center">
                        <Layers className="h-4.5 w-4.5 text-emerald-500 mr-2.5" />
                        <span className="font-semibold text-gray-800">
                          {d.quantity} {d.quantity === 1 ? "serving" : "servings"} available
                        </span>
                      </div>

                      <div className="flex items-center">
                        <MapPin className="h-4.5 w-4.5 text-gray-400 mr-2.5 flex-shrink-0" />
                        <span className="truncate">{d.pickupLocation}</span>
                      </div>

                      <div className="flex items-center">
                        <Clock className="h-4.5 w-4.5 text-gray-400 mr-2.5" />
                        <span className="text-red-600 font-medium">
                          Expires: {new Date(d.expiryTime).toLocaleTimeString()}
                        </span>
                      </div>

                      <div className="border-t border-gray-100 pt-3 mt-3">
                        <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider block mb-1">
                          Donated by
                        </span>
                        <p className="font-bold text-gray-800">{d.donor?.name || "Anonymous Donor"}</p>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleRequest(d._id)}
                    className="w-full flex items-center justify-center py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-all shadow-sm hover:shadow"
                  >
                    <HeartHandshake className="h-5 w-5 mr-2" />
                    Request Food
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* My Claims Requests */
        <div>
          {loading ? (
            <div className="flex justify-center items-center py-24">
              <Loader2 className="h-10 w-10 text-emerald-500 animate-spin" />
            </div>
          ) : myRequests.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
              <HeartHandshake className="h-14 w-14 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 font-bold text-lg">No food claims requested</p>
              <p className="text-gray-400 text-sm mt-1 max-w-sm mx-auto">
                Once you click "Request Food" on an active listing, it will show up here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myRequests.map((d) => (
                <div
                  key={d._id}
                  className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="font-extrabold text-xl text-gray-900 tracking-tight leading-tight">
                        {d.foodName}
                      </h3>
                      {getStatusBadge(d)}
                    </div>

                    <div className="space-y-3 mb-6 text-sm text-gray-600">
                      <div className="flex items-center">
                        <Layers className="h-4.5 w-4.5 text-emerald-500 mr-2.5" />
                        <span className="font-semibold text-gray-800">
                          {d.quantity} {d.quantity === 1 ? "serving" : "servings"}{" "}
                          <span className="capitalize text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 ml-1.5 text-xs font-bold">
                            {d.foodType}
                          </span>
                        </span>
                      </div>

                      <div className="flex items-center">
                        <MapPin className="h-4.5 w-4.5 text-gray-400 mr-2.5 flex-shrink-0" />
                        <span className="truncate">{d.pickupLocation}</span>
                      </div>

                      <div className="flex items-center">
                        <Calendar className="h-4.5 w-4.5 text-gray-400 mr-2.5" />
                        <span>Expires: {new Date(d.expiryTime).toLocaleString()}</span>
                      </div>

                      <div className="border-t border-gray-100 pt-3 mt-3">
                        <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider block mb-1">
                          Donated by
                        </span>
                        <p className="font-bold text-gray-800">{d.donor?.name || "Anonymous Donor"}</p>
                      </div>

                      {d.volunteer && (
                        <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 mt-3 flex items-center space-x-2">
                          <CheckCircle className="h-5 w-5 text-amber-500 flex-shrink-0" />
                          <div className="text-xs text-amber-800">
                            <p className="font-bold">Assigned to Volunteer Courier</p>
                            <p className="opacity-90">{d.volunteer.name} ({d.volunteer.email})</p>
                          </div>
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
