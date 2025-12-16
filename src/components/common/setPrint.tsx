import React from 'react';
import { LayoutPanelTop, LayoutTemplate, Loader2, Printer, PrinterIcon } from 'lucide-react'; // Keep only necessary imports
import { Button } from '../ui/button';
// import { PrinterIcon } from 'lucide-react';

interface SetPrintButtonProps {
    loading: boolean;
    handlePrint: () => void;
  }

const SetPrintButton: React.FC<SetPrintButtonProps> = ({ loading, handlePrint }) => {
    return (
        <div className=" text-sm  md:text-base  lg:text-lg">
            <Button
                onClick={handlePrint}
                type="button"
                disabled={loading}
                className="group flex items-center justify-between px-6 py-1.5 text-white font-bold rounded-full shadow-lg border border-gray-300 bg-gradient-to-b from-purple-400 to-purple-500 active:from-purple-500 active:to-purple-400 transition-all duration-200 relative cursor-pointer"
            >
                {loading ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        <span className="tracking-wide uppercase">Printing</span>
                    </>
                ) : (
                    <>
                        <div
                            className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-1/3 bg-white rounded-full p-2 flex items-center justify-center border-2 border-purple-500 transition-transform duration-200 group-hover:scale-10"
                            style={{ width: '45px', height: '45px' }}
                        >
                            {/* Default icon */}
                            {/* <Printer */}
                            <LayoutTemplate

                                className="text-purple-500 transition-opacity duration-200 group-hover:opacity-0"
                                style={{ width: '30px', height: '30px' }}
                            />
                            {/* Hover icon */}
                            {/* <Printer */}
                            <LayoutPanelTop
                                className="text-purple-500 absolute opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                                style={{ width: '30px', height: '30px' }}
                            />
                        </div>
                        <span className="tracking-wide uppercase ml-3">Print Templete</span>
                    </>
                )}
            </Button>
        </div>
    );
};

export default SetPrintButton;
