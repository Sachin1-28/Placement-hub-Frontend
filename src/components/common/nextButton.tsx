import React from 'react';
import { ChevronsLeft, ChevronsRight, FastForward, Rewind } from 'lucide-react';
import { Button } from '../ui/button';


interface NextButtonProps {
    onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
    text?: string; // text is optional, defaults to "Previous"
  }


const NextButton: React.FC<NextButtonProps> = ({ onClick, text = "Next" }) => {
    return (
        <Button
            className="group flex items-center justify-between px-6 py-1.5 text-white font-bold rounded-full shadow-lg border border-gray-300 bg-gradient-to-b from-green-400 to-green-500 active:from-green-500 active:to-green-400 transition-all duration-200 relative cursor-pointer"
            onClick={onClick}
        >
            <>
                <span className="tracking-wide uppercase mr-8">{text}</span>
                <div
                    className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-1/3 bg-white rounded-full p-2 flex items-center justify-center border-2 border-green-400 transition-transform duration-200 group-hover:scale-10"
                    style={{ width: '45px', height: '45px' }}
                >
                    {/* <ChevronsRight className="text-green-500" style={{ width: '30px', height: '30px' }} /> */}
                    {/* Default icon */}
                    <ChevronsRight
                        className="text-green-500 transition-opacity duration-200 group-hover:opacity-0"
                        style={{ width: '30px', height: '30px' }}
                    />
                    {/* Hover icon */}
                    <FastForward
                        className="text-green-500 absolute opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                        style={{ width: '25px', height: '25px' }}
                    />
                </div>

                
            </>
        </Button>
    );
};

export default NextButton;