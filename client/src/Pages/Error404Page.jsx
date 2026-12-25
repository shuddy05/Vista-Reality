import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { RiArrowGoBackFill } from "react-icons/ri";
import { IoHome } from "react-icons/io5";

const Error404 = () => {
  const navigate = useNavigate();

  return (
    <main className="bg-surface-warm text-brand min-h-screen flex justify-center items-center px-4">
      <div className="text-center">
        <h1 className="text-5xl md:text-8xl font-black mb-2">OOOps!!</h1>
        <h2 className="text-xl md:text-3xl font-semibold mb-6 text-gray-800">
          404 - Page Not Found
        </h2>
        <p className="text-gray-500 mb-8 max-w-sm mx-auto text-sm md:text-base">
          The page you are looking for might have been removed, had its name
          changed, or is temporarily unavailable.
        </p>
        <div className="flex gap-4 justify-center items-center flex-wrap">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="bg-brand hover:bg-brand-hover text-white px-5 py-3 rounded-xl cursor-pointer flex items-center justify-center gap-2 shadow-md font-medium text-sm sm:text-base transition-colors"
          >
            <RiArrowGoBackFill />
            Back
          </button>

          <Link
            to="/"
            className="bg-white border border-brand text-brand hover:bg-brand-soft px-5 py-3 rounded-xl flex items-center justify-center gap-2 shadow-sm font-medium text-sm sm:text-base transition-colors"
          >
            <IoHome />
            Go to Homepage
          </Link>
        </div>
      </div>
    </main>
  );
};

export default Error404;
