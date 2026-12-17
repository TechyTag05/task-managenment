import { useState, useRef, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBars,
  faBell,
  faChevronDown,
  faUserCircle,
  faRightFromBracket,
} from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";

const TopNavbar = ({ onMenuClick, onLogout }) => {
  const navigate = useNavigate();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    setIsProfileOpen(false);
    onLogout?.();
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("user");
    navigate("/login");
    localStorage.clear();
  };

  const userDetails = JSON.parse(localStorage.getItem("user")) || {};

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-gray-200 bg-white px-4 sm:px-6 lg:px-8">
      {/* Left section */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
          aria-label="Open navigation menu"
        >
          <FontAwesomeIcon icon={faBars} className="text-lg" />
        </button>

        <div>
          <h1 className="text-lg font-semibold text-gray-800">AGIS</h1>
          <p className="hidden text-xs text-gray-500 sm:block">
            Welcome back!{" "}
            {userDetails
              ? `${userDetails.first_name} ${userDetails.last_name}`
              : ""}
          </p>
        </div>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-3 sm:gap-5">
        {/* <button
          type="button"
          className="relative rounded-full p-2 text-gray-600 hover:bg-gray-100"
          aria-label="Notifications"
        >
          <FontAwesomeIcon icon={faBell} className="text-lg" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
        </button> */}

        <div className="hidden h-8 w-px bg-gray-200 sm:block" />

        {/* Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setIsProfileOpen((prev) => !prev)}
            aria-expanded={isProfileOpen}
            aria-haspopup="true"
            className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-gray-50"
          >
            <FontAwesomeIcon
              icon={faUserCircle}
              className="text-2xl text-blue-600"
            />

            <div className="hidden text-left sm:block">
              <p className="text-sm font-medium text-gray-800">
                {userDetails.first_name} {userDetails.last_name}
              </p>
              <p className="text-xs text-gray-500">
                {userDetails.role == "admin" ? "Admin" : "Employee"}
              </p>
            </div>

            <FontAwesomeIcon
              icon={faChevronDown}
              className={`hidden text-xs text-gray-400 transition-transform sm:block ${
                isProfileOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {/* Dropdown Menu */}
          {isProfileOpen && (
            <div className="absolute right-0 top-full z-50 mt-2 w-48 overflow-hidden rounded-xl border border-gray-200 bg-white py-2 shadow-lg">
              <div className="border-b border-gray-100 px-4 py-2 sm:hidden">
                <p className="text-sm font-medium text-gray-800">
                  {userDetails.first_name} {userDetails.last_name}
                </p>
                <p className="text-xs text-gray-500">
                  {userDetails.role == "admin" ? "Admin" : "Employee"}
                </p>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
              >
                <FontAwesomeIcon icon={faRightFromBracket} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default TopNavbar;
