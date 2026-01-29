"use client"

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Checkbox } from "@/components/ui/checkbox"
import {
    IconCalendarStats,
    IconCircleFilled,
    IconFilter,
    IconFilter2,
    IconPointFilled,
    IconSwipeRight,
    IconTarget,
    IconUserStar,
    IconX,
} from "@tabler/icons-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"

type Filters = {
    status?: string[];
    category?: string[];
    source?: string[];
    owner?: string[];
    dateRange?: {
        from: Date | null;
        to: Date | null;
    };
};

interface TableFilterComponentProps {
    // trigger: React.ReactNode
    // onFilterSelect: (filterName: string) => void
    onFilterSelect: () => void
    activeFilters?: string[]
    activeFilterValues: Filters
}

export function TableFilterComponent2({
    // trigger,
    onFilterSelect,
    activeFilters = [],
    activeFilterValues
}: TableFilterComponentProps) {
    const filters = [
        { name: "Status", icon: <IconTarget size={18} /> },
        { name: "Category", icon: <IconFilter size={18} /> },
        { name: "Source", icon: <IconSwipeRight size={18} /> },
        // { name: "Owner", icon: <IconUserStar size={18} /> },
        // { name: "Date range", icon: <IconCalendarStats size={18} /> },
    ]

    const [selectedFilters, setSelectedFilters] = useState<string[]>(activeFilters)
    const [hovered, setHovered] = useState(false)

    console.log("activeFilterValues at TableFilterComponent2:", activeFilterValues)

    const hasActiveFilters = Object.values(activeFilterValues).some((value) => {
        if (!value) return false

        // array-based filters (status, category, source, owner)
        if (Array.isArray(value)) {
            return value.length > 0
        }

        // dateRange
        if (typeof value === "object") {
            return Boolean(value.from || value.to)
        }

        return false
    })


    // const handleCheckboxChange = (filterName: string) => {
    //     const updated = selectedFilters.includes(filterName)
    //         ? selectedFilters.filter((f) => f !== filterName)
    //         : [...selectedFilters, filterName]

    //     setSelectedFilters(updated)
    //     onFilterSelect(filterName)
    // }

    // // ✅ Clears all selected filters
    // const clearAllFilters = () => {
    //     setSelectedFilters([])
    //     // Optionally inform parent if needed
    //     filters.forEach((f) => onFilterSelect(f.name))
    // }

    return (
        <>
            <Button
                size="sm"
                variant="outline"
                className={`rounded-full w-fit ${selectedFilters.length > 0 ? "!pr-1 !pl-2" : "!px-2"}`}
                onClick={onFilterSelect}
            >
                <IconFilter2 />
                Filter
                {/* {selectedFilters.length > 0 ? <div className="flex w-5 h-5 items-center justify-center rounded-full bg-blue-600 text-white">
                    {selectedFilters.length}
                </div> : ""} */}

                {hasActiveFilters && (
                    <IconCircleFilled size={4} className="text-sky-600 h-2 w-2" />
                )}
            </Button>
        </>
    )
}
