import React from 'react';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '../ui/tooltip';
import { CircleHelp } from 'lucide-react';

interface HelpTooltipProps {
    content: string;
  }

const HelpTooltip: React.FC<HelpTooltipProps> = ({ content }) => {
    return (
        <TooltipProvider delayDuration={0} skipDelayDuration={0}>
            <Tooltip>
                <TooltipTrigger asChild>
                    <CircleHelp className="w-4 h-4 text-gray-500 cursor-help" />
                </TooltipTrigger>
                <TooltipContent className="p-2 rounded shadow-lg border absolute bottom-full mb-5 min-w-[400px] break-words">
                    <p>{content}</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
};

export default HelpTooltip;
