import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api/axiosConfig";
import { invalidatePropertyCache } from "../../api/propertyCache";
import PropertyForm from "../../Components/admin/PropertyForm";

const EditProperty = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(null);

  useEffect(() => {
    let ignore = false;
    const fetchProperty = async () => {
      try {
        const res = await api.get(`/api/admin/properties/${id}`);
        if (!ignore) {
          setProperty(res.data?.property || res.data);
        }
      } catch (err) {
        if (!ignore) {
          setApiError(
            err.response?.data?.message || "Failed to load property details",
          );
        }
      } finally {
        if (!ignore) setInitialLoading(false);
      }
    };
    if (id) fetchProperty();
    return () => {
      ignore = true;
    };
  }, [id]);

  const handleSubmit = async (payload) => {
    setApiError(null);
    setLoading(true);
    try {
      await api.patch(`/api/admin/properties/${id}`, payload);
      invalidatePropertyCache();
      navigate("/admin/properties");
    } catch (err) {
      setApiError(
        err.response?.data?.message || "Failed to update property listing",
      );
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <div className="w-8 h-8 border-3 border-brand border-t-transparent rounded-full animate-spin" />
        <p className="text-brand text-sm font-medium">
          Loading property details...
        </p>
      </div>
    );
  }

  return (
    <PropertyForm
      mode="edit"
      initialValues={property}
      onSubmit={handleSubmit}
      onCancel={() => navigate("/admin/properties")}
      loading={loading}
      apiError={apiError}
    />
  );
};

export default EditProperty;
