import React from 'react';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '../ui/tooltip';
import { CircleAlert, CircleHelp, OctagonAlert } from 'lucide-react';

interface RequiredTooltipProps {
    content: string;
  }

const RequiredTooltip: React.FC<RequiredTooltipProps> = ({ content }) => {
    return (
        <TooltipProvider delayDuration={0} skipDelayDuration={0}>
            <Tooltip>
                <TooltipTrigger asChild>
                    <OctagonAlert className="w-4 h-4 text-red-500 cursor-help" />
                </TooltipTrigger>
                <TooltipContent className="p-2 rounded shadow-lg border absolute bottom-full mb-5 max-w-[400px] break-words">
                    <p>{content}</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
};

export default RequiredTooltip;
