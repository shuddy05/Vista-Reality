import React, { useState, useEffect } from "react";
import circle from "../assets/images/WarningCircle.png";
import ErrorImg from "../assets/images/Frame.png";
import BgImage from "../assets/images/bgImage.jpg";
import { fetchPropertiesList } from "../api/propertyCache";
import PropertyCard from "../Components/PropertyCard";
import { PropertyGridSkeleton } from "../utils/Loading";
import { getPaginationRange } from "../utils/formatters";
import { useAuth } from "../context/AuthContext";

const ITEMS_PER_PAGE = 6;

const NoMatchFound = ({ onClear, hasFilters }) => (
  <div className="flex flex-col items-center justify-center py-16 px-6">
    <img src={ErrorImg} alt="No properties found" className="w-40 sm:w-auto" />
    <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mt-4 mb-3 text-center">
      {hasFilters ? "No match found" : "No properties available yet"}
    </h3>
    <p className="text-gray-500 text-sm sm:text-base mb-8 text-center max-w-sm flex items-start gap-2">
      <span className="shrink-0 mt-0.5">
        <img src={circle} alt="" />
      </span>
      {hasFilters
        ? "We couldn't find any property that matches your filter criteria."
        : "Check back soon for new verified property listings."}
    </p>
    {hasFilters && (
      <button
        type="button"
        onClick={onClear}
        className="px-8 py-3 rounded-xl bg-brand hover:bg-brand-hover text-white font-semibold text-base cursor-pointer shadow-md transition-colors"
      >
        Clear Filters
      </button>
    )}
  </div>
);

