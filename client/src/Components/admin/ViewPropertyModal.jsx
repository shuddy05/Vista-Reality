import React, { useEffect } from "react";
import { IoClose } from "react-icons/io5";
import { BsCheckSquareFill } from "react-icons/bs";
import {
  formatRooms,
  formatBath,
  formatArea,
  formatParking,
  formatPriceSuffix,
  FALLBACK_PROPERTY_IMAGE,
} from "../../utils/formatters";

const ViewPropertyModal = ({
  property,
  onClose,
  onEdit,
  onToggleAvailability,
}) => {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="view-property-title"
      onClick={onClose}
      className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl w-full max-w-[600px] max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-100 animate-scale-in"
      >
        <div className="flex items-center justify-between p-5 border-b border-gray-100 sticky top-0 bg-white/95 backdrop-blur-md z-10">
          <div>
            <h2 id="view-property-title" className="font-semibold text-lg">
              Property Details
            </h2>
            <p className="text-sm text-gray-500">{property.location}</p>
          </div>
          <button
            type="button"
            aria-label="Close property details modal"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 cursor-pointer p-1 rounded-full hover:bg-gray-100 transition-colors"
          >
            <IoClose size={24} />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-5">
          <img
            src={property.images?.[0] || FALLBACK_PROPERTY_IMAGE}
            alt={property.title}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_PROPERTY_IMAGE;
            }}
            className="w-full h-[200px] object-cover rounded-xl bg-gray-100"
          />

          <div className="flex flex-col gap-4">
            <h3 className="font-semibold text-base border-b border-gray-100 pb-2">
              Basic Information
            </h3>

            <div className="flex flex-col gap-1">
              <p className="text-sm text-gray-500">Property Title</p>
              <p className="text-sm font-medium text-gray-800 border border-gray-200 rounded-lg px-3 py-2.5 bg-gray-50">
                {property.title}
              </p>
            </div>

            <div className="flex flex-col gap-1">
              <p className="text-sm text-gray-500">About the Property</p>
              <p className="text-sm text-gray-800 border border-gray-200 rounded-lg px-3 py-2.5 bg-gray-50 leading-relaxed">
                {property.description}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <p className="text-sm text-gray-500">Property Type</p>
                <p className="text-sm font-medium text-gray-800 border border-gray-200 rounded-lg px-3 py-2.5 bg-gray-50">
                  {property.type}
                </p>
              </div>
              <div className="flex flex-col gap-1">
                <p className="text-sm text-gray-500">Price</p>
                <p className="text-sm font-medium text-gray-800 border border-gray-200 rounded-lg px-3 py-2.5 bg-gray-50">
                  ₦{Number(property.price || 0).toLocaleString()}
                  {formatPriceSuffix(property.status)}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <h3 className="font-semibold text-base border-b border-gray-100 pb-2">
              Location
            </h3>
            <p className="text-sm font-medium text-gray-800 border border-gray-200 rounded-lg px-3 py-2.5 bg-gray-50">
              {property.location}
            </p>
          </div>

          <div className="flex flex-col gap-4">
            <h3 className="font-semibold text-base border-b border-gray-100 pb-2">
              Amenities &amp; Specs
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="flex flex-col gap-1">
                <p className="text-xs text-gray-500">Bedroom</p>
                <p className="text-sm font-medium text-gray-800 border border-gray-200 rounded-lg px-3 py-2 bg-gray-50">
                  {formatRooms(property.rooms, true)}
                </p>
              </div>
              <div className="flex flex-col gap-1">
                <p className="text-xs text-gray-500">Bathroom</p>
                <p className="text-sm font-medium text-gray-800 border border-gray-200 rounded-lg px-3 py-2 bg-gray-50">
                  {formatBath(property.bath, true)}
                </p>
              </div>
              <div className="flex flex-col gap-1">
                <p className="text-xs text-gray-500">Square Area</p>
                <p className="text-sm font-medium text-gray-800 border border-gray-200 rounded-lg px-3 py-2 bg-gray-50">
                  {formatArea(property.squareArea)}
                </p>
              </div>
              <div className="flex flex-col gap-1">
                <p className="text-xs text-gray-500">Parking</p>
                <p className="text-sm font-medium text-gray-800 border border-gray-200 rounded-lg px-3 py-2 bg-gray-50">
                  {formatParking(property.parking)}
                </p>
              </div>
            </div>

            {property.features?.length > 0 && (
              <div className="grid grid-cols-2 gap-2">
                {property.features.map((feat, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <BsCheckSquareFill className="text-brand w-4 h-4 shrink-0" />
                    <span className="text-sm text-gray-700">{feat}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={onEdit}
              className="px-5 py-2.5 rounded-xl border border-brand text-brand text-sm font-semibold hover:bg-brand-soft cursor-pointer transition-colors"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => {
                onToggleAvailability(property._id, property.availability);
                onClose();
              }}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer text-white shadow-xs transition-colors ${
                property.availability === "Available"
                  ? "bg-red-500 hover:bg-red-600"
                  : "bg-green-600 hover:bg-green-700"
              }`}
            >
              {property.availability === "Available"
                ? "Unlist Property"
                : "Activate Property"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewPropertyModal;
