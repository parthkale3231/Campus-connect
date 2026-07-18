import React from 'react';
import { Check, Circle } from 'lucide-react';
import { cn } from '../../lib/utils';

const Timeline = ({ items = [] }) => {
    return (
        <div className="relative">
            {items.map((item, index) => {
                const isCompleted = item.status === 'completed';
                const isInProgress = item.status === 'in-progress';
                const isRejected = item.status === 'rejected';
                const isLast = index === items.length - 1;

                return (
                    <div key={index} className="relative flex gap-4 pb-8">
                        {/* Timeline Line */}
                        {!isLast && (
                            <div className={cn(
                                "absolute left-4 top-8 w-0.5 h-full",
                                isCompleted ? "bg-green-500" : "bg-gray-200"
                            )} />
                        )}

                        {/* Icon */}
                        <div className={cn(
                            "relative z-10 flex items-center justify-center w-8 h-8 rounded-full border-2",
                            isCompleted && "bg-green-500 border-green-500",
                            isInProgress && "bg-blue-500 border-blue-500",
                            isRejected && "bg-red-500 border-red-500",
                            !isCompleted && !isInProgress && !isRejected && "bg-white border-gray-300"
                        )}>
                            {isCompleted && <Check className="w-4 h-4 text-white" />}
                            {isInProgress && <Circle className="w-3 h-3 text-white fill-white" />}
                            {!isCompleted && !isInProgress && <Circle className="w-2 h-2 text-gray-400" />}
                        </div>

                        {/* Content */}
                        <div className="flex-1 pt-0.5">
                            <p className={cn(
                                "font-medium",
                                (isCompleted || isInProgress) ? "text-gray-900" : "text-gray-500"
                            )}>
                                {item.stage}
                            </p>
                            {item.date && (
                                <p className="text-sm text-gray-500 mt-0.5">{item.date}</p>
                            )}
                            {item.description && (
                                <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default Timeline;
