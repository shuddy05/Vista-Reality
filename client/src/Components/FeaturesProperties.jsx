import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { fetchPropertiesList } from "../api/propertyCache";
import PropertyCard from "./PropertyCard";
import { PropertyGridSkeleton } from "../utils/Loading";

const FeaturesProperties = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let ignore = false;
    fetchPropertiesList({}, { force: reloadTick > 0 })
      .then((data) => {
        if (!ignore) {
          setProperties(Array.isArray(data) ? data : data.properties || []);
          setError(null);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch featured properties:", err);
        if (!ignore) {
          setError("Failed to fetch properties. Please try again later.");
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

  const displayed = showAll ? properties : properties.slice(0, 6);

  return (
    <section className="bg-brand-soft">
      <div className="layout flex flex-col gap-8 md:gap-11 py-14">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl md:text-[32px] font-bold text-gray-900">
              Featured Properties
            </h2>
            <p className="text-gray-500 text-sm md:text-base mt-1">
              Explore our hand-picked selection of top-rated listings
            </p>
          </div>

          <div className="flex items-center gap-3">
            {properties.length > 6 && (
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="text-sm md:text-base font-medium cursor-pointer text-brand border border-brand bg-white hover:bg-brand-soft px-5 py-2.5 rounded-xl transition-colors"
              >
                {showAll ? "Show Less" : "Show All"}
              </button>
            )}
            <Link
              to="/properties"
              className="text-sm md:text-base font-medium text-white bg-brand hover:bg-brand-hover px-5 py-2.5 rounded-xl shadow-sm transition-colors"
            >
              Browse All
            </Link>
          </div>
        </div>

        {loading ? (
          <PropertyGridSkeleton count={6} />
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-12 text-center px-4">
            <p className="text-red-500 text-base md:text-lg mb-4">{error}</p>
            <button
              type="button"
              onClick={handleRetry}
              className="px-6 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-white text-sm font-medium cursor-pointer transition-colors shadow-sm"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 items-stretch">
            {displayed.map((property) => (
              <PropertyCard key={property._id} property={property} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturesProperties;
