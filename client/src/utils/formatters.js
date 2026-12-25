export const formatRooms = (rooms, long = false) => {
  if (typeof rooms === "number") {
    if (long) return `${rooms} ${rooms === 1 ? "Bedroom" : "Bedrooms"}`;
    return `${rooms} ${rooms === 1 ? "bed" : "beds"}`;
  }
  if (!rooms) return long ? "0 Bedrooms" : "0 beds";
  const str = String(rooms);
  if (/bed/i.test(str)) return str;
  return long ? `${str} Bedrooms` : `${str} beds`;
};

export const formatBath = (bath, long = false) => {
  if (typeof bath === "number") {
    if (long) return `${bath} ${bath === 1 ? "Bathroom" : "Bathrooms"}`;
    return `${bath} ${bath === 1 ? "bath" : "baths"}`;
  }
  if (!bath) return long ? "0 Bathrooms" : "0 baths";
  const str = String(bath);
  if (/bath/i.test(str)) return str;
  return long ? `${str} Bathrooms` : `${str} baths`;
};

export const formatArea = (squareArea) => {
  if (typeof squareArea === "number") {
    return `${squareArea.toLocaleString()} sq ft`;
  }
  return squareArea || "N/A";
};

export const formatParking = (parking) => {
  if (typeof parking === "number") {
    return `${parking} ${parking === 1 ? "Space" : "Spaces"}`;
  }
  return parking || "N/A";
};

export const formatPriceSuffix = (status) =>
  status === "For Rent" ? "/year" : "";

export const getPaginationRange = (currentPage, totalPages) => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) pages.push("...");
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < totalPages - 1) pages.push("...");
  pages.push(totalPages);
  return pages;
};

/**
 * Resizes and compresses a local image file to a lightweight WebP/JPEG data URL
 * so payloads stay well under Express limits when no external CDN is configured.
 */
export const compressImageFile = (file, { maxWidth = 1200, quality = 0.78 } = {}) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file"));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        const webp = canvas.toDataURL("image/webp", quality);
        if (webp.startsWith("data:image/webp")) {
          resolve(webp);
        } else {
          resolve(canvas.toDataURL("image/jpeg", quality));
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

export const FALLBACK_PROPERTY_IMAGE =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
      <rect width="800" height="500" fill="#F1F0FE"/>
      <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#7065F0" font-family="sans-serif" font-size="22" font-weight="600">Image Unavailable</text>
    </svg>`,
  );
