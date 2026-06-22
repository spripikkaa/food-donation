"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { useToast } from "@/lib/ToastContext";
import {
  ChefHat,
  Plus,
  Trash2,
  Calendar,
  MapPin,
  Clock,
  Package,
  Layers,
  Loader2,
} from "lucide-react";

export default function DonorDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [foodName, setFoodName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [foodType, setFoodType] = useState("veg");
  const [pickupLocation, setPickupLocation] = useState("");
  const [expiryTime, setExpiryTime] = useState("");

  const fetchMyDonations = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/donations?my=true");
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
    fetchMyDonations();

    // 8 seconds interval polling for live updates
    const interval = setInterval(() => {
      fetchMyDonations(true);
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!foodName || !quantity || !pickupLocation || !expiryTime) {
      showToast("Please fill in all fields", "error");
      return;
    }

    const expiryDate = new Date(expiryTime);
    if (expiryDate <= new Date()) {
      showToast("Expiry time must be in the future", "error");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          foodName,
          quantity: parseInt(quantity),
          foodType,
          pickupLocation,
          expiryTime,
        }),
      });

      if (res.ok) {
        showToast("Food donation posted successfully!", "success");
        // Reset form
        setFoodName("");
        setQuantity("");
        setPickupLocation("");
        setExpiryTime("");
        // Reload listings
        fetchMyDonations(true);
      } else {
        const data = await res.json();
        showToast(data.error || "Failed to post donation", "error");
      }
    } catch (err) {
      showToast("An error occurred", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this listing?")) return;

    try {
      const res = await fetch(`/api/donations/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        showToast("Donation post deleted", "success");
        setDonations((prev) => prev.filter((d) => d._id !== id));
      } else {
        const data = await res.json();
        showToast(data.error || "Failed to delete post", "error");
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
      case "pending":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-yellow-100 text-yellow-800 border border-yellow-200">
            Available (Pending)
          </span>
        );
      case "requested":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
            Requested (NGO Claimed)
          </span>
        );
      case "assigned":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
            Assigned (Volunteer Picked)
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
      <div className="md:flex md:items-center md:justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Donor Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">
            Post surplus food items and monitor active deliveries.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Post Form */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm h-fit">
          <div className="flex items-center space-x-2 pb-4 mb-6 border-b border-gray-100">
            <ChefHat className="h-6 w-6 text-emerald-500" />
            <h2 className="text-xl font-bold text-gray-900">Post Food Donation</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Food Item Name</label>
              <input
                type="text"
                required
                value={foodName}
                onChange={(e) => setFoodName(e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white text-sm"
                placeholder="e.g. Biryani, Bread rolls"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Quantity (plates/boxes)
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white text-sm"
                  placeholder="15"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Food Type</label>
                <select
                  value={foodType}
                  onChange={(e) => setFoodType(e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white text-sm"
                >
                  <option value="veg">Veg</option>
                  <option value="non-veg">Non-Veg</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Pickup Location</label>
              <input
                type="text"
                required
                value={pickupLocation}
                onChange={(e) => setPickupLocation(e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white text-sm"
                placeholder="e.g. 5th Main, Sector 4"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date & Time</label>
              <input
                type="datetime-local"
                required
                value={expiryTime}
                onChange={(e) => setExpiryTime(e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Plus className="h-5 w-5 mr-2" />}
              Publish Listing
            </button>
          </form>
        </div>

        {/* Listings Display */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Your Posted Donations</h2>

            {loading ? (
              <div className="flex justify-center items-center py-20">
                <Loader2 className="h-10 w-10 text-emerald-500 animate-spin" />
              </div>
            ) : donations.length === 0 ? (
              <div className="text-center py-16 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                <Package className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600 font-medium">You haven't posted any food donations yet.</p>
                <p className="text-gray-400 text-sm mt-1">Use the form to list your first food rescue!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {donations.map((d) => (
                  <div
                    key={d._id}
                    className="border border-gray-100 rounded-xl p-5 hover:shadow-md transition-shadow relative bg-gray-50/50 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="font-bold text-lg text-gray-900 leading-tight pr-2">
                          {d.foodName}
                        </h3>
                        {getStatusBadge(d)}
                      </div>

                      <div className="space-y-2.5 my-4 text-sm text-gray-600">
                        <div className="flex items-center">
                          <Layers className="h-4 w-4 text-emerald-500 mr-2" />
                          <span>
                            {d.quantity} {d.quantity === 1 ? "serving" : "servings"}{" "}
                            <span className="font-semibold capitalize text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 ml-1.5">
                              {d.foodType}
                            </span>
                          </span>
                        </div>

                        <div className="flex items-center">
                          <MapPin className="h-4 w-4 text-gray-400 mr-2 flex-shrink-0" />
                          <span className="truncate">{d.pickupLocation}</span>
                        </div>

                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                          <span>Expires: {new Date(d.expiryTime).toLocaleString()}</span>
                        </div>

                        {d.receiver && (
                          <div className="border-t border-gray-100 pt-2 mt-2">
                            <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded border border-blue-100">
                              NGO Claim: {d.receiver.name}
                            </span>
                          </div>
                        )}

                        {d.volunteer && (
                          <div className="mt-1">
                            <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded border border-amber-100">
                              Courier: {d.volunteer.name}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="border-t border-gray-100 pt-4 flex justify-between items-center">
                      <span className="text-xs text-gray-400 flex items-center">
                        <Clock className="h-3.5 w-3.5 mr-1" />
                        Posted {new Date(d.createdAt).toLocaleDateString()}
                      </span>

                      {d.status === "pending" && (
                        <button
                          onClick={() => handleDelete(d._id)}
                          className="flex items-center space-x-1 px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
