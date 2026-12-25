import React, { useState } from "react";
import {
  FaHeart as HeartSolid,
  FaRegHeart as HeartRegular,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axiosConfig";
import { invalidatePropertyCache } from "../api/propertyCache";

const BookmarkButton = ({
  propertyId,
  savedProperties = [],
  isSaved,
  onToggle,
}) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const derivedSaved = (() => {
    if (typeof isSaved === "boolean") return isSaved;
    if (!user) return false;
    const uid = (user._id || user.id)?.toString();
    return savedProperties.some((id) => id?.toString() === uid);
  })();

  const [override, setOverride] = useState(null);
  const [loading, setLoading] = useState(false);

  const saved = override !== null && override.id === propertyId ? override.value : derivedSaved;

  const handleBookmark = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      navigate("/login");
      return;
    }

    const nextSaved = !saved;
    setOverride({ id: propertyId, value: nextSaved });
    setLoading(true);

    try {
      if (!nextSaved) {
        await api.delete(`/api/saved-properties/${propertyId}`);
      } else {
        await api.post(`/api/saved-properties/${propertyId}`);
      }
      invalidatePropertyCache();
      onToggle?.(propertyId, nextSaved);
    } catch (error) {
      console.error("Bookmark error:", error);
      setOverride({ id: propertyId, value: !nextSaved });
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleBookmark}
      disabled={loading}
      aria-label={saved ? "Remove from saved properties" : "Save property"}
      aria-pressed={saved}
      className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-gray-300 bg-white/95 backdrop-blur-xs disabled:opacity-50 cursor-pointer shadow-sm transition-all hover:scale-105 active:scale-95 hover:border-red-300"
    >
      {saved ? (
        <HeartSolid className="h-5 w-5 text-red-500 transition-transform" />
      ) : (
        <HeartRegular className="h-5 w-5 text-gray-500 hover:text-red-400 transition-colors" />
      )}
    </button>
  );
};

export default BookmarkButton;
