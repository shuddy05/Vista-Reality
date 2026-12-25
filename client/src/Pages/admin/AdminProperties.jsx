import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FiSearch } from "react-icons/fi";
import api from "../../api/axiosConfig";
import { invalidatePropertyCache } from "../../api/propertyCache";
import addProp from "../../assets/images/addprop.png";
import EmptyState from "../../Components/admin/EmptyState";
import ViewPropertyModal from "../../Components/admin/ViewPropertyModal";
import {
  getPaginationRange,
  FALLBACK_PROPERTY_IMAGE,
} from "../../utils/formatters";

const ITEMS_PER_PAGE = 8;

const StatusBadge = ({ status }) => {
  const styles = {
    Available: "bg-green-100 text-green-700",
    Unavailable: "bg-red-100 text-red-700",
    Draft: "bg-gray-100 text-gray-600",
  };
  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-medium ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {status}
    </span>
  );
};

const AdminProperties = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [viewProperty, setViewProperty] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    let ignore = false;
    api
      .get("/api/admin/properties")
      .then((res) => {
        if (!ignore) {
          setProperties(res.data.properties || []);
          setError(null);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err.response?.data?.message || "Failed to fetch properties");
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

  const handleToggleAvailability = async (id, currentAvailability) => {
    const newAvailability =
      currentAvailability === "Available" ? "Unavailable" : "Available";
    try {
      await api.patch(`/api/admin/properties/${id}`, {
        availability: newAvailability,
      });
      setProperties((prev) =>
        prev.map((p) =>
          p._id === id ? { ...p, availability: newAvailability } : p,
        ),
      );
      invalidatePropertyCache();
    } catch (err) {
      console.error("Failed to update availability:", err.response?.data);
    }
  };

  const filtered = properties.filter((p) => {
    const q = search.toLowerCase();
    const matchSearch =
      p.title?.toLowerCase().includes(q) ||
      p.location?.toLowerCase().includes(q);
    const matchType = filterType ? p.type === filterType : true;
    const matchStatus = filterStatus ? p.availability === filterStatus : true;
    return matchSearch && matchType && matchStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const validCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = (validCurrentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, filtered.length);
  const paginated = filtered.slice(startIndex, endIndex);
  const pageNumbers = getPaginationRange(validCurrentPage, totalPages);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <div className="w-8 h-8 border-3 border-brand border-t-transparent rounded-full animate-spin" />
        <p className="text-brand text-sm font-medium">Loading properties...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-red-500 font-medium mb-4">{error}</p>
        <button
          type="button"
          onClick={handleRetry}
          className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-white text-sm font-medium cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  if (properties.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white rounded-xl border border-gray-200 shadow-xs px-4 sm:px-6 py-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 sm:flex-none">
            <input
              type="text"
              placeholder="Search properties..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-brand w-full sm:w-[220px] transition-all focus:ring-2 focus:ring-brand/20"
            />
            <FiSearch className="absolute left-3 top-3 text-gray-400 text-sm" />
          </div>

          <select
            aria-label="Filter by property type"
            value={filterType}
            onChange={(e) => {
              setFilterType(e.target.value);
              setCurrentPage(1);
            }}
            className="px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-brand transition-all cursor-pointer"
          >
            <option value="">All Types</option>
            <option value="Apartment">Apartment</option>
            <option value="House">House</option>
            <option value="Villa">Villa</option>
            <option value="Office Space">Office Space</option>
          </select>

          <select
            aria-label="Filter by availability status"
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-brand transition-all cursor-pointer"
          >
            <option value="">All Status</option>
            <option value="Available">Available</option>
            <option value="Unavailable">Unavailable</option>
            <option value="Draft">Draft</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => navigate("/admin/properties/add")}
          className="bg-brand text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-brand-hover transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs shrink-0"
        >
          <img src={addProp} alt="" className="w-4 h-4" />
          Add New Property
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-[#FEFAFA]">
                <th className="text-left py-3 px-4 text-gray-500 font-medium">
                  Property
                </th>
                <th className="text-left py-3 px-4 text-gray-500 font-medium">
                  Type
                </th>
                <th className="text-left py-3 px-4 text-gray-500 font-medium">
                  Location
                </th>
                <th className="text-left py-3 px-4 text-gray-500 font-medium">
                  Price
                </th>
                <th className="text-left py-3 px-4 text-gray-500 font-medium">
                  Status
                </th>
                <th className="text-left py-3 px-4 text-gray-500 font-medium">
                  Date Added
                </th>
                <th className="text-left py-3 px-4 text-gray-500 font-medium">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-12 text-center text-gray-500 text-sm"
                  >
                    No properties match your current filters.
                  </td>
                </tr>
              ) : (
                paginated.map((property) => (
                  <tr
                    key={property._id}
                    className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3 min-w-[200px]">
                        <img
                          src={property.images?.[0] || FALLBACK_PROPERTY_IMAGE}
                          alt={property.title}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_PROPERTY_IMAGE;
                          }}
                          className="w-12 h-12 rounded-lg object-cover shrink-0 bg-gray-100"
                        />
                        <span className="font-medium text-gray-800">
                          {property.title}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`text-xs font-semibold ${
                          property.status === "For Rent"
                            ? "text-orange-500"
                            : "text-green-600"
                        }`}
                      >
                        {property.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-gray-600">
                      {property.location}
                    </td>
                    <td className="py-3 px-4 text-gray-800 font-medium whitespace-nowrap">
                      ₦{Number(property.price || 0).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusBadge status={property.availability} />
                    </td>
                    <td className="py-3 px-4 text-gray-500 whitespace-nowrap">
                      {new Date(property.createdAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setViewProperty(property)}
                          className="text-brand cursor-pointer font-medium hover:underline"
                        >
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/admin/properties/edit/${property._id}`)
                          }
                          className="text-gray-600 font-medium cursor-pointer hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleToggleAvailability(
                              property._id,
                              property.availability,
                            )
                          }
                          className={`font-medium hover:underline cursor-pointer ${
                            property.availability === "Available"
                              ? "text-red-500"
                              : "text-green-600"
                          }`}
                        >
                          {property.availability === "Available"
                            ? "Unlist"
                            : "Activate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-3 border-t border-gray-100 gap-3">
          <p className="text-sm text-gray-500">
            Showing{" "}
            <span className="font-semibold text-gray-700">
              {filtered.length === 0 ? 0 : `${startIndex + 1} - ${endIndex}`}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-gray-700">
              {filtered.length}
            </span>{" "}
            properties
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setCurrentPage(1)}
              disabled={validCurrentPage <= 1}
              aria-label="First page"
              className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm transition-colors ${
                validCurrentPage <= 1
                  ? "text-gray-300 cursor-not-allowed"
                  : "text-gray-600 hover:bg-gray-100 cursor-pointer"
              }`}
            >
              «
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={validCurrentPage <= 1}
              aria-label="Previous page"
              className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm transition-colors ${
                validCurrentPage <= 1
                  ? "text-gray-300 cursor-not-allowed"
                  : "text-gray-600 hover:bg-gray-100 cursor-pointer"
              }`}
            >
              ‹
            </button>

            {pageNumbers.map((pageNum, idx) =>
              pageNum === "..." ? (
                <span
                  key={`ellipsis-${idx}`}
                  className="w-7 text-center text-gray-400 text-sm"
                >
                  …
                </span>
              ) : (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setCurrentPage(pageNum)}
                  className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    validCurrentPage === pageNum
                      ? "bg-brand text-white shadow-xs"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  {pageNum}
                </button>
              ),
            )}

            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={validCurrentPage >= totalPages}
              aria-label="Next page"
              className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm transition-colors ${
                validCurrentPage >= totalPages
                  ? "text-gray-300 cursor-not-allowed"
                  : "text-gray-600 hover:bg-gray-100 cursor-pointer"
              }`}
            >
              ›
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage(totalPages)}
              disabled={validCurrentPage >= totalPages}
              aria-label="Last page"
              className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm transition-colors ${
                validCurrentPage >= totalPages
                  ? "text-gray-300 cursor-not-allowed"
                  : "text-gray-600 hover:bg-gray-100 cursor-pointer"
              }`}
            >
              »
            </button>
          </div>
        </div>
      </div>

      {viewProperty && (
        <ViewPropertyModal
          property={viewProperty}
          onClose={() => setViewProperty(null)}
          onEdit={() => {
            navigate(`/admin/properties/edit/${viewProperty._id}`);
            setViewProperty(null);
          }}
          onToggleAvailability={handleToggleAvailability}
        />
      )}
    </div>
  );
};

export default AdminProperties;
