// import React from 'react';
// import { Loader2, HardDriveDownload, CloudUpload, ChevronsLeft } from 'lucide-react'; // Make sure to import these icons

// const SubmitButton = ({ loading, isChecked, handleSubmit }) => {
//     return (
//         <div className="px-6 py-2 text-sm md:px-10 md:py-3 md:text-base lg:px-20 lg:py-3 lg:text-lg">
//             <button
//                 onClick={handleSubmit}
//                 type="submit"
//                 disabled={loading || !isChecked}
//                 className="flex items-center justify-between px-6 py-1.5 text-white font-bold rounded-full shadow-lg border border-gray-300 bg-gradient-to-b from-green-400 to-green-500 active:from-green-500 active:to-green-400 transition-all duration-200 relative cursor-pointer"
//             >
//                 {loading ? (
//                     <>
//                         <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//                         <span className="tracking-wide uppercase">Please wait</span>
//                     </>
//                 ) : (
//                     <>

//                         <div
//                             className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-1/3 bg-white rounded-full p-2 flex items-center justify-center border-2 border-green-500"
//                             style={{ width: '45px', height: '45px' }}
//                         >
//                             <CloudUpload className="text-green-500" style={{ width: '30px', height: '30px' }} />
//                         </div>
//                         <span className="tracking-wide uppercase ml-3">Submit</span>
//                     </>
//                 )}
//             </button>



//         </div>
//     );
// };

// export default SubmitButton;



import React from 'react';
import { Loader2, CloudUpload, ArrowBigRightDash, ArrowBigRight, Save, SaveAll } from 'lucide-react'; // Keep only necessary imports
import { Button } from '../ui/button';


interface SubmitButtonProps {
    loading: boolean;
    handleSubmit: () => void;
  }

const SubmitButton: React.FC<SubmitButtonProps> = ({ loading,handleSubmit}) => {
    return (
        <div className=" text-sm  md:text-base  lg:text-lg">
            <Button
                onClick={handleSubmit}
                type="submit"
                disabled={loading}
                className="group flex items-center justify-between px-6 py-1.5 text-white font-bold rounded-full shadow-lg border border-gray-300 bg-gradient-to-b from-green-400 to-green-500 active:from-green-500 active:to-green-400 transition-all duration-200 relative cursor-pointer"
            >
                {loading ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        <span className="tracking-wide uppercase">Please wait</span>
                    </>
                ) : (
                    <>
                        <div
                            className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-1/3 bg-white rounded-full p-2 flex items-center justify-center border-2 border-green-500 transition-transform duration-200 group-hover:scale-10"
                            style={{ width: '45px', height: '45px' }}
                        >
                            {/* Default icon */}
                            <Save
                                className="text-green-500 transition-opacity duration-200 group-hover:opacity-0"
                                style={{ width: '30px', height: '30px' }}
                            />
                            {/* Hover icon */}
                            <SaveAll
                                className="text-green-500 absolute opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                                style={{ width: '25px', height: '25px' }}
                            />
                        </div>
                        <span className="tracking-wide uppercase ml-3">Submit</span>
                    </>
                )}
            </Button>
        </div>
    );
};

export default SubmitButton;
