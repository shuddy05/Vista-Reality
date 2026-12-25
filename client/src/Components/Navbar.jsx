import React, { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { RxHamburgerMenu } from "react-icons/rx";
import { IoCloseOutline } from "react-icons/io5";
import logo from "../assets/images/newlogo.png";
import { useAuth } from "../context/AuthContext";
import arrowDown from "../assets/images/Vector.png";
import photo from "../assets/images/newpass.jpg";

const NAV_LINKS = [
  { label: "Home", path: "/" },
  { label: "Properties", path: "/properties" },
  { label: "Saved Properties", path: "/saved-properties" },
];

const Navbar = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, loading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setDropdownOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const isLinkActive = (path) => pathname === path;

  return (
    <header className="w-full bg-white border-b border-gray-100 sticky top-0 z-50 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.05)]">
      <nav
        aria-label="Primary navigation"
        className="layout flex items-center justify-between py-4"
      >
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <img
            src={logo}
            alt="Vista Realty Logo"
            className="h-9 w-auto"
            width={36}
            height={36}
          />
          <span className="font-bold text-xl text-gray-900 tracking-tight">
            Vista Realty
          </span>
        </Link>

        <ul className="hidden lg:flex items-center gap-8">
          {NAV_LINKS.map(({ label, path }) => {
            const active = isLinkActive(path);
            return (
              <li key={path} className="relative">
                <Link
                  to={path}
                  className={`text-[16px] font-medium transition-colors py-1 ${
                    active
                      ? "text-brand font-semibold"
                      : "text-gray-500 hover:text-brand"
                  }`}
                >
                  {label}
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand rounded-full" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        {loading && !user ? (
          <div className="hidden lg:block w-32 h-10 bg-gray-100 rounded-xl animate-pulse" />
        ) : user ? (
          <div
            className="hidden lg:flex items-center gap-3 relative"
            ref={dropdownRef}
          >
            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              aria-expanded={dropdownOpen}
              aria-haspopup="menu"
              className="flex items-center gap-2 cursor-pointer hover:opacity-85 transition-opacity"
            >
              <div className="rounded-full w-[42px] h-[42px] ring-2 ring-brand/20 overflow-hidden">
                <img
                  src={photo}
                  alt=""
                  className="rounded-full w-full h-full object-cover"
                  width={42}
                  height={42}
                />
              </div>
              <span className="text-[15px] font-semibold text-gray-700 max-w-[140px] truncate">
                Hello, {user.email?.split("@")[0]}
              </span>
              <img
                src={arrowDown}
                alt=""
                className={`w-2.5 transition-transform duration-200 ${
                  dropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {dropdownOpen && (
              <div
                role="menu"
                className="animate-scale-in absolute right-0 top-13 bg-white border border-gray-100 rounded-xl shadow-xl py-2 w-52 z-50 origin-top-right overflow-hidden"
              >
                {user.role === "admin" && (
                  <Link
                    to="/admin/dashboard"
                    role="menuitem"
                    onClick={() => setDropdownOpen(false)}
                    className="block px-4 py-2.5 text-sm font-medium text-brand hover:bg-brand-soft transition-colors"
                  >
                    Admin Dashboard
                  </Link>
                )}
                <Link
                  to="/account"
                  role="menuitem"
                  onClick={() => setDropdownOpen(false)}
                  className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-brand-soft hover:text-brand transition-colors"
                >
                  Account Settings
                </Link>
                <Link
                  to="/saved-properties"
                  role="menuitem"
                  onClick={() => setDropdownOpen(false)}
                  className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-brand-soft hover:text-brand transition-colors"
                >
                  Saved Properties
                </Link>
                <div className="my-1 border-t border-gray-100" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setDropdownOpen(false);
                    logout();
                    navigate("/login");
                  }}
                  className="w-full cursor-pointer text-left px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="hidden lg:flex items-center gap-4">
            <Link
              to="/login"
              className="text-[16px] font-semibold text-brand hover:text-brand-hover transition-colors"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="text-[16px] font-semibold text-white bg-brand hover:bg-brand-hover transition-colors px-5 py-2.5 rounded-xl shadow-md shadow-brand/20"
            >
              Sign up
            </Link>
          </div>
        )}

        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          className="lg:hidden cursor-pointer text-gray-700 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? (
            <IoCloseOutline size={28} />
          ) : (
            <RxHamburgerMenu size={24} />
          )}
        </button>
      </nav>

      {menuOpen && (
        <div className="animate-fade-in lg:hidden bg-white border-t border-gray-100 px-6 py-4 flex flex-col gap-3">
          {NAV_LINKS.map(({ label, path }) => (
            <Link
              key={path}
              to={path}
              onClick={() => setMenuOpen(false)}
              className={`text-[16px] font-medium py-2 transition-colors ${
                isLinkActive(path)
                  ? "text-brand font-semibold"
                  : "text-gray-500 hover:text-brand"
              }`}
            >
              {label}
            </Link>
          ))}

          <div className="flex flex-col gap-3 pt-3 border-t border-gray-100">
            {!loading &&
              (user ? (
                <>
                  {user.role === "admin" && (
                    <Link
                      to="/admin/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="text-[16px] font-semibold text-brand py-2 hover:text-brand-hover transition-colors"
                    >
                      Admin Dashboard
                    </Link>
                  )}
                  <Link
                    to="/account"
                    onClick={() => setMenuOpen(false)}
                    className="text-[16px] font-medium text-gray-700 py-2 hover:text-brand transition-colors"
                  >
                    Account Settings
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      navigate("/login");
                      setMenuOpen(false);
                    }}
                    className="text-[16px] font-semibold text-red-500 text-center py-2.5 border border-red-400 rounded-xl hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="text-[16px] font-semibold text-brand text-center py-2.5 border border-brand rounded-xl hover:bg-brand-soft transition-colors"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMenuOpen(false)}
                    className="text-[16px] font-semibold text-white bg-brand text-center py-2.5 rounded-xl hover:bg-brand-hover transition-colors shadow-md shadow-brand/20"
                  >
                    Sign up
                  </Link>
                </>
              ))}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
