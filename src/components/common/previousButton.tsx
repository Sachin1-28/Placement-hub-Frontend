import React from 'react';
import { ChevronsLeft, ChevronsRight, FastForward, Rewind } from 'lucide-react';
import { Button } from '../ui/button';// Import your icon library

interface PreviousButtonProps {
    onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
    text?: string; // text is optional, defaults to "Previous"
  }

const PreviousButton: React.FC<PreviousButtonProps> = ({ onClick, text = "Previous" }) => {
    return (
        <Button
            className="group flex items-center justify-between px-6 py-1.5 text-white font-bold rounded-full shadow-lg border border-gray-300 bg-gradient-to-b from-orange-400 to-orange-500 active:from-orange-500 active:to-orange-400 transition-all duration-200 relative cursor-pointer"
            onClick={onClick}
        >
            <div
                className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-1/3 bg-white rounded-full p-2 flex items-center justify-center border-2 border-orange-500 transition-transform duration-200 group-hover:scale-10"
                style={{ width: '45px', height: '45px' }}
            >
                {/* Default icon */}
                <ChevronsLeft
                    className="text-orange-500 transition-opacity duration-200 group-hover:opacity-0"
                    style={{ width: '30px', height: '30px' }}
                />
                {/* Hover icon */}
                <Rewind
                    className="text-orange-500 absolute opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                    style={{ width: '25px', height: '25px' }}
                />
            </div>
            <span className="tracking-wide uppercase ml-8">{text}</span>
        </Button>
    );
};

export default PreviousButton;



// import React from 'react';
// import { Loader2, CloudUpload, ArrowBigRightDash, ArrowBigRight, Save, SaveAll, ChevronsLeft, Rewind } from 'lucide-react'; // Keep only necessary imports
// import { Button } from '../ui/button';

// const PreviousButton = ({ loading,onClick}) => {
//     return (
//         <div className=" text-sm  md:text-base  lg:text-lg">
//             <Button
//                 onClick={onClick}
//                 type="submit"
//                 disabled={loading}
//                 className="group flex items-center justify-between px-6 py-1.5 text-white font-bold rounded-full shadow-lg border border-gray-300 bg-gradient-to-b from-orange-400 to-orange-500 active:from-orange-500 active:to-orange-400 transition-all duration-200 relative cursor-pointer"
//             >
//                 {loading ? (
//                     <>
//                         <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//                         <span className="tracking-wide uppercase">Please wait</span>
//                     </>
//                 ) : (
//                     <>
//                         <div
//                             className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-1/3 bg-white rounded-full p-2 flex items-center justify-center border-2 border-orange-500 transition-transform duration-200 group-hover:scale-10"
//                             style={{ width: '45px', height: '45px' }}
//                         >
//                             {/* Default icon */}
//                             <ChevronsLeft
//                                 className="text-orange-500 transition-opacity duration-200 group-hover:opacity-0"
//                                 style={{ width: '30px', height: '30px' }}
//                             />
//                             {/* Hover icon */}
//                             <Rewind
//                                 className="text-orange-500 absolute opacity-0 transition-opacity duration-200 group-hover:opacity-100"
//                                 style={{ width: '25px', height: '25px' }}
//                             />
//                         </div>
//                         <span className="tracking-wide uppercase ml-3">Previous</span>
//                     </>
//                 )}
//             </Button>
//         </div>
//     );
// };

// export default PreviousButton;
