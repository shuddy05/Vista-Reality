import React from "react";

export const PropertyCardSkeleton = () => (
  <div className="rounded-[14px] border border-gray-200 bg-white shadow-sm overflow-hidden flex flex-col h-full animate-pulse">
    <div className="h-56 sm:h-64 bg-gray-200" />
    <div className="p-4 sm:p-5 flex flex-col justify-between flex-1 gap-4">
      <div className="space-y-3">
        <div className="h-5 bg-gray-200 rounded-md w-3/4" />
        <div className="h-4 bg-gray-200 rounded-md w-1/2" />
        <div className="flex gap-5 pt-1">
          <div className="h-4 bg-gray-200 rounded-md w-16" />
          <div className="h-4 bg-gray-200 rounded-md w-16" />
        </div>
      </div>
      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <div className="h-9 bg-gray-200 rounded-lg w-24" />
        <div className="h-7 bg-gray-200 rounded-md w-28" />
      </div>
    </div>
  </div>
);

export const PropertyGridSkeleton = ({ count = 6 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
    {Array.from({ length: count }).map((_, i) => (
      <PropertyCardSkeleton key={i} />
    ))}
  </div>
);

const Loading = () => {
  return (
    <div className="bg-surface-warm min-h-screen animate-pulse">
      <div className="layout flex items-center justify-between py-5">
        <div className="h-7 w-32 bg-gray-300/70 rounded-md" />
        <div className="hidden lg:flex gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-4 w-16 bg-gray-300/70 rounded-md" />
          ))}
        </div>
        <div className="h-9 w-28 bg-gray-300/70 rounded-xl" />
      </div>

      <div className="layout grid lg:grid-cols-2 gap-12 items-center mt-10">
        <div className="flex flex-col gap-4">
          <div className="h-10 w-3/4 bg-gray-300/70 rounded-md" />
          <div className="h-10 w-2/4 bg-gray-300/70 rounded-md" />
          <div className="h-4 w-5/6 bg-gray-300/70 rounded-md mt-2" />
          <div className="h-4 w-3/5 bg-gray-300/70 rounded-md" />
          <div className="h-12 w-44 bg-gray-300/70 rounded-xl mt-4" />
        </div>
        <div className="h-80 w-full bg-gray-300/70 rounded-3xl" />
      </div>
    </div>
  );
};

export default Loading;
