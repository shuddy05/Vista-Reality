import React, { useState, useEffect } from "react";
import { IoLocationOutline, IoClose, IoChevronBack, IoChevronForward } from "react-icons/io5";
import { MdOutlineBedroomChild } from "react-icons/md";
import { LuBath, LuSquareArrowOutUpLeft } from "react-icons/lu";
import { RiCarWashingLine } from "react-icons/ri";
import { BsCheckSquareFill } from "react-icons/bs";
import { FiPhone, FiMapPin, FiCheckCircle, FiExternalLink } from "react-icons/fi";
import { Link, useParams } from "react-router-dom";
import agentImg from "../assets/images/newpass.jpg";
import map from "../assets/images/Map.png";
import {
  fetchPropertyDetail,
  fetchSimilarProperties,
} from "../api/propertyCache";
import BookmarkButton from "../Components/BookmarkButton";
import PropertyCard from "../Components/PropertyCard";
import {
  formatRooms,
  formatBath,
  formatArea,
  formatParking,
  formatPriceSuffix,
  FALLBACK_PROPERTY_IMAGE,
} from "../utils/formatters";

const DetailedProperties = () => {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [similarProperties, setSimilarProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Lightbox state
  const [lightboxIndex, setLightboxIndex] = useState(null);

  // Tour booking form state
  const [tourType, setTourType] = useState("In Person");
  const [tourForm, setTourForm] = useState({
    date: "",
    time: "",
    name: "",
    email: "",
    message: "",
  });
  const [tourError, setTourError] = useState("");
  const [tourSubmitted, setTourSubmitted] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let ignore = false;
    Promise.all([
      fetchPropertyDetail(id, { force: reloadTick > 0 }),
      fetchSimilarProperties(id, { force: reloadTick > 0 }).catch(() => []),
    ])
      .then(([propData, similarData]) => {
        if (ignore) return;
        setProperty(propData);
        setSimilarProperties(Array.isArray(similarData) ? similarData : []);
        setError(null);
        setTourSubmitted(false);
        setLightboxIndex(null);
      })
      .catch((err) => {
        if (ignore) return;
        console.error("Failed to load property:", err);
        const isNetworkOrTimeout =
          !err.response ||
          err.code === "ECONNABORTED" ||
          err.message === "Network Error";
        setError(
          isNetworkOrTimeout
            ? "The server is waking up or taking longer than usual. Please try again."
            : err.response?.data?.message || "Failed to load property",
        );
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [id, reloadTick]);

  const handleRetry = () => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  };

  const images =
    property?.images?.length > 0 ? property.images : [FALLBACK_PROPERTY_IMAGE];

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight")
        setLightboxIndex((i) => (i + 1) % images.length);
      if (e.key === "ArrowLeft")
        setLightboxIndex((i) => (i - 1 + images.length) % images.length);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lightboxIndex, images.length]);

  const handleTourSubmit = (e) => {
    e.preventDefault();
    if (!tourForm.date || !tourForm.time || !tourForm.name.trim() || !tourForm.email.trim()) {
      setTourError("Please fill in date, time, your name, and email.");
      return;
    }
    setTourError("");
    setTourSubmitted(true);
    setTourForm({ date: "", time: "", name: "", email: "", message: "" });
  };

  if (loading) {
    return (
      <main className="layout py-8 animate-pulse">
        <div className="h-4 w-40 bg-gray-200 rounded mb-4" />
        <div className="h-9 w-80 bg-gray-200 rounded mb-2" />
        <div className="h-4 w-56 bg-gray-200 rounded mb-6" />
        <div className="grid lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 h-[420px] bg-gray-200 rounded-2xl" />
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
            <div className="h-[200px] bg-gray-200 rounded-2xl" />
            <div className="h-[200px] bg-gray-200 rounded-2xl" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !property) {
    return (
      <main className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
        <p className="text-red-500 text-lg mb-4 max-w-md">
          {error || "Property not found"}
        </p>
        <button
          type="button"
          onClick={handleRetry}
          className="px-6 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-white font-medium cursor-pointer transition-colors shadow-sm"
        >
          Retry
        </button>
      </main>
    );
  }

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    property.location || property.title,
  )}`;

  return (
    <main className="pb-16">
      <div className="layout py-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-sm text-gray-500 mb-4"
        >
          <Link to="/properties" className="hover:text-brand transition-colors">
            Properties
          </Link>
          <span aria-hidden="true">›</span>
          <span className="text-gray-800 font-medium truncate">
            {property.title}
          </span>
        </nav>

        {/* Title & Location Header */}
        <div className="flex flex-col gap-2 mb-6">
          <h1 className="text-2xl sm:text-[34px] font-bold text-gray-900">
            {property.title}
          </h1>
          <p className="text-sm sm:text-base font-normal flex gap-2 items-center text-[#403F3F]">
            <IoLocationOutline className="h-5 w-4 shrink-0 text-brand" />
            {property.location}
          </p>
        </div>

        {/* Dynamic Images Gallery */}
        <div className="flex flex-col lg:flex-row gap-4">
          <div
            className={`relative w-full ${
              images.length > 1 ? "lg:w-[65%]" : ""
            } h-[280px] sm:h-[400px] lg:h-[462px] rounded-2xl overflow-hidden shadow-md group bg-gray-100`}
          >
            <span
              className={`absolute top-4 left-4 rounded-full px-4 py-1.5 text-white z-10 text-xs sm:text-sm font-medium shadow-sm ${
                property.status === "For Sale" ? "bg-[#097521]" : "bg-[#FF7A37]"
              }`}
            >
              {property.status}
            </span>
            <div className="absolute top-4 right-4 z-10">
              <BookmarkButton
                propertyId={property._id}
                savedProperties={property.savedProperties}
                isSaved={property.isSaved}
              />
            </div>
            <button
              type="button"
              onClick={() => setLightboxIndex(0)}
              className="block w-full h-full cursor-zoom-in text-left"
              aria-label="View main property photo fullscreen"
            >
              <img
                src={images[0]}
                alt={property.title}
                fetchPriority="high"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_PROPERTY_IMAGE;
                }}
                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              />
            </button>
          </div>

          {images.length > 1 && (
            <div className="flex flex-row lg:flex-col gap-4 w-full lg:w-[35%]">
              {images.slice(1, 3).map((imgUrl, i) => {
                const realIdx = i + 1;
                const remainingCount = i === 1 ? images.length - 3 : 0;
                return (
                  <button
                    key={realIdx}
                    type="button"
                    onClick={() => setLightboxIndex(realIdx)}
                    className={`relative ${
                      images.length === 2 ? "w-full lg:h-[462px]" : "w-1/2 lg:w-full lg:h-[223px]"
                    } h-[150px] sm:h-[190px] rounded-2xl overflow-hidden shadow-sm group bg-gray-100 cursor-zoom-in`}
                    aria-label={`View property photo ${realIdx + 1}`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${property.title} photo ${realIdx + 1}`}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_PROPERTY_IMAGE;
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    />
                    {remainingCount > 0 && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white font-semibold text-lg">
                        +{remainingCount} more
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Key Features Banner */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mt-6 gap-4 p-5 sm:p-6 rounded-2xl bg-white border border-gray-200 shadow-xs">
          <div className="w-full lg:w-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6">
            <div className="flex flex-col gap-1">
              <span className="text-xs uppercase font-semibold text-gray-400">
                Bedrooms
              </span>
              <p className="flex items-center gap-2 text-gray-800 font-medium text-base">
                <MdOutlineBedroomChild className="text-brand text-lg shrink-0" />
                {formatRooms(property.rooms, true)}
              </p>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs uppercase font-semibold text-gray-400">
                Bathrooms
              </span>
              <p className="flex items-center gap-2 text-gray-800 font-medium text-base">
                <LuBath className="text-brand text-lg shrink-0" />
                {formatBath(property.bath, true)}
              </p>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs uppercase font-semibold text-gray-400">
                Square Area
              </span>
              <p className="flex items-center gap-2 text-gray-800 font-medium text-base">
                <LuSquareArrowOutUpLeft className="text-brand text-lg shrink-0" />
                {formatArea(property.squareArea)}
              </p>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs uppercase font-semibold text-gray-400">
                Parking
              </span>
              <p className="flex items-center gap-2 text-gray-800 font-medium text-base">
                <RiCarWashingLine className="text-brand text-lg shrink-0" />
                {formatParking(property.parking)}
              </p>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs uppercase font-semibold text-gray-400">
                Status
              </span>
              <p className="text-gray-800 font-medium text-base">
                {property.status}
              </p>
            </div>
          </div>

          <div className="shrink-0 mt-4 lg:mt-0 pt-4 lg:pt-0 border-t lg:border-t-0 border-gray-100 w-full lg:w-auto text-left lg:text-right">
            <p className="text-xs uppercase font-semibold text-gray-400">
              {property.status === "For Rent" ? "Rent Price" : "Sale Price"}
            </p>
            <p className="text-2xl sm:text-[32px] font-bold text-brand">
              ₦{Number(property.price || 0).toLocaleString()}
              {formatPriceSuffix(property.status) && (
                <span className="text-sm font-normal text-gray-500">
                  {formatPriceSuffix(property.status)}
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Content & Sidebar */}
        <section className="py-8 sm:py-10">
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="flex-1 flex flex-col gap-6">
              {/* About */}
              <div className="rounded-2xl p-6 bg-white border border-gray-200 shadow-xs">
                <h2 className="text-lg font-bold text-gray-900 mb-3">
                  About this property
                </h2>
                <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                  {property.description}
                </p>
              </div>

              {/* Property Features */}
              {property.features?.length > 0 && (
                <div className="rounded-2xl p-6 bg-white border border-gray-200 shadow-xs">
                  <h2 className="text-lg font-bold text-gray-900 mb-4 sm:mb-5">
                    Property Features
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                    {property.features.map((feat, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <BsCheckSquareFill className="text-brand w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                        <span className="text-gray-700 text-sm sm:text-base">
                          {feat}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Location */}
              <div className="rounded-2xl p-6 bg-white border border-gray-200 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-gray-900">Location</h2>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline"
                  >
                    Open in Google Maps <FiExternalLink size={14} />
                  </a>
                </div>
                <div className="relative w-full h-56 sm:h-72 rounded-2xl overflow-hidden border border-gray-200 shadow-inner">
                  <img
                    src={map}
                    alt={`Map preview for ${property.location}`}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white hover:bg-gray-50 transition-colors rounded-2xl shadow-xl flex items-center gap-3 p-3 max-w-[240px] border border-gray-100"
                  >
                    <img
                      src={images[0]}
                      alt=""
                      loading="lazy"
                      className="w-12 h-12 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900 text-xs truncate">
                        {property.title}
                      </p>
                      <div className="flex items-center gap-1 mt-1">
                        <FiMapPin className="text-brand w-3 h-3 shrink-0" />
                        <p className="text-xs text-gray-500 truncate">
                          {property.location}
                        </p>
                      </div>
                    </div>
                  </a>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <aside className="w-full lg:w-[360px] flex flex-col gap-6">
              {/* Agent Detail */}
              <div className="rounded-2xl border border-gray-200 bg-white shadow-xs p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4">
                  Agent Detail
                </h2>
                <div className="flex items-center gap-4 mb-5">
                  <img
                    src={agentImg}
                    alt="Licensed agent Ibrahim Moshood"
                    loading="lazy"
                    width={56}
                    height={56}
                    className="w-14 h-14 rounded-full object-cover ring-2 ring-purple-100"
                  />
                  <div>
                    <p className="font-semibold text-gray-900 text-base">
                      Ibrahim Moshood
                    </p>
                    <p className="text-xs text-gray-500">
                      Licensed Real Estate Agent
                    </p>
                  </div>
                </div>
                <a
                  href="tel:+2348108879508"
                  className="flex items-center justify-center gap-2 w-full py-3.5 rounded-xl bg-brand hover:bg-brand-hover text-white font-medium text-sm shadow-md shadow-brand/20 transition-colors"
                >
                  <FiPhone className="w-4 h-4" />
                  Call Agent (+234 810 887 9508)
                </a>
              </div>

              {/* Schedule Tour */}
              <div className="rounded-2xl border border-gray-200 bg-white shadow-xs p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4">
                  Schedule a Tour
                </h2>
                <div className="flex gap-3 mb-5">
                  {["In Person", "Virtual"].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setTourType(type)}
                      className={`flex-1 py-2.5 rounded-xl font-medium text-sm transition-all cursor-pointer ${
                        tourType === type
                          ? "bg-brand text-white shadow-sm"
                          : "border border-gray-300 text-gray-600 bg-white hover:bg-gray-50"
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>

                {tourSubmitted ? (
                  <div className="rounded-xl bg-green-50 border border-green-200 p-4 text-center flex flex-col items-center gap-2">
                    <FiCheckCircle className="text-green-600 w-7 h-7" />
                    <p className="text-sm font-semibold text-green-800">
                      Tour Request Received
                    </p>
                    <p className="text-xs text-green-700">
                      Our agent will confirm your {tourType.toLowerCase()} tour
                      shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => setTourSubmitted(false)}
                      className="text-xs font-medium text-brand hover:underline mt-1 cursor-pointer"
                    >
                      Book another time
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={handleTourSubmit}
                    className="flex flex-col gap-3.5"
                  >
                    <input
                      type="date"
                      aria-label="Preferred tour date"
                      min={new Date().toISOString().split("T")[0]}
                      value={tourForm.date}
                      onChange={(e) =>
                        setTourForm((f) => ({ ...f, date: e.target.value }))
                      }
                      className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50 text-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                    />
                    <input
                      type="time"
                      aria-label="Preferred tour time"
                      value={tourForm.time}
                      onChange={(e) =>
                        setTourForm((f) => ({ ...f, time: e.target.value }))
                      }
                      className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50 text-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                    />
                    <input
                      type="text"
                      placeholder="Your Name"
                      value={tourForm.name}
                      onChange={(e) =>
                        setTourForm((f) => ({ ...f, name: e.target.value }))
                      }
                      className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                    />
                    <input
                      type="email"
                      placeholder="Your Email"
                      value={tourForm.email}
                      onChange={(e) =>
                        setTourForm((f) => ({ ...f, email: e.target.value }))
                      }
                      className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                    />
                    <textarea
                      placeholder="Optional message..."
                      rows={3}
                      value={tourForm.message}
                      onChange={(e) =>
                        setTourForm((f) => ({ ...f, message: e.target.value }))
                      }
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand resize-none"
                    />
                    {tourError && (
                      <p className="text-xs text-red-500">{tourError}</p>
                    )}
                    <button
                      type="submit"
                      className="w-full py-3.5 rounded-xl bg-brand hover:bg-brand-hover text-white font-medium text-sm shadow-md shadow-brand/20 transition-colors cursor-pointer"
                    >
                      Submit Tour Request
                    </button>
                  </form>
                )}
              </div>
            </aside>
          </div>
        </section>

        {/* Similar Properties */}
        {similarProperties.length > 0 && (
          <section className="mt-8 mb-16">
            <h2 className="text-2xl sm:text-[30px] font-bold text-gray-900 mb-6">
              Similar Properties
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 items-stretch">
              {similarProperties.map((prop) => (
                <PropertyCard key={prop._id} property={prop} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Property photo gallery"
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close gallery"
            className="absolute top-4 right-4 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full cursor-pointer transition-colors"
          >
            <IoClose size={28} />
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((i) => (i - 1 + images.length) % images.length);
                }}
                className="absolute left-4 text-white bg-white/10 hover:bg-white/25 p-3 rounded-full cursor-pointer transition-colors"
              >
                <IoChevronBack size={24} />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((i) => (i + 1) % images.length);
                }}
                className="absolute right-4 text-white bg-white/10 hover:bg-white/25 p-3 rounded-full cursor-pointer transition-colors"
              >
                <IoChevronForward size={24} />
              </button>
            </>
          )}

          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl max-h-[85vh] flex flex-col items-center gap-3"
          >
            <img
              src={images[lightboxIndex]}
              alt={`${property.title} photo ${lightboxIndex + 1}`}
              className="max-h-[78vh] w-auto max-w-full rounded-xl object-contain"
            />
            <p className="text-white/80 text-sm">
              {lightboxIndex + 1} / {images.length}
            </p>
          </div>
        </div>
      )}
    </main>
  );
};

export default DetailedProperties;
