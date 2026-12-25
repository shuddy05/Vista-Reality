import React, { useState, useEffect } from "react";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { Link } from "react-router-dom";
import api from "../api/axiosConfig";
import PropertyCard from "../Components/PropertyCard";
import { PropertyGridSkeleton } from "../utils/Loading";

const EmptyState = () => (
  <div className="flex flex-col items-center justify-center py-20 gap-4">
    <div className="w-20 h-20 rounded-full bg-brand-soft flex items-center justify-center">
      <FaRegHeart className="w-8 h-8 text-brand" />
    </div>
    <h2 className="text-lg sm:text-xl font-bold text-gray-800 text-center">
      You haven&apos;t saved any properties yet.
    </h2>
    <p className="text-gray-500 text-sm sm:text-base text-center">
      Find properties you love and tap the{" "}
      <FaHeart className="inline text-red-500 mx-1" /> to save them here.
    </p>
    <Link
      to="/properties"
      className="bg-brand text-white px-7 py-3 rounded-xl hover:bg-brand-hover shadow-md shadow-brand/20 transition-colors font-medium text-sm sm:text-base"
    >
      Start Exploring
    </Link>
  </div>
);

const SavedProperties = () => {
  const [savedProperties, setSavedProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let ignore = false;
    api
      .get("/api/saved-properties")
      .then((res) => {
        if (!ignore) {
          setSavedProperties(res.data.data || []);
          setError(null);
        }
      })
      .catch(() => {
        if (!ignore) {
          setError("Failed to load saved properties. Please try again.");
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [reloadTick]);

  const handleRetry = () => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  };

  const handleBookmarkToggle = (propertyId, isNowSaved) => {
    if (!isNowSaved) {
      setSavedProperties((prev) => prev.filter((p) => p._id !== propertyId));
    }
  };

  return (
    <main className="pb-16">
      <div className="bg-surface-dark h-[230px] sm:h-[280px] text-white text-center flex flex-col items-center justify-center gap-3 px-4 shadow-inner">
        <h1 className="text-2xl sm:text-[44px] font-bold">
          Your Saved Properties
        </h1>
        <p className="text-sm sm:text-base text-white/80 max-w-md">
          Quickly access properties you&apos;ve shown interest in and view
          details at any time.
        </p>
      </div>

      <div className="layout py-10">
        {loading ? (
          <PropertyGridSkeleton count={3} />
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <p className="text-red-500 text-lg mb-4">{error}</p>
            <button
              type="button"
              onClick={handleRetry}
              className="px-6 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-white font-medium cursor-pointer transition-colors shadow-sm"
            >
              Retry
            </button>
          </div>
        ) : savedProperties.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl sm:text-[28px] font-bold text-gray-900">
                Saved Properties ({savedProperties.length})
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 items-stretch">
              {savedProperties.map((property) => (
                <PropertyCard
                  key={property._id}
                  property={{ ...property, isSaved: true }}
                  onBookmarkToggle={handleBookmarkToggle}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
};

export default SavedProperties;
