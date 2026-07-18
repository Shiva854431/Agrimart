import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: false,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: false,
    },
    phone: {
      type: String,
      required: false,
    },
    address: {
      type: {},
      required: false,
    },
    answer: {
      type: String,
      required: false,
    },
    role: {
      type: Number,
      default: 0,
    },
    otp: {
      type: Number,
      required: false,
    },
    otpExpiry: {
      type: Number,
      required: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model("users", userSchema);
