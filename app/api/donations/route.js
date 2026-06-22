import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Donation from "@/models/Donation";
import { getAuthUser } from "@/lib/auth";

export async function POST(req) {
  try {
    const user = await getAuthUser(req);
    if (!user || user.role !== "donor") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const { foodName, quantity, foodType, pickupLocation, expiryTime, imageUrl } =
      await req.json();

    if (!foodName || !quantity || !foodType || !pickupLocation || !expiryTime) {
      return NextResponse.json(
        { error: "Please provide all required fields" },
        { status: 400 }
      );
    }

    const donation = await Donation.create({
      donor: user.userId,
      foodName,
      quantity,
      foodType,
      pickupLocation,
      expiryTime: new Date(expiryTime),
      imageUrl: imageUrl || "",
      status: "pending",
    });

    return NextResponse.json(donation, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(req) {
  try {
    const user = await getAuthUser(req);
    await dbConnect();

    const { searchParams } = new URL(req.url);
    const my = searchParams.get("my") === "true";
    const foodType = searchParams.get("foodType");
    const search = searchParams.get("search");

    const now = new Date();

    let query = {};

    if (my) {
      if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      if (user.role === "donor") {
        query.donor = user.userId;
      } else if (user.role === "receiver") {
        query.receiver = user.userId;
      } else if (user.role === "volunteer") {
        query.volunteer = user.userId;
      } else if (user.role === "admin") {
        // Admin sees all in 'my' query
      }
    } else {
      // General feed
      query.expiryTime = { $gt: now }; // Exclude expired food

      if (user && user.role === "volunteer") {
        // Volunteers see items that are requested (need pickup) or pending (can accept directly)
        // and have no volunteer assigned yet
        query.status = { $in: ["pending", "requested"] };
        query.volunteer = null;
      } else {
        // Receivers / public see pending food listings that haven't been claimed/requested
        query.status = "pending";
      }

      if (foodType) {
        query.foodType = foodType;
      }

      if (search) {
        query.$or = [
          { foodName: { $regex: search, $options: "i" } },
          { pickupLocation: { $regex: search, $options: "i" } },
        ];
      }
    }

    const donations = await Donation.find(query)
      .populate("donor", "name email")
      .populate("receiver", "name email")
      .populate("volunteer", "name email")
      .sort({ createdAt: -1 });

    return NextResponse.json(donations, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
