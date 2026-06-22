import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please provide a name"],
      trim: true,
      maxlength: [50, "Name cannot be more than 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Please provide an email"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        "Please provide a valid email address",
      ],
    },
    password: {
      type: String,
      required: [true, "Please provide a password"],
      minlength: [6, "Password must be at least 6 characters long"],
    },
    role: {
      type: String,
      enum: ["donor", "receiver", "volunteer", "admin"],
      default: "donor",
    },
    status: {
      type: String,
      enum: ["approved", "blocked"],
      default: "approved",
    },
  },
  {
    timestamps: true,
  }
);

// Prevent compiled model redefinition in Next.js development
export default mongoose.models.User || mongoose.model("User", UserSchema);
