import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Donation from "@/models/Donation";
import User from "@/models/User";
import { getAuthUser } from "@/lib/auth";

export async function GET(req) {
  try {
    const user = await getAuthUser(req);
    // Support either admin, or public/anonymous read for landing page live stats
    // We want the landing page to show: meals saved, active donations, active volunteers.
    // So let's make this endpoint accessible without admin auth (just returns general count metrics), 
    // and if auth'd admin, return detailed user breakdown.

    await dbConnect();
    const now = new Date();

    // 1. Total meals saved (completed donations sum of quantity)
    const completedDonations = await Donation.find({ status: "completed" });
    const mealsSaved = completedDonations.reduce((sum, item) => sum + (item.quantity || 0), 0);

    // 2. Active donations count
    const activeDonationsCount = await Donation.countDocuments({
      status: { $in: ["pending", "requested", "assigned"] },
      expiryTime: { $gt: now },
    });

    // 3. Active volunteers count
    const volunteerCount = await User.countDocuments({ role: "volunteer", status: "approved" });

    // 4. User stats (restricted to admin for detail)
    let extraStats = {};
    if (user && user.role === "admin") {
      const donorCount = await User.countDocuments({ role: "donor" });
      const receiverCount = await User.countDocuments({ role: "receiver" });
      const totalUsers = await User.countDocuments({});
      const totalDonations = await Donation.countDocuments({});

      const completedCount = completedDonations.length;
      const successRate = totalDonations > 0 ? Math.round((completedCount / totalDonations) * 100) : 0;

      extraStats = {
        donorCount,
        receiverCount,
        totalUsers,
        totalDonations,
        successRate,
      };
    }

    return NextResponse.json(
      {
        mealsSaved,
        activeDonations: activeDonationsCount,
        activeVolunteers: volunteerCount,
        ...extraStats,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
