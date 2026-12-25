import React, { useEffect } from "react";
import logo from "../../assets/images/newlogo.png";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { RiLogoutBoxLine, RiUserSettingsLine } from "react-icons/ri";
import { RxDashboard } from "react-icons/rx";
import { MdOutlineHomeWork, MdOutlineTour } from "react-icons/md";
import { IoSettingsOutline, IoClose, IoArrowBack } from "react-icons/io5";
import { VscListFlat } from "react-icons/vsc";

const navLinks = [
  {
    label: "Dashboard",
    path: "/admin/dashboard",
    icon: <RxDashboard size={20} />,
  },
  {
    label: "My Properties",
    path: "/admin/properties",
    icon: <MdOutlineHomeWork size={20} />,
  },
  {
    label: "Tour Requests",
    path: "/admin/tours",
    icon: <MdOutlineTour size={20} />,
  },
  {
    label: "Listing Requests",
    path: "/admin/listings",
    icon: <VscListFlat size={20} />,
  },
  {
    label: "User Management",
    path: "/admin/users",
    icon: <RiUserSettingsLine size={20} />,
  },
  {
    label: "Account Settings",
    path: "/admin/settings",
    icon: <IoSettingsOutline size={20} />,
  },
];

const Sidebar = ({ isOpen = false, onClose }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/50 backdrop-blur-xs z-40 lg:hidden animate-fade-in"
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[250px] bg-white h-screen border-r border-gray-200 py-5 px-4 flex flex-col justify-between shrink-0 shadow-lg lg:shadow-xs transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          <div className="flex items-center justify-between mb-8">
            <Link
              to="/"
              onClick={onClose}
              className="flex items-center gap-2.5"
            >
              <img src={logo} alt="Vista Realty Logo" className="h-9 w-auto" />
              <span className="font-bold text-xl text-gray-900 tracking-tight">
                Vista Realty
              </span>
            </Link>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sidebar"
              className="lg:hidden p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 cursor-pointer"
            >
              <IoClose size={22} />
            </button>
          </div>

          <nav aria-label="Admin navigation" className="flex flex-col gap-1.5">
            {navLinks.map(({ label, path, icon }) => (
              <NavLink
                key={path}
                to={path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all ${
                    isActive
                      ? "bg-brand text-white shadow-md shadow-brand/20"
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                  }`
                }
              >
                {icon}
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-1 pt-4 border-t border-gray-100">
          <Link
            to="/"
            onClick={onClose}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:text-brand hover:bg-brand-soft transition-colors"
          >
            <IoArrowBack size={18} />
            Back to Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 cursor-pointer transition-colors"
          >
            <RiLogoutBoxLine size={20} />
            Log Out
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
