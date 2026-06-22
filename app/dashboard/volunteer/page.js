"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { useToast } from "@/lib/ToastContext";
import {
  ChefHat,
  Truck,
  MapPin,
  Clock,
  Layers,
  CheckCircle,
  Calendar,
  Loader2,
  Navigation,
} from "lucide-react";

export default function VolunteerDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState("available"); // available or my_tasks
  const [availableTasks, setAvailableTasks] = useState([]);
  const [myTasks, setMyTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAvailableTasks = async (silent = false) => {
    if (!silent && activeTab === "available") setLoading(true);
    try {
      const res = await fetch("/api/donations");
      if (res.ok) {
        const data = await res.json();
        // Available tasks are either pending or requested, and have no volunteer
        setAvailableTasks(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const fetchMyTasks = async (silent = false) => {
    if (!silent && activeTab === "my_tasks") setLoading(true);
    try {
      const res = await fetch("/api/donations?my=true");
      if (res.ok) {
        const data = await res.json();
        setMyTasks(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "available") {
      fetchAvailableTasks();
    } else {
      fetchMyTasks();
    }
  }, [activeTab]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (activeTab === "available") {
        fetchAvailableTasks(true);
      } else {
        fetchMyTasks(true);
      }
    }, 8000);

    return () => clearInterval(interval);
  }, [activeTab]);

  const handleAcceptTask = async (id) => {
    try {
      const res = await fetch(`/api/donations/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "accept" }),
      });

      if (res.ok) {
        showToast("Delivery task accepted!", "success");
        setAvailableTasks((prev) => prev.filter((t) => t._id !== id));
        fetchAvailableTasks(true);
      } else {
        const data = await res.json();
        showToast(data.error || "Failed to accept task", "error");
      }
    } catch (err) {
      showToast("An error occurred", "error");
    }
  };

  const handleCompleteTask = async (id) => {
    try {
      const res = await fetch(`/api/donations/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "complete" }),
      });

      if (res.ok) {
        showToast("Delivery marked as completed! Thank you for volunteering.", "success");
        fetchMyTasks(true);
      } else {
        const data = await res.json();
        showToast(data.error || "Failed to complete task", "error");
      }
    } catch (err) {
      showToast("An error occurred", "error");
    }
  };

  const isExpired = (expiry) => {
    return new Date(expiry) <= new Date();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Volunteer Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500 font-medium">
          Accept food pickup runs and deliver meals to organizations.
        </p>
      </div>

      {/* Tabs */}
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
          Available Delivery Runs
        </button>
        <button
          onClick={() => {
            setActiveTab("my_tasks");
            setLoading(true);
          }}
          className={`pb-4 text-base font-bold transition-all border-b-2 ${
            activeTab === "my_tasks"
              ? "border-emerald-500 text-emerald-600"
              : "border-transparent text-gray-400 hover:text-gray-600"
          }`}
        >
          My Active & Completed Deliveries
        </button>
      </div>

      {activeTab === "available" ? (
        <div>
          {loading ? (
            <div className="flex justify-center items-center py-24">
              <Loader2 className="h-10 w-10 text-emerald-500 animate-spin" />
            </div>
          ) : availableTasks.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
              <Truck className="h-14 w-14 text-gray-300 mx-auto mb-4 animate-bounce" />
              <p className="text-gray-600 font-bold text-lg">No active runs available</p>
              <p className="text-gray-400 text-sm mt-1 max-w-sm mx-auto">
                No food posts need courier services right now. We will notify you when a donation is requested.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {availableTasks.map((t) => (
                <div
                  key={t._id}
                  className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="font-extrabold text-xl text-gray-900 tracking-tight leading-tight">
                        {t.foodName}
                      </h3>
                      {t.status === "requested" ? (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100">
                          Requested (NGO Waiting)
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-yellow-50 text-yellow-700 border border-yellow-100">
                          Pending Claim
                        </span>
                      )}
                    </div>

                    <div className="space-y-3 mb-6 text-sm text-gray-600">
                      <div className="flex items-center">
                        <Layers className="h-4.5 w-4.5 text-emerald-500 mr-2.5" />
                        <span className="font-semibold text-gray-800">
                          {t.quantity} {t.quantity === 1 ? "serving" : "servings"}{" "}
                          <span className="capitalize text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 ml-1.5 text-xs font-bold">
                            {t.foodType}
                          </span>
                        </span>
                      </div>

                      <div className="flex items-center">
                        <MapPin className="h-4.5 w-4.5 text-gray-400 mr-2.5 flex-shrink-0" />
                        <span className="truncate">Pickup: {t.pickupLocation}</span>
                      </div>

                      <div className="flex items-center">
                        <Clock className="h-4.5 w-4.5 text-gray-400 mr-2.5" />
                        <span className="text-red-600 font-medium">
                          Expires: {new Date(t.expiryTime).toLocaleTimeString()}
                        </span>
                      </div>

                      <div className="border-t border-gray-100 pt-3 mt-3 space-y-1">
                        <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">
                          Donor Details
                        </p>
                        <p className="font-bold text-gray-800">{t.donor?.name || "Anonymous Donor"}</p>
                      </div>

                      {t.receiver && (
                        <div className="border-t border-gray-100 pt-3 space-y-1">
                          <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">
                            Receiver NGO
                          </p>
                          <p className="font-bold text-gray-800">{t.receiver.name}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => handleAcceptTask(t._id)}
                    className="w-full flex items-center justify-center py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-all shadow-sm hover:shadow"
                  >
                    <Navigation className="h-5 w-5 mr-2" />
                    Accept Pickup Run
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* My Active and Completed Runs */
        <div>
          {loading ? (
            <div className="flex justify-center items-center py-24">
              <Loader2 className="h-10 w-10 text-emerald-500 animate-spin" />
            </div>
          ) : myTasks.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
              <CheckCircle className="h-14 w-14 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 font-bold text-lg">No courier history</p>
              <p className="text-gray-400 text-sm mt-1 max-w-sm mx-auto">
                Any delivery tasks you accept will appear here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myTasks.map((t) => (
                <div
                  key={t._id}
                  className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="font-extrabold text-xl text-gray-900 tracking-tight leading-tight">
                        {t.foodName}
                      </h3>
                      {t.status === "completed" ? (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-800 border border-green-200">
                          Delivered
                        </span>
                      ) : isExpired(t.expiryTime) ? (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200">
                          Expired
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-850 border border-amber-200 animate-pulse">
                          Active (En Route)
                        </span>
                      )}
                    </div>

                    <div className="space-y-3 mb-6 text-sm text-gray-600">
                      <div className="flex items-center">
                        <Layers className="h-4.5 w-4.5 text-emerald-500 mr-2.5" />
                        <span className="font-semibold text-gray-800">
                          {t.quantity} {t.quantity === 1 ? "serving" : "servings"}{" "}
                          <span className="capitalize text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 ml-1.5 text-xs font-bold">
                            {t.foodType}
                          </span>
                        </span>
                      </div>

                      <div className="flex items-center">
                        <MapPin className="h-4.5 w-4.5 text-gray-400 mr-2.5 flex-shrink-0" />
                        <span className="truncate">Pickup: {t.pickupLocation}</span>
                      </div>

                      <div className="flex items-center">
                        <Calendar className="h-4.5 w-4.5 text-gray-400 mr-2.5" />
                        <span>Expires: {new Date(t.expiryTime).toLocaleString()}</span>
                      </div>

                      <div className="border-t border-gray-100 pt-3 mt-3 space-y-1">
                        <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">
                          Donor Details
                        </p>
                        <p className="font-bold text-gray-850">{t.donor?.name || "Anonymous Donor"}</p>
                        <p className="text-xs text-gray-400">{t.donor?.email}</p>
                      </div>

                      {t.receiver && (
                        <div className="border-t border-gray-100 pt-3 space-y-1">
                          <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">
                            NGO Recipient (Delivery Destination)
                          </p>
                          <p className="font-bold text-gray-850">{t.receiver.name}</p>
                          <p className="text-xs text-gray-400">{t.receiver.email}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {t.status === "assigned" && !isExpired(t.expiryTime) && (
                    <button
                      onClick={() => handleCompleteTask(t._id)}
                      className="w-full flex items-center justify-center py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-all shadow-sm hover:shadow"
                    >
                      <CheckCircle className="h-5 w-5 mr-2" />
                      Mark as Delivered
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
