import React from "react";
import { PiBedBold, PiBathtubBold } from "react-icons/pi";
import { IoLocationOutline } from "react-icons/io5";
import { Link } from "react-router-dom";
import BookmarkButton from "./BookmarkButton";
import {
  formatRooms,
  formatBath,
  formatPriceSuffix,
  FALLBACK_PROPERTY_IMAGE,
} from "../utils/formatters";

const PropertyCard = ({ property, onBookmarkToggle }) => {
  const {
    _id,
    images = [],
    title,
    location,
    price = 0,
    rooms,
    bath,
    status,
    savedProperties,
    isSaved,
  } = property;

  const coverImage = images[0] || FALLBACK_PROPERTY_IMAGE;
  const detailUrl = `/detail-properties/${_id}`;

  return (
    <article className="flex flex-col h-full group transition-transform duration-200 hover:-translate-y-1">
      <div className="rounded-[14px] border border-gray-200 bg-white shadow-sm hover:shadow-xl transition-shadow duration-300 overflow-hidden flex flex-col h-full">
        <div className="relative h-56 sm:h-64 shrink-0 overflow-hidden bg-gray-100">
          <span
            className={`absolute top-4 left-4 z-10 rounded-full px-3 sm:px-4 py-1.5 text-white text-xs sm:text-sm font-medium shadow-sm ${
              status === "For Sale" ? "bg-[#097521]" : "bg-[#FF7A37]"
            }`}
          >
            {status}
          </span>

          <div className="absolute top-4 right-4 z-10">
            <BookmarkButton
              propertyId={_id}
              savedProperties={savedProperties}
              isSaved={isSaved}
              onToggle={onBookmarkToggle}
            />
          </div>

          <Link to={detailUrl} className="block h-full w-full">
            <img
              src={coverImage}
              alt={title}
              loading="lazy"
              decoding="async"
              onError={(e) => {
                e.currentTarget.src = FALLBACK_PROPERTY_IMAGE;
              }}
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
          </Link>
        </div>

        <div className="p-4 sm:p-5 flex flex-col justify-between flex-1">
          <div className="space-y-2 sm:space-y-2.5">
            <Link to={detailUrl} className="block">
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900 group-hover:text-brand transition-colors line-clamp-1">
                {title}
              </h3>
            </Link>
            <p className="text-sm sm:text-base text-[#403F3F] flex items-center gap-1.5 line-clamp-1">
              <IoLocationOutline className="shrink-0 text-brand" />
              <span className="truncate">{location}</span>
            </p>
            <div className="flex items-center gap-4 sm:gap-6 text-gray-600 pt-0.5">
              <div className="flex items-center gap-2">
                <PiBedBold className="text-brand shrink-0" />
                <span className="text-sm sm:text-base">
                  {formatRooms(rooms)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <PiBathtubBold className="text-brand shrink-0" />
                <span className="text-sm sm:text-base">{formatBath(bath)}</span>
              </div>
            </div>
          </div>

          <div className="mt-5 sm:mt-6 flex items-center justify-between gap-2 pt-3 border-t border-gray-100">
            <Link
              to={detailUrl}
              className="rounded-lg bg-brand hover:bg-brand-hover px-4 sm:px-6 py-2 sm:py-2.5 text-white text-sm sm:text-base font-medium shadow-sm transition-colors shrink-0"
            >
              Details
            </Link>
            <p className="text-lg sm:text-xl font-bold text-gray-900 text-right truncate">
              ₦{Number(price).toLocaleString()}
              {formatPriceSuffix(status) && (
                <span className="text-xs font-normal text-gray-500">
                  {formatPriceSuffix(status)}
                </span>
              )}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
};

export default PropertyCard;
