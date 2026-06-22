import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Donation from "@/models/Donation";
import { getAuthUser } from "@/lib/auth";

export async function PUT(req, { params }) {
  try {
    const user = await getAuthUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    await dbConnect();

    const donation = await Donation.findById(id);
    if (!donation) {
      return NextResponse.json({ error: "Donation not found" }, { status: 404 });
    }

    const body = await req.json();
    const { action } = body; // action can be 'request', 'accept', 'complete', 'update'

    if (action === "request") {
      if (user.role !== "receiver") {
        return NextResponse.json(
          { error: "Only receivers can request food" },
          { status: 403 }
        );
      }
      if (donation.status !== "pending") {
        return NextResponse.json(
          { error: "Food is no longer available" },
          { status: 400 }
        );
      }

      donation.status = "requested";
      donation.receiver = user.userId;
      await donation.save();
      return NextResponse.json(donation, { status: 200 });
    }

    if (action === "accept") {
      if (user.role !== "volunteer") {
        return NextResponse.json(
          { error: "Only volunteers can accept delivery tasks" },
          { status: 403 }
        );
      }
      // Can accept if pending (directly) or requested (by a receiver)
      if (donation.status !== "pending" && donation.status !== "requested") {
        return NextResponse.json(
          { error: "Task is no longer available" },
          { status: 400 }
        );
      }

      donation.status = "assigned";
      donation.volunteer = user.userId;
      await donation.save();
      return NextResponse.json(donation, { status: 200 });
    }

    if (action === "complete") {
      if (user.role !== "volunteer") {
        return NextResponse.json(
          { error: "Only volunteers can complete delivery tasks" },
          { status: 403 }
        );
      }
      if (donation.status !== "assigned" || donation.volunteer.toString() !== user.userId) {
        return NextResponse.json(
          { error: "This task is not assigned to you" },
          { status: 400 }
        );
      }

      donation.status = "completed";
      await donation.save();
      return NextResponse.json(donation, { status: 200 });
    }

    if (action === "update") {
      // General update (only for Donor who created it)
      if (donation.donor.toString() !== user.userId && user.role !== "admin") {
        return NextResponse.json(
          { error: "You do not have permission to update this post" },
          { status: 403 }
        );
      }

      const { foodName, quantity, foodType, pickupLocation, expiryTime, imageUrl } = body;
      if (foodName) donation.foodName = foodName;
      if (quantity) donation.quantity = quantity;
      if (foodType) donation.foodType = foodType;
      if (pickupLocation) donation.pickupLocation = pickupLocation;
      if (expiryTime) donation.expiryTime = new Date(expiryTime);
      if (imageUrl !== undefined) donation.imageUrl = imageUrl;

      await donation.save();
      return NextResponse.json(donation, { status: 200 });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const user = await getAuthUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    await dbConnect();

    const donation = await Donation.findById(id);
    if (!donation) {
      return NextResponse.json({ error: "Donation not found" }, { status: 404 });
    }

    // Only creator or admin can delete
    if (donation.donor.toString() !== user.userId && user.role !== "admin") {
      return NextResponse.json(
        { error: "You do not have permission to delete this post" },
        { status: 403 }
      );
    }

    await Donation.findByIdAndDelete(id);
    return NextResponse.json({ message: "Donation deleted successfully" }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
