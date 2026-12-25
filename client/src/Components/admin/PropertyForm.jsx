import React, { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { IoCloudDownloadOutline, IoCloseCircle } from "react-icons/io5";
import { compressImageFile } from "../../utils/formatters";

const AMENITY_OPTIONS = [
  { id: "wifi", label: "Free Wifi" },
  { id: "parkingSpace", label: "Parking Space" },
  { id: "power", label: "24/7 Power Supply" },
  { id: "pool", label: "Swimming Pool" },
  { id: "security", label: "24/7 Security" },
  { id: "balcony", label: "Balcony" },
];

const PropertyForm = ({
  mode = "create",
  initialValues,
  onSubmit,
  onCancel,
  loading = false,
  apiError = null,
}) => {
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    title: initialValues?.title || "",
    description: initialValues?.description || "",
    type: initialValues?.type || "",
    status: initialValues?.status || "",
    price: initialValues?.price ?? "",
    location: initialValues?.location || "",
    address: initialValues?.address || "",
    rooms: initialValues?.rooms ?? "",
    bath: initialValues?.bath ?? "",
    squareArea: initialValues?.squareArea ?? "",
    parking: initialValues?.parking ?? "",
    features: Array.isArray(initialValues?.features)
      ? initialValues.features
      : [],
    images: Array.isArray(initialValues?.images) ? initialValues.images : [],
    availability: initialValues?.availability || "Available",
  });

  const [imageUrlInput, setImageUrlInput] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleFeatureToggle = (label) => {
    setFormData((prev) => {
      const exists = prev.features.includes(label);
      const updated = exists
        ? prev.features.filter((f) => f !== label)
        : [...prev.features, label];
      return { ...prev, features: updated };
    });
    if (errors.features) {
      setErrors((prev) => ({ ...prev, features: null }));
    }
  };

  const processFiles = async (files) => {
    const validFiles = [];
    let fileError = null;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (
        !["image/jpeg", "image/png", "image/webp"].includes(file.type)
      ) {
        fileError = "Only JPG, PNG, and WebP images are allowed";
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        fileError = "Each image must be 5MB or less";
        continue;
      }
      validFiles.push(file);
    }

    if (fileError) {
      setErrors((prev) => ({ ...prev, images: fileError }));
    }
    if (validFiles.length === 0) return;

    setCompressing(true);
    try {
      const compressed = await Promise.all(
        validFiles.map((file) =>
          compressImageFile(file, { maxWidth: 1200, quality: 0.78 }),
        ),
      );
      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, ...compressed],
      }));
      setErrors((prev) => ({ ...prev, images: null }));
    } catch {
      setErrors((prev) => ({
        ...prev,
        images: "Failed to process one or more images. Try another file.",
      }));
    } finally {
      setCompressing(false);
    }
  };

  const handleAddImageUrl = (e) => {
    e.preventDefault();
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setFormData((prev) => ({
      ...prev,
      images: [...prev.images, trimmed],
    }));
    setImageUrlInput("");
    if (errors.images) {
      setErrors((prev) => ({ ...prev, images: null }));
    }
  };

  const handleRemoveImage = (indexToRemove) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== indexToRemove),
    }));
  };

  const validate = () => {
    const errs = {};
    if (!formData.title.trim()) errs.title = "Property title is required";
    if (!formData.description.trim())
      errs.description = "About the property description is required";
    if (!formData.type) errs.type = "Please select a property type";
    if (!formData.status)
      errs.status = "Please select status (For Sale / For Rent)";
    if (!formData.price || Number(formData.price) <= 0)
      errs.price = "Enter a valid positive price";
    if (!formData.location.trim()) errs.location = "Location is required";
    if (formData.rooms === "" || Number(formData.rooms) < 0)
      errs.rooms = "Enter number of bedrooms";
    if (formData.bath === "" || Number(formData.bath) < 0)
      errs.bath = "Enter number of bathrooms";
    if (formData.squareArea === "" || Number(formData.squareArea) <= 0)
      errs.squareArea = "Enter square area in sq ft";
    if (formData.parking === "" || Number(formData.parking) < 0)
      errs.parking = "Enter parking capacity";
    if (!formData.features || formData.features.length === 0)
      errs.features = "Select at least one feature / amenity";
    if (!formData.images || formData.images.length === 0)
      errs.images = "At least one property image is required";

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const submitWithAvailability = (availabilityOverride) => {
    if (!validate()) return;

    const fullLocation =
      mode === "create" && formData.address.trim()
        ? `${formData.location.trim()}, ${formData.address.trim()}`
        : formData.location.trim();

    onSubmit({
      title: formData.title.trim(),
      description: formData.description.trim(),
      type: formData.type,
      status: formData.status,
      price: Number(formData.price),
      location: fullLocation,
      rooms: Number(formData.rooms),
      bath: Number(formData.bath),
      squareArea: Number(formData.squareArea),
      parking: Number(formData.parking),
      features: formData.features,
      images: formData.images,
      availability: availabilityOverride || formData.availability,
    });
  };

  const isEdit = mode === "edit";

  return (
    <div className="pb-16">
      <div className="flex gap-2 text-sm items-center mb-6">
        <Link
          className="text-gray-500 hover:text-gray-700 transition-colors"
          to="/admin/properties"
        >
          My Properties
        </Link>
        <span className="text-gray-400">›</span>
        <span className="text-gray-800 font-medium">
          {isEdit ? "Edit Property" : "Add New Property"}
        </span>
      </div>

      <div className="flex flex-col gap-1.5 mb-8">
        <h2 className="font-bold text-xl sm:text-[22px] text-gray-900">
          {isEdit ? "Edit Property" : "Add a New Property"}
        </h2>
        <p className="text-gray-600 text-sm sm:text-[15px]">
          {isEdit
            ? "Update details, images, and availability for this listing"
            : "Provide details about your property so buyers and renters can easily discover it"}
        </p>
      </div>

      {apiError && (
        <div className="max-w-[804px] mx-auto mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
          {apiError}
        </div>
      )}

      {Object.keys(errors).length > 0 && (
        <div className="max-w-[804px] mx-auto mb-6 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm">
          Please review the highlighted fields below before submitting.
        </div>
      )}

      <div className="flex justify-center">
        <form
          className="w-full max-w-[804px] flex flex-col gap-6"
          onSubmit={(e) => {
            e.preventDefault();
            if (isEdit) submitWithAvailability();
          }}
        >
          {/* Basic Information */}
          <div className="w-full rounded-xl border bg-white border-gray-200 p-5 sm:p-6 shadow-xs flex flex-col gap-4">
            <h3 className="font-semibold text-lg text-gray-800">
              Basic Information
            </h3>

            {/* Drag & drop upload area */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                if (e.dataTransfer.files?.length) {
                  processFiles(e.dataTransfer.files);
                }
              }}
              className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center gap-3 transition-colors ${
                isDragging
                  ? "border-brand bg-brand/5"
                  : "border-gray-300 hover:border-gray-400"
              }`}
            >
              <IoCloudDownloadOutline size={44} className="text-brand" />
              <div className="text-center">
                <p className="text-gray-700 font-medium text-sm">
                  {compressing
                    ? "Optimizing images..."
                    : "Drag and drop images here (JPG/PNG/WebP, max 5MB)"}
                </p>
                <p className="text-gray-500 text-xs mt-1">
                  Uploaded images are automatically resized and optimized for
                  fast loading
                </p>
              </div>

              <input
                type="file"
                ref={fileInputRef}
                onChange={(e) => {
                  if (e.target.files?.length) processFiles(e.target.files);
                  e.target.value = "";
                }}
                multiple
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
              />

              <button
                type="button"
                disabled={compressing}
                onClick={() => fileInputRef.current?.click()}
                className="cursor-pointer rounded-lg bg-brand hover:bg-brand-hover disabled:opacity-50 text-white font-medium px-4 py-2 text-sm transition-colors shadow-xs"
              >
                Choose File
              </button>
            </div>

            {/* Direct Image URL input */}
            <div className="flex flex-col gap-2 pt-1">
              <label
                htmlFor="property-image-url"
                className="text-xs font-semibold uppercase text-gray-500"
              >
                Or paste image URL (Recommended)
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="property-image-url"
                  type="url"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  className="outline-none flex-1 border border-gray-200 shadow-xs rounded-lg p-3 text-sm focus:ring-2 focus:ring-brand/20 focus:border-brand"
                />
                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  className="px-4 py-2.5 rounded-lg border border-brand text-brand hover:bg-brand hover:text-white transition-colors text-sm font-medium cursor-pointer shrink-0"
                >
                  Add URL
                </button>
              </div>
            </div>

            {/* Images Preview Grid */}
            {formData.images.length > 0 && (
              <div className="flex flex-col gap-2 pt-2">
                <p className="text-xs font-semibold text-gray-600">
                  Selected Images ({formData.images.length})
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {formData.images.map((img, idx) => (
                    <div
                      key={idx}
                      className="relative group rounded-lg overflow-hidden h-24 border border-gray-200 bg-gray-50"
                    >
                      <img
                        src={img}
                        alt={`Property preview ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        aria-label={`Remove image ${idx + 1}`}
                        onClick={() => handleRemoveImage(idx)}
                        className="absolute top-1 right-1 text-red-600 bg-white/90 rounded-full hover:bg-white transition-colors cursor-pointer"
                      >
                        <IoCloseCircle size={20} />
                      </button>
                      {idx === 0 && (
                        <span className="absolute bottom-1 left-1 bg-brand text-white text-[10px] px-1.5 py-0.5 rounded font-medium">
                          Cover
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {errors.images && (
              <small className="text-red-600 text-xs font-medium">
                {errors.images}
              </small>
            )}

            {/* Form Fields */}
            <div className="w-full flex flex-col gap-4 mt-2">
              <div className="flex flex-col gap-1.5">
                <label className="font-medium text-sm text-gray-800">
                  Property Title <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  placeholder="Enter property title"
                  value={formData.title}
                  onChange={handleChange}
                  className="outline-none w-full border border-gray-200 shadow-xs rounded-lg p-3 text-sm focus:ring-2 focus:ring-brand/20 focus:border-brand"
                />
                {errors.title && (
                  <small className="text-red-600 text-xs font-medium">
                    {errors.title}
                  </small>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-medium text-sm text-gray-800">
                  About the Property <span className="text-red-600">*</span>
                </label>
                <textarea
                  name="description"
                  placeholder="Enter the description of the property"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  className="outline-none w-full border border-gray-200 shadow-xs rounded-lg p-3 text-sm resize-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                />
                {errors.description && (
                  <small className="text-red-600 text-xs font-medium">
                    {errors.description}
                  </small>
                )}
              </div>

              <div
                className={`grid grid-cols-1 ${
                  isEdit ? "sm:grid-cols-3" : "sm:grid-cols-2"
                } gap-4`}
              >
                <div className="flex flex-col gap-1.5">
                  <label className="font-medium text-sm text-gray-800">
                    Property Type <span className="text-red-600">*</span>
                  </label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    className="outline-none w-full border border-gray-200 shadow-xs rounded-lg p-3 text-sm cursor-pointer focus:ring-2 focus:ring-brand/20 focus:border-brand"
                  >
                    <option value="">Select property type</option>
                    <option value="Apartment">Apartment</option>
                    <option value="House">House</option>
                    <option value="Villa">Villa</option>
                    <option value="Office Space">Office Space</option>
                  </select>
                  {errors.type && (
                    <small className="text-red-600 text-xs font-medium">
                      {errors.type}
                    </small>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-medium text-sm text-gray-800">
                    Status <span className="text-red-600">*</span>
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="outline-none w-full border border-gray-200 shadow-xs rounded-lg p-3 text-sm cursor-pointer focus:ring-2 focus:ring-brand/20 focus:border-brand"
                  >
                    <option value="">Select status</option>
                    <option value="For Sale">For Sale</option>
                    <option value="For Rent">For Rent</option>
                  </select>
                  {errors.status && (
                    <small className="text-red-600 text-xs font-medium">
                      {errors.status}
                    </small>
                  )}
                </div>

                {isEdit && (
                  <div className="flex flex-col gap-1.5">
                    <label className="font-medium text-sm text-gray-800">
                      Availability
                    </label>
                    <select
                      name="availability"
                      value={formData.availability}
                      onChange={handleChange}
                      className="outline-none w-full border border-gray-200 shadow-xs rounded-lg p-3 text-sm cursor-pointer focus:ring-2 focus:ring-brand/20 focus:border-brand"
                    >
                      <option value="Available">Available</option>
                      <option value="Unavailable">Unavailable</option>
                      <option value="Draft">Draft</option>
                    </select>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-medium text-sm text-gray-800">
                  Price (₦) <span className="text-red-600">*</span>
                </label>
                <input
                  type="number"
                  name="price"
                  placeholder="Enter amount (e.g. 15000000)"
                  value={formData.price}
                  onChange={handleChange}
                  min="0"
                  className="outline-none w-full border border-gray-200 shadow-xs rounded-lg p-3 text-sm focus:ring-2 focus:ring-brand/20 focus:border-brand"
                />
                {errors.price && (
                  <small className="text-red-600 text-xs font-medium">
                    {errors.price}
                  </small>
                )}
              </div>
            </div>
          </div>

          {/* Location */}
          <div className="w-full rounded-xl bg-white border border-gray-200 p-5 sm:p-6 shadow-xs flex flex-col gap-4">
            <h3 className="font-semibold text-lg text-gray-800">Location</h3>
            <div
              className={`grid grid-cols-1 ${
                !isEdit ? "sm:grid-cols-2" : ""
              } gap-4`}
            >
              <div className="flex flex-col gap-1.5">
                <label className="font-medium text-sm text-gray-700">
                  Location (City / Area) <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  name="location"
                  placeholder="e.g. Lekki, Lagos, Nigeria"
                  value={formData.location}
                  onChange={handleChange}
                  className="outline-none w-full border border-gray-200 shadow-xs rounded-lg p-3 text-sm focus:ring-2 focus:ring-brand/20 focus:border-brand"
                />
                {errors.location && (
                  <small className="text-red-600 text-xs font-medium">
                    {errors.location}
                  </small>
                )}
              </div>

              {!isEdit && (
                <div className="flex flex-col gap-1.5">
                  <label className="font-medium text-sm text-gray-700">
                    Street Address (Optional)
                  </label>
                  <input
                    type="text"
                    name="address"
                    placeholder="e.g. 14 Admiralty Way"
                    value={formData.address}
                    onChange={handleChange}
                    className="outline-none w-full border border-gray-200 shadow-xs rounded-lg p-3 text-sm focus:ring-2 focus:ring-brand/20 focus:border-brand"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Amenities & Specs */}
          <div className="w-full rounded-xl bg-white border border-gray-200 p-5 sm:p-6 shadow-xs flex flex-col gap-4">
            <h3 className="font-semibold text-lg text-gray-800">
              Amenities &amp; Specifications
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="font-medium text-sm text-gray-700">
                  Bedrooms <span className="text-red-600">*</span>
                </label>
                <input
                  type="number"
                  name="rooms"
                  placeholder="e.g. 3"
                  value={formData.rooms}
                  onChange={handleChange}
                  min="0"
                  className="outline-none w-full border border-gray-200 shadow-xs rounded-lg p-3 text-sm focus:ring-2 focus:ring-brand/20 focus:border-brand"
                />
                {errors.rooms && (
                  <small className="text-red-600 text-xs font-medium">
                    {errors.rooms}
                  </small>
                )}
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-medium text-sm text-gray-700">
                  Bathrooms <span className="text-red-600">*</span>
                </label>
                <input
                  type="number"
                  name="bath"
                  placeholder="e.g. 2"
                  value={formData.bath}
                  onChange={handleChange}
                  min="0"
                  className="outline-none w-full border border-gray-200 shadow-xs rounded-lg p-3 text-sm focus:ring-2 focus:ring-brand/20 focus:border-brand"
                />
                {errors.bath && (
                  <small className="text-red-600 text-xs font-medium">
                    {errors.bath}
                  </small>
                )}
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-medium text-sm text-gray-700">
                  Square Area (sq ft) <span className="text-red-600">*</span>
                </label>
                <input
                  type="number"
                  name="squareArea"
                  placeholder="e.g. 1500"
                  value={formData.squareArea}
                  onChange={handleChange}
                  min="1"
                  className="outline-none w-full border border-gray-200 shadow-xs rounded-lg p-3 text-sm focus:ring-2 focus:ring-brand/20 focus:border-brand"
                />
                {errors.squareArea && (
                  <small className="text-red-600 text-xs font-medium">
                    {errors.squareArea}
                  </small>
                )}
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-medium text-sm text-gray-700">
                  Parking Spaces <span className="text-red-600">*</span>
                </label>
                <input
                  type="number"
                  name="parking"
                  placeholder="e.g. 2"
                  value={formData.parking}
                  onChange={handleChange}
                  min="0"
                  className="outline-none w-full border border-gray-200 shadow-xs rounded-lg p-3 text-sm focus:ring-2 focus:ring-brand/20 focus:border-brand"
                />
                {errors.parking && (
                  <small className="text-red-600 text-xs font-medium">
                    {errors.parking}
                  </small>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2 mt-2">
              <label className="font-medium text-sm text-gray-700">
                Features &amp; Amenities <span className="text-red-600">*</span>
              </label>
              <div className="flex items-center gap-5 flex-wrap">
                {AMENITY_OPTIONS.map((item) => (
                  <label
                    key={item.id}
                    className="flex gap-2 items-center text-gray-700 font-medium text-sm cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      checked={formData.features.includes(item.label)}
                      onChange={() => handleFeatureToggle(item.label)}
                      className="w-4.5 h-4.5 accent-brand rounded cursor-pointer"
                    />
                    {item.label}
                  </label>
                ))}
              </div>
              {errors.features && (
                <small className="text-red-600 text-xs font-medium">
                  {errors.features}
                </small>
              )}
            </div>

            <div className="flex flex-col-reverse sm:flex-row justify-end items-stretch sm:items-center gap-3 mt-6 pt-4 border-t border-gray-100">
              {isEdit ? (
                <>
                  <button
                    type="button"
                    onClick={onCancel}
                    disabled={loading}
                    className="cursor-pointer text-sm sm:text-base rounded-lg border border-gray-300 text-gray-700 bg-white font-medium px-5 py-2.5 hover:bg-gray-50 transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading || compressing}
                    className="cursor-pointer text-sm sm:text-base rounded-lg bg-brand text-white font-medium px-6 py-2.5 hover:bg-brand-hover transition-colors shadow-sm disabled:opacity-50"
                  >
                    {loading ? "Saving Changes..." : "Save Changes"}
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => submitWithAvailability("Draft")}
                    disabled={loading || compressing}
                    className="cursor-pointer text-sm sm:text-base rounded-lg border border-brand text-brand bg-white font-medium px-5 py-2.5 hover:bg-brand hover:text-white transition-colors disabled:opacity-50"
                  >
                    {loading ? "Saving..." : "Save as Draft"}
                  </button>
                  <button
                    type="button"
                    onClick={() => submitWithAvailability("Available")}
                    disabled={loading || compressing}
                    className="cursor-pointer text-sm sm:text-base rounded-lg bg-brand text-white font-medium px-5 py-2.5 hover:bg-brand-hover transition-colors shadow-sm disabled:opacity-50"
                  >
                    {loading ? "Publishing..." : "Publish Property"}
                  </button>
                </>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PropertyForm;
