"use client"

import * as React from "react"
import { ChevronDownIcon } from "lucide-react"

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

    console.log("value at DateTimePickerComponent:", value)

    const dateObj = value ? new Date(value) : null;

    const time = dateObj
        ? dateObj.toTimeString().slice(0, 5)
        : "";

    console.log("time at datetimepicker:", time)
    console.log("date at datetimepicker:", dateObj)

    const handleDateChange = (selected?: Date) => {
        if (!selected) return;

        if (dateObj) {
            selected.setHours(dateObj.getHours(), dateObj.getMinutes(), 0, 0);
        }

        onChange(selected);
        setOpen(false);
    };

    const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!dateObj) return;

        const [h, m] = e.target.value.split(":").map(Number);
        const updated = new Date(dateObj);
        updated.setHours(h, m, 0, 0);
        onChange(updated);
    };

    return (
        <div className="flex gap-4">
            <div className="flex flex-col gap-2">
                <Label>Date</Label>
                <Popover open={open} onOpenChange={setOpen}>
                    <PopoverTrigger asChild>
                        <Button
                            variant="outline"
                            className="w-36 justify-between font-normal"
                        >
                            {dateObj ? dateObj.toLocaleDateString() : "Select date"}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                            mode="single"
                            selected={dateObj ?? undefined}
                            onSelect={handleDateChange}
                        />
                    </PopoverContent>
                </Popover>
            </div>

            <div className="flex flex-col gap-2">
                <Label>Time</Label>
                <Input
                    type="time"
                    value={time}
                    step={60}
                    onChange={handleTimeChange}
                    className="bg-background appearance-none [&::-webkit-calendar-picker-indicator]:hidden"
                />
            </div>
        </div>
    );
}


