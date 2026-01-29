"use client"

import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent } from "@/components/ui/dropdown-menu"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"

interface FilterOption {
    value: string
    label: string
}

interface FilterDropdownProps {
    label: string
    filterKey: string
    options: FilterOption[]
    // options: MRIRequestStatusOption[]
    selectedValues: string[]
    onChange: (newFilters: Record<string, string[]>) => void
}

export function FilterDropdownComponent({
    label,
    filterKey,
    options,
    selectedValues,
    onChange,
}: FilterDropdownProps) {
    const handleCheckboxChange = (value: string) => {
        const updated = selectedValues.includes(value)
            ? selectedValues.filter((v) => v !== value)
            : [...selectedValues, value]

        onChange({ [filterKey]: updated })
    }

    console.log("options at FilterDropdownComponent:", options)

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    size="sm"
                    variant="outline"
                    className={`rounded-full w-fit ${selectedValues.length > 0 ? "pr-1 pl-2" : "px-2"}`}
                // className={`group relative rounded-full w-fit ${selectedValues.length > 0 ? "pr-1 pl-2" : "px-2"
                //     }`}
                >
                    {label}

                    {selectedValues.length > 0 ? <div className="flex w-5 h-5 items-center justify-center rounded-full bg-sky-600 text-white">
                        {selectedValues.length}
                    </div> : ""}

                    {/* {selectedValues.length > 0 && (
                        <div className="relative ml-1 h-5 w-5 rounded-full bg-sky-600 text-white text-xs flex items-center justify-center group">
                            
                            <span className="group-hover:hidden">
                                {selectedValues.length}
                            </span>

                            <span
                                onClick={clearFilter}
                                className="hidden group-hover:flex absolute inset-0 items-center justify-center rounded-full hover:bg-sky-700"
                            >
                                <IconX size={12} />
                            </span>
                        </div>
                    )} */}
                </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
                side="bottom"
                align="start"
                sideOffset={6}
                className="p-1 w-48"
            >
                {options?.map(option => {
                    const checked = selectedValues?.includes(option?.value)

                    return (
                        <div
                            key={option?.value}
                            onClick={() => handleCheckboxChange(option?.value)}
                            className="flex items-center gap-2 px-2 py-1 rounded-md hover:bg-accent cursor-pointer"
                        >
                            <Checkbox
                                checked={checked}
                                onCheckedChange={() =>
                                    handleCheckboxChange(option?.value)
                                }
                                onClick={e => e.stopPropagation()}
                            />
                            <span className="text-sm">{option?.label}</span>
                        </div>
                    )
                })}
            </DropdownMenuContent>
        </DropdownMenu >
    )
}
