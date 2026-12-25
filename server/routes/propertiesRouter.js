import express from "express";
import {
  getProperties,
  getPropertyById,
  getSimilarProperties,
} from "../controllers/propertiesController.js";

const router = express.Router();

router.get("/", getProperties);
router.get("/:id/similar", getSimilarProperties);
router.get("/:id", getPropertyById);

export default router;
