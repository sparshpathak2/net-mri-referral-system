"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"

interface Props {
    value?: Date
    onChange: (date: Date) => void
}

export function DateTimePickerComponent({ value, onChange }: Props) {
    const [open, setOpen] = React.useState(false);

    // Store the current date/time in state to make it stable
    const [currentDateTime, setCurrentDateTime] = React.useState<Date>(() => value || new Date());

    // Update currentDateTime when value changes from parent
    React.useEffect(() => {
        if (value) {
            setCurrentDateTime(value);
        }
    }, [value]);

    const [month, setMonth] = React.useState<Date | undefined>(currentDateTime);

    // Extract time from the stable currentDateTime state
    const hours = currentDateTime.getHours();
    const minutes = currentDateTime.getMinutes();
    const timeString = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;

    // console.log("Current DateTime:", currentDateTime);
    // console.log("Hours:", hours, "Minutes:", minutes);
    // console.log("Time String:", timeString);

    const handleSelect = (date: Date | undefined) => {
        // console.log("=== handleSelect CALLED ===");
        // console.log("Selected date:", date);

        if (!date) return;

        // Use the current time from state
        const combined = new Date(
            date.getFullYear(),
            date.getMonth(),
            date.getDate(),
            currentDateTime.getHours(),
            currentDateTime.getMinutes(),
            0,
            0
        );

        // console.log("Combined datetime:", combined);
        setCurrentDateTime(combined); // Update local state
        onChange(combined); // Notify parent
        setOpen(false);
    };

    const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const [h, m] = e.target.value.split(":").map(Number);
        const combined = new Date(currentDateTime);
        combined.setHours(h, m, 0, 0);

        // console.log("Time changed:", combined);
        setCurrentDateTime(combined); // Update local state
        onChange(combined); // Notify parent
    };

    return (
        <div className="flex gap-4">
            <div className="flex flex-col gap-2">
                <Label>Date</Label>
                <Popover open={open} onOpenChange={setOpen} modal={true}>
                    <PopoverTrigger asChild>
                        <Button
                            type="button"
                            variant="outline"
                            className="w-36 justify-between font-normal"
                            onClick={(e) => {
                                e.stopPropagation();
                            }}
                        >
                            {currentDateTime.toLocaleDateString()}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent
                        className="w-auto p-0 z-[100]"
                        align="start"
                        side="bottom"
                        sideOffset={4}
                        onOpenAutoFocus={(e) => e.preventDefault()}
                        onCloseAutoFocus={(e) => e.preventDefault()}
                        onEscapeKeyDown={(e) => e.preventDefault()}
                        onPointerDownOutside={(e) => {
                            const target = e.target as HTMLElement;
                            if (!target.closest('[role="dialog"]')) {
                                e.preventDefault();
                            }
                        }}
                        onInteractOutside={(e) => {
                            const target = e.target as HTMLElement;
                            if (target.closest('[role="dialog"]')) {
                                e.preventDefault();
                            }
                        }}
                    >
                        <Calendar
                            mode="single"
                            selected={currentDateTime}
                            month={month}
                            onMonthChange={setMonth}
                            onSelect={handleSelect}
                        />
                    </PopoverContent>
                </Popover>
            </div>

            <div className="flex flex-col gap-2">
                <Label>Time</Label>
                <Input
                    type="time"
                    value={timeString}
                    step={60}
                    onChange={handleTimeChange}
                    className="bg-background appearance-none [&::-webkit-calendar-picker-indicator]:hidden"
                />
            </div>
        </div>
    );
}