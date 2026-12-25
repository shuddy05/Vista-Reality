import mongoose from "mongoose";

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["For Sale", "For Rent"],
      required: true,
    },
    type: {
      type: String,
      enum: ["Apartment", "House", "Villa", "Office Space"],
      required: true,
    },
    rooms: {
      type: Number,
      required: true,
    },
    bath: {
      type: Number,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    features: {
      type: [String],
      required: true,
    },
    squareArea: {
      type: Number,
      required: true,
    },
    parking: {
      type: Number,
      required: true,
    },
    images: {
      type: [String],
      required: true,
    },
    savedProperties: {
      type: [{ type: mongoose.Types.ObjectId, ref: "User" }],
      default: [],
    },

    availability: {
      type: String,
      enum: ["Available", "Unavailable", "Draft"],
      default: "Available",
    },

    owner: {
      type: mongoose.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

propertySchema.index({ availability: 1, createdAt: -1 });
propertySchema.index({ availability: 1, status: 1, type: 1, price: 1 });
propertySchema.index({ savedProperties: 1 });
propertySchema.index({ owner: 1 });

export default mongoose.model("Property", propertySchema);
