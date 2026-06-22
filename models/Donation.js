import mongoose from "mongoose";

const DonationSchema = new mongoose.Schema(
  {
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    foodName: {
      type: String,
      required: [true, "Please provide food name"],
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, "Please provide quantity (plates/boxes)"],
      min: [1, "Quantity must be at least 1"],
    },
    foodType: {
      type: String,
      enum: ["veg", "non-veg"],
      required: [true, "Please specify food type (veg/non-veg)"],
    },
    pickupLocation: {
      type: String,
      required: [true, "Please specify pickup location"],
      trim: true,
    },
    expiryTime: {
      type: Date,
      required: [true, "Please specify expiry time"],
    },
    imageUrl: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["pending", "requested", "assigned", "completed"],
      default: "pending",
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    volunteer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Donation || mongoose.model("Donation", DonationSchema);
