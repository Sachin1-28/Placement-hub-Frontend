import React, { useState } from "react";
import {
  ChevronsLeft,
  ChevronsRight,
  FastForward,
  Rewind,
  Send,
  SendHorizontal,
  Loader,
} from "lucide-react";
import { Button } from "../ui/button";

interface MailButtonProps {
  onClick: () => Promise<void>;
  text?: string;
}


const MailButton: React.FC<MailButtonProps> = ({ onClick, text = "Send mail.." }) => {
  // State to handle the loading state of the button
  const [isLoading, setIsLoading] = useState(false);

  // Handle click function to toggle loading
  const handleClick = async () => {
    setIsLoading(true); // Set loading to true when the button is clicked
    await onClick(); // Call the onClick function passed as a prop
    setIsLoading(false); // Set loading back to false after the function completes
  };

  return (
    <Button
      className="group flex items-center justify-between w-full sm:w-auto px-6 py-1.5 text-white font-bold rounded-full shadow-lg border border-gray-300 bg-gradient-to-b from-blue-400 to-blue-500 active:from-blue-500 active:to-blue-400 transition-all duration-200 relative cursor-pointer"
      onClick={handleClick}
      disabled={isLoading} // Disable the button when loading
    >
      {isLoading ? (
        // Show loading spinner when in loading state
        <div className="flex items-center">
          <Loader
            className="animate-spin text-white"
            style={{ width: "25px", height: "25px" }}
          />
          <span className="ml-2 tracking-wide uppercase">Loading...</span>
        </div>
      ) : (
        // Original button content
        <>
          <span className="tracking-wide uppercase mr-2">{text}</span>
          <div
            className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-1/3 bg-white rounded-full p-2 flex items-center justify-center border-2 border-blue-400 transition-transform duration-200 group-hover:scale-10"
            style={{ width: "45px", height: "45px" }}
          >
            {/* Default icon */}
            <SendHorizontal
              className="text-blue-500 transition-opacity duration-200 group-hover:opacity-0"
              style={{ width: "30px", height: "30px" }}
            />
            {/* Hover icon */}
            <Send
              className="text-blue-500 absolute opacity-0 transition-opacity duration-200 group-hover:opacity-100"
              style={{ width: "25px", height: "25px" }}
            />
          </div>
        </>
      )}
    </Button>
  );
};

export default MailButton;
