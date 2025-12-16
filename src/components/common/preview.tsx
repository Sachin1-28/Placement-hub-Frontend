import React from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PreviewButtonProps {
    loading: boolean;
    handlePreview: () => void;
  }

const PreviewButton: React.FC<PreviewButtonProps> = ({ loading, handlePreview }) => {
    return (
        <div className="text-sm md:text-base lg:text-lg">
            <Button
                onClick={handlePreview}
                type="button"
                disabled={loading}
                className="group flex items-center justify-between px-6 py-1.5 text-white font-bold rounded-full shadow-lg border border-gray-300 bg-gradient-to-b from-green-400 to-green-500 active:from-green-500 active:to-green-400 transition-all duration-200 relative cursor-pointer"
            >
                {loading ? (
                    <>
                        <span className="tracking-wide uppercase">Preview</span>
                    </>
                ) : (
                    <>
                        <div
                            // className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-1/3 bg-white rounded-full p-2 flex items-center justify-center border-2 border-green-500 transition-transform duration-200 group-hover:scale-110"
                            className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-1/3 bg-white rounded-full p-2 flex items-center justify-center border-2 border-green-500 transition-transform duration-200 group-hover:scale-10"

                            style={{ width: '45px', height: '45px' }}
                        >
                            {/* Default icon */}
                            <Eye
                                className="text-green-500 transition-opacity duration-200 group-hover:opacity-0"
                                style={{ width: '30px', height: '30px' }}
                            />
                            {/* Hover icon */}
                            <Eye
                                className="text-green-500 absolute opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                                style={{ width: '30px', height: '30px' }}
                            />
                        </div>
                        <span className="tracking-wide uppercase ml-3">Preview</span>
                    </>
                )}
            </Button>
        </div>
    );
};

export default PreviewButton;