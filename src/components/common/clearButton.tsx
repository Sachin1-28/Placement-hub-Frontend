import React from "react";
import { Loader2, XCircle, RefreshCw } from "lucide-react"; // Use appropriate icons
import { Button } from "../ui/button";
interface ClearAllButtonProps {
  loading: boolean; // Change to boolean since loading usually represents a loading state
  handleClearAll: () => void; // Define the type of the function
}

const ClearAllButton: React.FC<ClearAllButtonProps> = ({
  loading,
  handleClearAll,
}) => {
  return (
    <div className="text-sm md:text-base lg:text-lg">
      <Button
        onClick={handleClearAll}
        type="button"
        disabled={loading}
        className="group flex items-center justify-between px-6 py-1.5 text-white font-bold rounded-full shadow-lg border border-gray-300 bg-gradient-to-b from-red-400 to-red-500 active:from-red-500 active:to-red-400 transition-all duration-200 relative cursor-pointer"
      >
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            <span className="tracking-wide uppercase">Please wait</span>
          </>
        ) : (
          <>
            <div
              className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-1/3 bg-white rounded-full p-2 flex items-center justify-center border-2 border-red-500 transition-transform duration-200 group-hover:scale-10"
              style={{ width: "45px", height: "45px" }}
            >
              {/* Default icon */}
              <XCircle
                className="text-red-500 transition-opacity duration-200 group-hover:opacity-0"
                style={{ width: "30px", height: "30px" }}
              />
              {/* Hover icon */}
              <RefreshCw
                className="text-red-500 absolute opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                style={{ width: "25px", height: "25px" }}
              />
            </div>
            <span className="tracking-wide uppercase ml-3">Clear All</span>
          </>
        )}
      </Button>
    </div>
  );
};

export default ClearAllButton;
