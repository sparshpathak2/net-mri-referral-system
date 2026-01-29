"use client";

import * as React from "react";
import { type DateRange } from "react-day-picker";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";

export function CalendarRangeComponent({
    value,
    onApply,
}: {
    value?: DateRange;
    onApply?: (range: DateRange | undefined) => void;
}) {
    const [open, setOpen] = React.useState(false);

    // Local state for temporary selection inside the popover
    const [tempRange, setTempRange] = React.useState<DateRange | undefined>(value);

    // Sync local state whenever parent value changes
    React.useEffect(() => {
        setTempRange(value);
    }, [value]);

    const handleApply = () => {
        onApply?.(tempRange); // apply selected range
        setOpen(false);
    };

    const handleClear = () => {
        setTempRange(undefined);
        onApply?.(undefined);
        setOpen(false);
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    className="flex items-center justify-between rounded-full"
                    size="sm"
                >
                    <div className="flex items-center gap-2">
                        <CalendarIcon className="h-4 w-4" />
                        {value?.from ? (
                            value.to ? (
                                <span>
                                    {format(value.from, "MMM d, yyyy")} -{" "}
                                    {format(value.to, "MMM d, yyyy")}
                                </span>
                            ) : (
                                <span>{format(value.from, "MMM d, yyyy")}</span>
                            )
                        ) : (
                            <span>Filter by Date</span>
                        )}
                    </div>
                </Button>
            </PopoverTrigger>

            <PopoverContent
                side="top"
                align="start"
                sideOffset={8}
                avoidCollisions
                collisionPadding={12}
                className="w-auto p-4 max-h-[60vh] overflow-y-auto"
            >
                <div className="flex flex-col gap-4">
                    <Calendar
                        mode="range"
                        numberOfMonths={2}
                        selected={tempRange} // local selection
                        onSelect={setTempRange}
                        className="rounded-lg border"
                    />
                    <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={handleClear}>
                            Clear
                        </Button>
                        <Button size="sm" onClick={handleApply}>
                            Apply
                        </Button>
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
}
