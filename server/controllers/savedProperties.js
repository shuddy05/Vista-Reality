import mongoose from "mongoose";
import Property from "../models/properties.js";

export const getSavedProperties = async (req, res) => {
  try {
    const { userId } = req.user;
    const properties = await Property.find({ savedProperties: userId })
      .select(
        "title location price status type rooms bath squareArea parking images availability createdAt",
      )
      .sort({ createdAt: -1 })
      .lean();

    const sanitized = properties.map((p) => ({
      ...p,
      isSaved: true,
      savedProperties: [userId],
    }));

    res.status(200).json({ data: sanitized });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const saveProperty = async (req, res) => {
  const { id } = req.params;
  const { userId } = req.user;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid property ID" });
  }

  try {
    const property = await Property.findByIdAndUpdate(
      id,
      { $addToSet: { savedProperties: userId } },
      { new: true },
    ).lean();

    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }
    res.status(200).json({ message: "Property Saved" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const unsaveProperty = async (req, res) => {
  const { id } = req.params;
  const { userId } = req.user;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid property ID" });
  }

  try {
    const property = await Property.findByIdAndUpdate(
      id,
      { $pull: { savedProperties: userId } },
      { new: true },
    ).lean();

    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }
    res.status(200).json({ message: "Property Unsaved" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
