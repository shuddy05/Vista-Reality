import jwt from "jsonwebtoken";
import User from "../models/user.js";

const extractToken = (authHeader) => {
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  return authHeader.split(" ")[1];
};

export const auth = async (req, res, next) => {
  try {
    const token = extractToken(req.headers.authorization);

    if (!token) {
      return res.status(401).json({
        message: "No token provided",
      });
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.userId)
      .select("role email createdAt")
      .lean();

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    req.user = {
      userId: payload.userId,
      _id: user._id,
      role: user.role,
      email: user.email,
      createdAt: user.createdAt,
    };

    next();
  } catch {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};
