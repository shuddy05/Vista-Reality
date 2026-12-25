import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import Property from "../models/properties.js";

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getOptionalUserId = (req) => {
  const authHeader = req.headers?.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  try {
    const token = authHeader.split(" ")[1];
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    return payload.userId?.toString() || null;
  } catch {
    return null;
  }
};

// Avoid exposing other users' IDs in savedProperties while preserving bookmark state
const sanitizeProperty = (property, currentUserId) => {
  const saved = Array.isArray(property.savedProperties)
    ? property.savedProperties
    : [];
  const isSaved = currentUserId
    ? saved.some((id) => id?.toString() === currentUserId)
    : false;
  return {
    ...property,
    isSaved,
    savedProperties: isSaved ? [currentUserId] : [],
  };
};

const PUBLIC_AVAILABILITY_FILTER = {
  $or: [{ availability: "Available" }, { availability: { $exists: false } }],
};

export const getProperties = async (req, res) => {
  try {
    const currentUserId = getOptionalUserId(req);
    const {
      status,
      type,
      location,
      search,
      minPrice,
      maxPrice,
      sort = "newest",
      page,
      limit,
    } = req.query;

    const filter = { ...PUBLIC_AVAILABILITY_FILTER };

    if (status && status !== "All") {
      filter.status = status;
    }

    if (type) {
      filter.type = new RegExp(`^${escapeRegex(type.trim())}$`, "i");
    }

    if (location) {
      filter.location = new RegExp(escapeRegex(location.trim()), "i");
    }

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      filter.$and = [
        ...(filter.$and || []),
        { $or: [{ title: regex }, { location: regex }, { type: regex }] },
      ];
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice && !Number.isNaN(Number(minPrice))) {
        filter.price.$gte = Number(minPrice);
      }
      if (maxPrice && !Number.isNaN(Number(maxPrice))) {
        filter.price.$lte = Number(maxPrice);
      }
    }

    const sortMap = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
    };
    const sortQuery = sortMap[sort] || sortMap.newest;

    res.setHeader(
      "Cache-Control",
      currentUserId ? "private, max-age=15" : "public, max-age=30",
    );

    const cardProjection =
      "title location price status type rooms bath squareArea parking images availability savedProperties createdAt";

    if (page || limit) {
      const parsedPage = Math.max(1, parseInt(page, 10) || 1);
      const parsedLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 6));
      const skip = (parsedPage - 1) * parsedLimit;

      const [properties, total] = await Promise.all([
        Property.find(filter)
          .select(cardProjection)
          .sort(sortQuery)
          .skip(skip)
          .limit(parsedLimit)
          .lean(),
        Property.countDocuments(filter),
      ]);

      return res.status(200).json({
        properties: properties.map((p) => sanitizeProperty(p, currentUserId)),
        pagination: {
          total,
          page: parsedPage,
          limit: parsedLimit,
          totalPages: Math.max(1, Math.ceil(total / parsedLimit)),
        },
      });
    }

    const properties = await Property.find(filter)
      .select(cardProjection)
      .sort(sortQuery)
      .lean();

    res
      .status(200)
      .json(properties.map((p) => sanitizeProperty(p, currentUserId)));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getPropertyById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid property ID" });
    }

    const currentUserId = getOptionalUserId(req);
    const property = await Property.findById(id).lean();

    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }

    res.setHeader(
      "Cache-Control",
      currentUserId ? "private, max-age=15" : "public, max-age=30",
    );
    res.status(200).json(sanitizeProperty(property, currentUserId));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getSimilarProperties = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid property ID" });
    }

    const currentUserId = getOptionalUserId(req);
    const current = await Property.findById(id).select("type status").lean();
    if (!current) {
      return res.status(404).json({ message: "Property not found" });
    }

    const cardProjection =
      "title location price status type rooms bath images availability savedProperties createdAt";

    let similar = await Property.find({
      _id: { $ne: id },
      ...PUBLIC_AVAILABILITY_FILTER,
      $or: [{ type: current.type }, { status: current.status }],
    })
      .select(cardProjection)
      .sort({ createdAt: -1 })
      .limit(3)
      .lean();

    if (similar.length < 3) {
      const existingIds = [id, ...similar.map((p) => p._id)];
      const fallback = await Property.find({
        _id: { $nin: existingIds },
        ...PUBLIC_AVAILABILITY_FILTER,
      })
        .select(cardProjection)
        .sort({ createdAt: -1 })
        .limit(3 - similar.length)
        .lean();
      similar = [...similar, ...fallback];
    }

    res
      .status(200)
      .json(similar.map((p) => sanitizeProperty(p, currentUserId)));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
