import mongoose from "mongoose";
import User from "../models/user.js";
import Property from "../models/properties.js";

const ALLOWED_PROPERTY_FIELDS = [
  "title",
  "location",
  "price",
  "status",
  "type",
  "rooms",
  "bath",
  "description",
  "features",
  "squareArea",
  "parking",
  "images",
  "availability",
];

const pickPropertyFields = (body) => {
  const result = {};
  for (const field of ALLOWED_PROPERTY_FIELDS) {
    if (body[field] !== undefined) {
      result[field] = body[field];
    }
  }
  return result;
};

export const getDashboardStats = async (_req, res) => {
  try {
    const [
      totalProperties,
      activeProperties,
      totalUsers,
      forSaleProperties,
      forRentProperties,
      recentProperties,
    ] = await Promise.all([
      Property.countDocuments(),
      Property.countDocuments({ availability: "Available" }),
      User.countDocuments({ role: "user" }),
      Property.countDocuments({ status: "For Sale" }),
      Property.countDocuments({ status: "For Rent" }),
      Property.find()
        .select("title status availability createdAt owner")
        .populate("owner", "email")
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
    ]);

    res.status(200).json({
      totalProperties,
      activeProperties,
      totalUsers,
      forSaleProperties,
      forRentProperties,
      recentProperties,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch dashboard stats",
      error: error.message,
    });
  }
};

export const getAllUsers = async (_req, res) => {
  try {
    const users = await User.find({ role: "user" })
      .select("-password -resetOTP -resetOTPExpire")
      .sort({ createdAt: -1 })
      .lean();
    res.status(200).json({ users });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to fetch users", error: error.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }
    const user = await User.findByIdAndDelete(req.params.id).lean();
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ message: "User deleted successfully", user });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to delete user", error: error.message });
  }
};

export const getAllProperties = async (_req, res) => {
  try {
    const properties = await Property.find()
      .select("-savedProperties")
      .populate("owner", "email")
      .sort({ createdAt: -1 })
      .lean();
    res.status(200).json({ properties });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to get all properties", error: error.message });
  }
};

export const getPropertyById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid property ID" });
    }
    const property = await Property.findById(req.params.id)
      .select("-savedProperties")
      .lean();
    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }
    res.status(200).json({ property });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to get property", error: error.message });
  }
};

export const addProperty = async (req, res) => {
  try {
    const safeData = pickPropertyFields(req.body);
    const property = await Property.create({
      ...safeData,
      owner: req.user.userId,
    });
    res.status(201).json({ message: "Property added successfully", property });
  } catch (error) {
    res
      .status(400)
      .json({ message: "Failed to add property", error: error.message });
  }
};

export const updateProperty = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid property ID" });
    }
    const safeData = pickPropertyFields(req.body);
    const property = await Property.findByIdAndUpdate(req.params.id, safeData, {
      new: true,
      runValidators: true,
    });

    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }
    res
      .status(200)
      .json({ message: "Property updated successfully", property });
  } catch (error) {
    res
      .status(400)
      .json({ message: "Failed to update property", error: error.message });
  }
};

export const deleteProperty = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid property ID" });
    }
    const property = await Property.findByIdAndDelete(req.params.id).lean();
    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }
    res
      .status(200)
      .json({ message: "Property deleted successfully", property });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