const Properties = () => {
  const { user } = useAuth();
  const [activeFilter, setActiveFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [properties, setProperties] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: ITEMS_PER_PAGE,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form inputs (applied on Search click or Enter)
  const [searchKeyword, setSearchKeyword] = useState("");
  const [searchType, setSearchType] = useState("");
  const [searchBudget, setSearchBudget] = useState("");
  const [searchLocation, setSearchLocation] = useState("");

  // Applied server query filters
  const [appliedFilters, setAppliedFilters] = useState({
    search: "",
    type: "",
    maxPrice: "",
    location: "",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let ignore = false;
    fetchPropertiesList(
      {
        status: activeFilter !== "All" ? activeFilter : undefined,
        type: appliedFilters.type || undefined,
        location: appliedFilters.location || undefined,
        maxPrice: appliedFilters.maxPrice || undefined,
        search: appliedFilters.search || undefined,
        sort: sortBy,
        page: currentPage,
        limit: ITEMS_PER_PAGE,
      },
      { force: reloadTick > 0 },
    )
      .then((res) => {
        if (ignore) return;
        setError(null);
        if (Array.isArray(res)) {
          setProperties(res);
          setPagination({
            total: res.length,
            page: 1,
            limit: ITEMS_PER_PAGE,
            totalPages: Math.max(1, Math.ceil(res.length / ITEMS_PER_PAGE)),
          });
        } else {
          setProperties(res.properties || []);
          setPagination(
            res.pagination || {
              total: 0,
              page: currentPage,
              limit: ITEMS_PER_PAGE,
              totalPages: 1,
            },
          );
        }
      })
      .catch((err) => {
        if (ignore) return;
        console.error("Failed to load properties:", err);
        const isNetworkOrTimeout =
          !err.response ||
          err.code === "ECONNABORTED" ||
          err.message === "Network Error";
        setError(
          isNetworkOrTimeout
            ? "The server is waking up or taking longer than usual. Please try again."
            : err.response?.data?.message || "Failed to load properties",
        );
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [activeFilter, appliedFilters, sortBy, currentPage, reloadTick]);

  const handleRetry = () => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  };

  const handleSearch = (e) => {
    e?.preventDefault();
    setLoading(true);
    setAppliedFilters({
      search: searchKeyword.trim(),
      type: searchType,
      maxPrice: searchBudget,
      location: searchLocation,
    });
    setCurrentPage(1);
  };

  const handleClear = () => {
    setLoading(true);
    setSearchKeyword("");
    setSearchType("");
    setSearchBudget("");
    setSearchLocation("");
    setAppliedFilters({ search: "", type: "", maxPrice: "", location: "" });
    setActiveFilter("All");
    setSortBy("newest");
    setCurrentPage(1);
  };

  const hasActiveFilters = Boolean(
    activeFilter !== "All" ||
      appliedFilters.search ||
      appliedFilters.type ||
      appliedFilters.maxPrice ||
      appliedFilters.location,
  );

  const handlePageChange = (newPage) => {
    const target = Math.min(Math.max(1, newPage), pagination.totalPages);
    setCurrentPage(target);
    window.scrollTo({ top: 380, behavior: "smooth" });
  };

  const startIndex =
    pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const endIndex = Math.min(
    pagination.page * pagination.limit,
    pagination.total,
  );
  const pageNumbers = getPaginationRange(
    pagination.page,
    pagination.totalPages,
  );

  return (
    <main className="pb-16">
      <div className="relative min-h-[420px] md:min-h-[470px] text-center flex flex-col justify-center items-center px-4 py-12 bg-surface-dark overflow-hidden">
        <div
          className="absolute inset-0 z-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${BgImage})` }}
        />
        <div className="absolute inset-0 z-0 bg-surface-dark/70" />

        <div className="relative z-10 max-w-3xl">
          <h1 className="text-white text-2xl sm:text-4xl md:text-[46px] font-bold mb-4">
            {user ? "Find the Right Property for You" : "Browse Properties"}
          </h1>
          <p className="text-sm md:text-[18px] text-[#E0DDDD] mb-8 md:mb-12 font-normal px-2">
            Explore verified homes, apartments, villas, and commercial spaces
            available for rent and sale.
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="relative z-10 w-full max-w-5xl bg-white rounded-2xl md:rounded-3xl shadow-2xl p-4 sm:p-6 md:p-7"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
            <div>
              <label
                htmlFor="filter-keyword"
                className="block text-gray-800 font-semibold text-sm mb-1.5 text-left"
              >
                Keyword
              </label>
              <input
                id="filter-keyword"
                type="text"
                placeholder="e.g. Duplex, Lekki..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                className="w-full h-11 sm:h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="filter-type"
                className="block text-gray-800 font-semibold text-sm mb-1.5 text-left"
              >
                Property Type
              </label>
              <select
                id="filter-type"
                value={searchType}
                onChange={(e) => setSearchType(e.target.value)}
                className="w-full h-11 sm:h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand text-sm cursor-pointer"
              >
                <option value="">All Types</option>
                <option value="Apartment">Apartment</option>
                <option value="House">House</option>
                <option value="Villa">Villa</option>
                <option value="Office Space">Office Space</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-budget"
                className="block text-gray-800 font-semibold text-sm mb-1.5 text-left"
              >
                Max Budget (₦)
              </label>
              <input
                id="filter-budget"
                type="number"
                min="0"
                placeholder="Enter max price"
                value={searchBudget}
                onChange={(e) => setSearchBudget(e.target.value)}
                className="w-full h-11 sm:h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="filter-location"
                className="block text-gray-800 font-semibold text-sm mb-1.5 text-left"
              >
                Location
              </label>
              <select
                id="filter-location"
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
                className="w-full h-11 sm:h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand text-sm cursor-pointer"
              >
                <option value="">All Locations</option>
                <option value="Lagos">Lagos</option>
                <option value="Abuja">Abuja</option>
                <option value="Port Harcourt">Port Harcourt</option>
                <option value="Ibadan">Ibadan</option>
              </select>
            </div>

            <button
              type="submit"
              className="h-11 sm:h-12 w-full sm:col-span-2 lg:col-span-1 cursor-pointer rounded-xl bg-brand hover:bg-brand-hover text-white font-semibold text-sm shadow-md shadow-brand/20 transition-colors"
            >
              Search Properties
            </button>
          </div>
        </form>
      </div>

      <div className="layout flex flex-col gap-8 md:gap-10 py-10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-2xl sm:text-[32px] font-bold text-gray-900">
              Available Properties
            </h2>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClear}
                className="text-xs font-medium text-brand hover:underline mt-1 cursor-pointer"
              >
                Reset all filters
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex gap-2 flex-wrap">
              {["All", "For Rent", "For Sale"].map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => {
                    setActiveFilter(filter);
                    setCurrentPage(1);
                  }}
                  className={`text-sm font-medium px-4 py-2 cursor-pointer rounded-xl transition-all shadow-xs ${
                    activeFilter === filter
                      ? "text-white bg-brand shadow-brand/20"
                      : "text-brand border border-brand hover:bg-brand-soft bg-white"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>

            <select
              aria-label="Sort properties"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setCurrentPage(1);
              }}
              className="h-10 px-3.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-700 focus:outline-none focus:border-brand cursor-pointer"
            >
              <option value="newest">Sort: Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {loading ? (
          <PropertyGridSkeleton count={ITEMS_PER_PAGE} />
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
            <p className="text-red-500 text-lg mb-4 max-w-md">{error}</p>
            <button
              type="button"
              onClick={handleRetry}
              className="px-6 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-white font-medium cursor-pointer transition-colors shadow-sm"
            >
              Retry
            </button>
          </div>
        ) : properties.length === 0 ? (
          <NoMatchFound onClear={handleClear} hasFilters={hasActiveFilters} />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {properties.map((property) => (
                <PropertyCard key={property._id} property={property} />
              ))}
            </div>

            <div className="w-full bg-white rounded-2xl border border-gray-200 px-4 sm:px-6 py-4 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <p className="text-gray-500 text-sm text-center sm:text-left">
                  Showing{" "}
                  <span className="font-semibold text-gray-800">
                    {startIndex} - {endIndex}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-gray-800">
                    {pagination.total}
                  </span>{" "}
                  properties
                </p>

                <div className="flex items-center justify-center sm:justify-end gap-2 sm:gap-3 flex-wrap">
                  <span className="text-gray-700 font-medium text-sm whitespace-nowrap">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handlePageChange(1)}
                      disabled={pagination.page <= 1}
                      aria-label="First page"
                      className={`w-9 h-9 flex items-center justify-center rounded-xl transition-colors ${
                        pagination.page <= 1
                          ? "text-gray-300 cursor-not-allowed"
                          : "text-gray-700 hover:bg-brand-soft hover:text-brand cursor-pointer"
                      }`}
                    >
                      «
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePageChange(pagination.page - 1)}
                      disabled={pagination.page <= 1}
                      aria-label="Previous page"
                      className={`w-9 h-9 flex items-center justify-center rounded-xl transition-colors ${
                        pagination.page <= 1
                          ? "text-gray-300 cursor-not-allowed"
                          : "text-gray-700 hover:bg-brand-soft hover:text-brand cursor-pointer"
                      }`}
                    >
                      ‹
                    </button>

                    {pageNumbers.map((pageNum, idx) =>
                      pageNum === "..." ? (
                        <span
                          key={`ellipsis-${idx}`}
                          className="w-8 text-center text-gray-400 text-sm"
                        >
                          …
                        </span>
                      ) : (
                        <button
                          key={pageNum}
                          type="button"
                          onClick={() => handlePageChange(pageNum)}
                          className={`w-9 h-9 flex items-center justify-center rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                            pagination.page === pageNum
                              ? "bg-brand text-white shadow-sm"
                              : "text-gray-700 hover:bg-brand-soft hover:text-brand"
                          }`}
                        >
                          {pageNum}
                        </button>
                      ),
                    )}

                    <button
                      type="button"
                      onClick={() => handlePageChange(pagination.page + 1)}
                      disabled={pagination.page >= pagination.totalPages}
                      aria-label="Next page"
                      className={`w-9 h-9 flex items-center justify-center rounded-xl transition-colors ${
                        pagination.page >= pagination.totalPages
                          ? "text-gray-300 cursor-not-allowed"
                          : "text-gray-700 hover:bg-brand-soft hover:text-brand cursor-pointer"
                      }`}
                    >
                      ›
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePageChange(pagination.totalPages)}
                      disabled={pagination.page >= pagination.totalPages}
                      aria-label="Last page"
                      className={`w-9 h-9 flex items-center justify-center rounded-xl transition-colors ${
                        pagination.page >= pagination.totalPages
                          ? "text-gray-300 cursor-not-allowed"
                          : "text-gray-700 hover:bg-brand-soft hover:text-brand cursor-pointer"
                      }`}
                    >
                      »
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
};

export default Properties;
