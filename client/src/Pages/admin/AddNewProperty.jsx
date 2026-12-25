import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axiosConfig";
import { invalidatePropertyCache } from "../../api/propertyCache";
import PropertyForm from "../../Components/admin/PropertyForm";

const AddNewProperty = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(null);

  const handleSubmit = async (payload) => {
    setApiError(null);
    setLoading(true);
    try {
      await api.post("/api/admin/properties", payload);
      invalidatePropertyCache();
      navigate("/admin/properties");
    } catch (err) {
      setApiError(
        err.response?.data?.message || "Failed to create property listing",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <PropertyForm
      mode="create"
      onSubmit={handleSubmit}
      loading={loading}
      apiError={apiError}
    />
  );
};

export default AddNewProperty;
