import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import StatCard from "../../Components/admin/StatCard";
import { BsHousesFill } from "react-icons/bs";
import { MdCheckCircle } from "react-icons/md";
import { FiUsers, FiTag } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/axiosConfig";
import EmptyState from "../../Components/admin/EmptyState";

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
      {status === "Available" ? "Active" : status}
    </span>
  );
};

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [recentProperties, setRecentProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let ignore = false;
    api
      .get("/api/admin/dashboard-stats")
      .then((res) => {
        if (!ignore) {
          setStats(res.data);
          setRecentProperties(res.data.recentProperties || []);
          setError(null);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(
            err.response?.data?.message || "Failed to fetch dashboard stats",
          );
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

  if (loading) {
    return (
      <div className="flex flex-col gap-6 animate-pulse">
        <div className="h-24 bg-brand/20 rounded-xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-white rounded-2xl border border-gray-100" />
          ))}
        </div>
        <div className="h-64 bg-white rounded-xl border border-gray-100" />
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

  const activeCount =
    stats?.activeProperties ??
    (stats?.forSaleProperties ?? 0) + (stats?.forRentProperties ?? 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-brand rounded-xl px-6 py-5 shadow-xs">
        <h2 className="text-white text-xl font-bold">
          Welcome, {user?.email?.split("@")[0]}
        </h2>
        <p className="text-white/80 text-sm mt-1">
          Here&apos;s a live snapshot of your properties and users.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Properties"
          value={stats?.totalProperties ?? 0}
          icon={<BsHousesFill size={22} className="text-brand" />}
        />
        <StatCard
          title="Active Listings"
          value={activeCount}
          icon={<MdCheckCircle size={22} className="text-green-500" />}
        />
        <StatCard
          title="For Sale / Rent"
          value={`${stats?.forSaleProperties ?? 0} / ${stats?.forRentProperties ?? 0}`}
          icon={<FiTag size={20} className="text-amber-500" />}
        />
        <StatCard
          title="Registered Users"
          value={stats?.totalUsers ?? 0}
          icon={<FiUsers size={20} className="text-blue-500" />}
        />
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-xs py-6 px-4">
        <h2 className="text-lg font-bold text-gray-800 mb-4 px-2">
          Recent Activity
        </h2>

        {recentProperties.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-[#FEFAFA] border-gray-200">
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">
                    Date
                  </th>
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">
                    Property
                  </th>
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">
                    Listing Type
                  </th>
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">
                    Added By
                  </th>
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">
                    Status
                  </th>
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {recentProperties.map((property) => (
                  <tr
                    key={property._id}
                    className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                  >
                    <td className="py-3 px-4 text-gray-500 whitespace-nowrap">
                      {new Date(property.createdAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="py-3 px-4 text-gray-800 font-medium">
                      {property.title}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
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
                    <td className="py-3 px-4 text-gray-500">
                      {property.owner?.email || "—"}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={property.availability} />
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/detail-properties/${property._id}`)
                        }
                        className="text-brand font-medium hover:underline cursor-pointer"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
