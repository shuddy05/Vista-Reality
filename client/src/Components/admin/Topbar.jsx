import React from "react";
import { Link, useLocation } from "react-router-dom";
import { RxHamburgerMenu } from "react-icons/rx";
import { useAuth } from "../../context/AuthContext";
import image from "../../assets/images/newpass.jpg";

const Topbar = ({ onOpenSidebar }) => {
  const { user } = useAuth();
  const { pathname } = useLocation();

  const getTitle = () => {
    if (pathname.includes("dashboard")) return "Dashboard";
    if (pathname.includes("properties/add")) return "Add New Property";
    if (pathname.includes("properties/edit")) return "Edit Property";
    if (pathname.includes("properties")) return "My Properties";
    if (pathname.includes("users")) return "User Management";
    if (pathname.includes("tours")) return "Tour Requests";
    if (pathname.includes("listings")) return "Listing Requests";
    if (pathname.includes("settings")) return "Account Settings";
    return "Dashboard";
  };

  return (
    <header className="w-full h-[76px] sm:h-[85px] bg-white flex items-center justify-between px-4 sm:px-6 border-b border-gray-100 shadow-xs shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open navigation sidebar"
          className="lg:hidden p-2 rounded-lg text-gray-700 hover:bg-gray-100 cursor-pointer transition-colors"
        >
          <RxHamburgerMenu size={22} />
        </button>
        <h1 className="font-bold text-lg sm:text-xl text-gray-900 truncate">
          {getTitle()}
        </h1>
      </div>

      <Link
        to="/admin/settings"
        className="flex gap-3 items-center p-1.5 rounded-xl hover:bg-gray-50 transition-colors shrink-0"
      >
        <div className="w-10 h-10 rounded-full ring-2 ring-brand/20 overflow-hidden shrink-0">
          <img
            src={image}
            alt="Admin profile"
            width={40}
            height={40}
            className="w-full h-full object-cover rounded-full"
          />
        </div>

        <div className="hidden sm:block text-left">
          <p className="text-gray-500 font-medium text-xs">Administrator</p>
          <p className="text-gray-800 font-semibold text-sm max-w-[200px] truncate">
            {user?.email || "Admin"}
          </p>
        </div>
      </Link>
    </header>
  );
};

export default Topbar;
