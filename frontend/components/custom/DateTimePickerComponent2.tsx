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
    onChange?: (date: Date) => void
}

export function DateTimePickerComponent({ value, onChange }: Props) {
    const [open, setOpen] = React.useState(false)

    const date = value
    const time = value
        ? value.toTimeString().slice(0, 5)
        : ""

    const handleDateChange = (selectedDate?: Date) => {
        if (!selectedDate) return

        const finalDate = value ? new Date(value) : new Date()
        finalDate.setFullYear(
            selectedDate.getFullYear(),
            selectedDate.getMonth(),
            selectedDate.getDate()
        )

        onChange?.(finalDate)
        setOpen(false)
    }

    const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!value) return

        const [hours, minutes] = e.target.value.split(":")
        const updated = new Date(value)

        updated.setHours(Number(hours))
        updated.setMinutes(Number(minutes))
        updated.setSeconds(0)

        onChange?.(updated)
    }

    return (
        <div className="flex gap-4">
            {/* Date */}
            <div className="flex flex-col gap-2">
                <Label>Date</Label>
                <Popover open={open} onOpenChange={setOpen}>
                    <PopoverTrigger asChild>
                        <Button
                            variant="outline"
                            className="w-[150px] justify-between font-normal"
                        >
                            {date ? date.toLocaleDateString() : "Select date"}
                            <ChevronDownIcon />
                        </Button>
                    </PopoverTrigger>

                    <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                            mode="single"
                            selected={date}
                            onSelect={handleDateChange}
                            captionLayout="dropdown"
                        />
                    </PopoverContent>
                </Popover>
            </div>

            {/* Time */}
            <div className="flex flex-col gap-2">
                <Label>Time</Label>
                <Input
                    type="time"
                    value={time}
                    onChange={handleTimeChange}
                    className="bg-background appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                />
            </div>
        </div>
    )
}
