'use client'

import { leadCategoryColors, leadStatusColors, MRI_REQUEST_STATUS_LABELS } from "@/app/constants/constants"
import { DataTable } from "@/components/custom/DataTable"
import { FilterDropdownComponent } from "@/components/custom/FilterDropdownComponent"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { getMriRequests, getLeadSources, getMriRequestStatuses } from "@/features/mri-requests/api/mri-request"
import { renderCategoryIcon } from "@/lib/utils"
import { useQuery } from "@tanstack/react-query"
import { ColumnDef } from "@tanstack/react-table"
import { TableFilterComponent } from "@/components/custom/TableFilterComponent"
import { CalendarRangeComponent } from "@/components/custom/CalendarRangeComponent2"
import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { IconCircleFilled, IconDotsVertical, IconPlus, IconUpload } from "@tabler/icons-react"
import { BulkUploadComponent } from "@/components/custom/BulkUploadComponent"
// import { AddMriRequestComponent } from "@/components/custom/AddMriRequestComponent"
// import { AddMriRequestComponent } from "@/components/custom/AddMriRequestComponent2"
import { AddMriRequestComponent } from "@/components/custom/AddMriRequestComponent3"
import { mriRequestsColumns } from "./columns"
import { TableFilterComponent2 } from "@/components/custom/TableFilterComponent2"
import { MRIRequestStatus, MRIRequestStatusOption } from "@/lib/types"
import { AddQuickMriRequestComponent } from "@/components/custom/AddQuickMriRequestComponent"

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

export default function Page() {
    const [filters, setFilters] = useState<Filters>({})
    // const [filtersActive, setFiltersActive] = useState<string[]>([])
    const [filtersActive, setFiltersActive] = useState(false)
    const [openUploadModal, setOpenUploadModal] = useState(false)
    const [openAddLeadModal, setOpenAddLeadModal] = useState(false)
    const [openQuickMriRequestModal, setOpenQuickMriRequestModal] = useState(false)
    // const [isOwnerModalOpen, setOwnerModalOpen] = useState(false)
    // const [isStatusModalOpen, setStatusModalOpen] = useState(false)
    // const [isFilterModalOpen, setFilterModalOpen] = useState(false)
    const [globalSearch, setGlobalSearch] = useState("");
    const [activeTab, setActiveTab] = useState<"all_requests" | "appointments" | "pending">(
        "all_requests"
    )
    const [showMobileFilters, setShowMobileFilters] = useState(false)


    const {
        data: mriRequestsData,
        isLoading: isMriRequestsLoading,
        isError: isMriRequestsError,
        refetch: refetchMriRequests,
    } = useQuery({
        queryKey: ["mriRequests"], // 🧩 include filters in query key for auto refetch
        // queryFn: () => getLeadsWithFilters(filters), // ✅ pass filters to API
        queryFn: () => getMriRequests(), // ✅ pass filters to API
        // enabled: isLoaded, // ✅ wait for filters to load from localStorage
        // enabled: true,
    });

    const mriRequests = mriRequestsData?.data || []

    const {
        // data: mriRequestStatusesResponse,
        data: mriRequestStatuses,
        isLoading: mriRequestStatusesLoading,
        error: mriRequestStatusesError,
    } = useQuery<{ data: MRIRequestStatusOption[] }, Error>({
        queryKey: ['mriRequestStatuses'],
        // queryFn: () => getMriRequestStatuses(),
        queryFn: async () => {
            const res = await getMriRequestStatuses()
            return res.data // 🔥 return the array itself
        },
    })

    const statusOptions = React.useMemo(() => {
        if (!Array.isArray(mriRequestStatuses)) return []

        return mriRequestStatuses.map((status) => ({
            value: status.value, // or status.name (see note below)
            label:
                MRI_REQUEST_STATUS_LABELS[
                status.value as keyof typeof MRI_REQUEST_STATUS_LABELS
                ] ?? status.label ?? status.value,
        }))
    }, [mriRequestStatuses])


    // const mriRequestStatuses = mriRequestStatusesResponse?.data || []

    // console.log("mriRequestStatuses at mri-requests:", mriRequestStatuses)

    // const {
    //     data: leadSources,
    //     isLoading: isLeadSourcesLoading,
    //     isError: isLeadSourcesError,
    //     refetch: refetchLeadSources,
    // } = useQuery({
    //     queryKey: ["leadSources"],
    //     queryFn: getLeadSources,
    // });


    const filteredData = React.useMemo(() => {
        if (!Array.isArray(mriRequests)) return [];

        let results = mriRequests;

        // ✅ Filter by Status
        const statusFilters = filters.status;

        if (statusFilters && statusFilters.length > 0) {
            results = results.filter((mriRequest) => {
                const statusValue =
                    typeof mriRequest.status === "object"
                        ? mriRequest.status.value ?? mriRequest.status.code
                        : mriRequest.status;

                return statusFilters.includes(statusValue);
            });
        }


        // ✅ Filter by Category (Hot / Warm / Cold)
        if (filters.category?.length) {
            results = results.filter((lead) => {
                const leadCategory =
                    typeof lead.category === "object"
                        ? lead.category.name
                        : lead.category || "";

                return filters?.category?.includes(leadCategory);
            });
        }

        // ✅ Filter by Source (null-safe)
        if (filters.source?.length) {
            results = results.filter((lead) =>
                filters?.source?.includes(lead.source || "Unknown")
            );
        }

        // ✅ Filter by Owner
        if (filters.owner?.length) {
            results = results.filter((lead) =>
                filters?.owner?.includes(lead.assignedToName || "")
            );
        }

        // ✅ Filter by Date Range
        if (filters.dateRange?.from || filters.dateRange?.to) {
            const from = filters.dateRange.from
                ? new Date(filters.dateRange.from).setHours(0, 0, 0, 0)
                : null;

            const to = filters.dateRange.to
                ? new Date(filters.dateRange.to).setHours(23, 59, 59, 999)
                : null;

            results = results.filter((lead) => {
                const created = new Date(lead.createdAt).getTime();

                if (from && created < from) return false;
                if (to && created > to) return false;
                return true;
            });
        }


        return results;
    }, [mriRequests, filters, filtersActive]);

    const hasActiveFilters = React.useMemo(() => {
        return Object.values(filters).some(value => {
            if (Array.isArray(value)) return value.length > 0
            if (typeof value === "object" && value !== null) {
                return Boolean(value.from || value.to)
            }
            return false
        })
    }, [filters])

    const allRequestsData = React.useMemo(() => {
        return filteredData.filter((mriRequest) => {
            const statusValue =
                typeof mriRequest.status === "object"
                    ? mriRequest.status.value
                    : mriRequest.status;

            return statusValue !== "REQUEST_PENDING";
        });
    }, [filteredData]);


    const pendingData = React.useMemo(() => {
        return filteredData.filter((mriRequest) => {
            return mriRequest.status?.value === "REQUEST_PENDING";
        });
    }, [filteredData]);



    // const leadGlobalFilterFn = (
    //     row: any,
    //     columnId: string,
    //     filterValue: string
    // ) => {
    //     if (!filterValue) return true;

    //     const search = String(filterValue).toLowerCase();
    //     const mriRequest = row.original;

    //     // const searchable = [
    //     //     lead.id || "",
    //     //     lead.email || "",
    //     //     lead.phone || lead.mobile || "",
    //     //     lead.name || "",
    //     // ]
    //     const searchable = [
    //         mriRequest.id || "",
    //         mriRequest?.email || "",
    //         mriRequest?.phone || mriRequest?.mobile || "",
    //         mriRequest?.name || "",
    //     ]
    //         .join(" ")
    //         .toLowerCase();

    //     return searchable.includes(search);
    // };

    // const leadGlobalFilterFn = (row: any, columnId: string, filterValue: string) => {
    //     if (!filterValue) return true;

    //     const search = String(filterValue).toLowerCase();
    //     const mriRequest = row.original;

    //     // Only search by Patient Name, Patient UHID, or Phone
    //     const searchable = [
    //         mriRequest?.name || "",       // Patient Name
    //         mriRequest?.uhid || "",       // Patient UHID
    //         mriRequest?.phone || "",      // Phone
    //     ]
    //         .join(" ")
    //         .toLowerCase();

    //     return searchable.includes(search);
    // };

    const leadGlobalFilterFn = (row: any, columnId: string, filterValue: string) => {
        const search = String(filterValue).toLowerCase().trim();
        if (!search) return true;

        const mriRequest = row.original; // Use row.original to get your data object

        // Extract values safely
        const name = String(mriRequest?.name || "").toLowerCase();
        const uhid = String(mriRequest?.uhid || "").toLowerCase();
        const phone = String(mriRequest?.phone || "").toLowerCase();

        // Return true if any field matches the search string
        return name.includes(search) ||
            uhid.includes(search) ||
            phone.includes(search);
    };


    const handleFilterChange = (newFilter: Record<string, any>) => {
        setFilters((prev) => ({ ...prev, ...newFilter }))
    }

    // const handleFilterSelect = (filterName: string) => {
    //     setFiltersActive((prev) =>
    //         prev.includes(filterName)
    //             ? prev.filter((f) => f !== filterName) // toggle off if already active
    //             : [...prev, filterName] // add if not active
    //     )
    // }

    const handleFilterSelect = () => {
        setFiltersActive(prev => !prev);
        console.log("areFiltersActive:", filtersActive)
    };

    const clearAllFilters = () => setFilters({})

    // 2️⃣ Tab click handler
    const handleTabClick = (tab: typeof activeTab) => {
        setActiveTab(tab)
    }


    return (
        <div className="flex flex-1 flex-col gap-2">

            {/* 🔥 Sticky top section */}
            <div className="sticky top-0 z-50 bg-white flex flex-col gap-2 border-b">
                {/* Tabs */}
                {/* <div className="flex border-b px-2"> */}
                <div className="border-b">
                    <div className="flex overflow-x-auto whitespace-nowrap px-2 no-scrollbar">
                        <div
                            className={`flex items-center gap-2 text-sm sm:text-[15px] font-semibold p-2 cursor-pointer border-b-2 
                                ${activeTab === "all_requests"
                                    ? "border-sky-600 text-sky-600"
                                    : "border-transparent text-neutral-500"
                                }`}
                            onClick={() => handleTabClick("all_requests")}
                        >
                            All Requests
                        </div>

                        {/* <div
                            className={`text-sm sm:text-[15px] font-semibold p-2 cursor-pointer border-b-2 text-neutral-500 ${activeTab === "appointments" ? "border-sky-600" : "border-transparent"
                                }`}
                        // onClick={() => handleTabClick("unattended")}
                        >
                            Appointments
                        </div> */}

                        {/* <div
                            className={`text-sm sm:text-[15px] font-semibold p-2 cursor-pointer border-b-2 text-neutral-500 ${activeTab === "pending" ? "border-blue-600" : "border-transparent"
                                }`}
                            onClick={() => handleTabClick("pending")}
                        >
                            Pending {pendingData?.length}
                        </div> */}

                        <div
                            className={`flex items-center gap-2 text-sm sm:text-[15px] font-semibold p-2 cursor-pointer border-b-2 
                                ${activeTab === "pending"
                                    ? "border-sky-600 text-sky-600"
                                    : "border-transparent text-neutral-500"
                                }`}
                            onClick={() => handleTabClick("pending")}
                        >
                            <span>Pending</span>

                            {pendingData?.length > 0 && (
                                <span
                                    className={`flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[11px] font-semibold rounded-full
                                        ${activeTab === "pending"
                                            ? "bg-sky-600 text-white"
                                            : "bg-neutral-200 text-neutral-700"
                                        }`}
                                >
                                    {pendingData.length}
                                </span>
                            )}
                        </div>

                    </div>
                </div>

                {/* Options */}
                <div className="flex items-center gap-2 justify-between px-2">
                    {/* <Input
                        placeholder="Search by email..."
                        value={(table.getColumn("email")?.getFilterValue() as string) ?? ""}
                        onChange={(event) =>
                            table.getColumn("email")?.setFilterValue(event.target.value)
                        }
                        className="max-w-sm bg-white h-8"
                    /> */}

                    <Input
                        placeholder="Search by Patient, UHID, or Phone..."
                        value={globalSearch}
                        onChange={(e) => setGlobalSearch(e.target.value)}
                        className="max-w-sm bg-white h-8"
                    />


                    <div className="flex items-center gap-2">
                        {/* <div className="hidden sm:flex gap-[-1px]">
                            <Button
                                size="sm"
                                onClick={() => setStatusModalOpen(true)}
                                className="rounded-r-none"
                            >
                                <IconTarget className="text-white" />
                                Change Status
                            </Button>
                            <Button
                                size="sm"
                                onClick={() => setOwnerModalOpen(true)}
                                // className="rounded-r-none bg-white text-blue-600 border border-blue-600"
                                className="rounded-l-none border-l-1 border-l-white"
                            >
                                <IconUserStar className="text-white" />
                                Change Owner
                            </Button>
                        </div> */}

                        {/* <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setFilterModalOpen(true)}
                            className="rounded-full"
                        >
                            <IconFilter2 />
                            Filter
                        </Button> */}

                        {/* <TableFilterComponent
                            trigger={<Button
                                size="sm"
                                variant="outline"
                                // onClick={() => setFilterModalOpen(true)}
                                className="rounded-full"
                            >
                                <IconFilter2 />
                                Filter
                            </Button>}
                        /> */}

                        <div className="hidden sm:block">
                            {/* <TableFilterComponent
                                onFilterSelect={handleFilterSelect}
                            /> */}
                            <TableFilterComponent2
                                onFilterSelect={handleFilterSelect}
                                activeFilterValues={filters}
                            />

                            {/* <Button variant='outline'>
                                <IconFilter2 />
                                Filter {selectedFilters.length > 0 ? <div className="flex w-5 h-5 items-center justify-center rounded-full bg-blue-600 text-white">
                                    {selectedFilters.length}
                                </div> : ""}
                            </Button> */}
                        </div>

                        {/* <div className="hidden sm:block">
                            <CalendarRangeComponent
                                onApply={(range) => {
                                    handleFilterChange({
                                        dateRange: {
                                            from: range?.from ? new Date(range.from) : null,
                                            to: range?.to ? new Date(range.to) : null
                                        }
                                    })
                                }}
                            />
                        </div> */}

                        <div className="md:hidden">
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setShowMobileFilters(prev => !prev)}
                                className="relative"
                            >
                                <IconDotsVertical className="h-4 w-4" />
                                {/* {hasActiveFilters && (
                                    <IconCircleFilled size={4} className="text-sky-600 h-2 w-2" />
                                )} */}
                                {hasActiveFilters && (
                                    <span className="absolute -top-0.5 -right-0.5 translate-x-[0.15px] translate-y-[0.15px]">
                                        <IconCircleFilled className="h-2 w-2 text-sky-600" />
                                    </span>
                                )}
                            </Button>
                        </div>

                        <div className="flex gap-2">
                            <div className="hidden sm:block">
                                {/* <Button size="sm" variant="outline" onClick={() => setOpenUploadModal(true)}>
                                    <IconUpload />
                                    Upload
                                </Button> */}
                            </div>

                            <BulkUploadComponent open={openUploadModal} onOpenChange={setOpenUploadModal} />

                            <Button size="sm" onClick={() => setOpenQuickMriRequestModal(true)} >
                                <IconPlus />
                                Quick Add
                            </Button>

                            <Button size="sm" onClick={() => setOpenAddLeadModal(true)} >
                                <IconPlus />
                                Add MRI Request
                            </Button>

                            <AddMriRequestComponent
                                open={openAddLeadModal}
                                onOpenChange={setOpenAddLeadModal}
                                mode="create"
                            />


                            <AddQuickMriRequestComponent
                                open={openQuickMriRequestModal}
                                onOpenChange={setOpenQuickMriRequestModal}
                            />


                        </div>

                    </div>

                </div>

                {/* Filters */}

                <div className="flex gap-2 px-2">

                    {showMobileFilters && (
                        <div className="flex sm:hidden pb-2">
                            <FilterDropdownComponent
                                label="Status"
                                filterKey="status"
                                options={statusOptions}
                                selectedValues={filters.status || []}
                                onChange={handleFilterChange}
                            />
                        </div>
                    )}

                    {/* {filtersActive.includes("Status") && ( */}
                    {filtersActive && (
                        <div className="hidden sm:flex pb-2">
                            <FilterDropdownComponent
                                label="Status"
                                filterKey="status"
                                options={statusOptions}
                                selectedValues={filters.status || []}
                                onChange={handleFilterChange}
                            />
                        </div>
                    )}

                    {/* {showMobileFilters && (
                        <div className="flex sm:hidden pb-2">
                            <FilterDropdownComponent
                                label="Category"
                                filterKey="category"
                                options={["HOT", "WARM", "COLD"].map(v => ({
                                    value: v,
                                    label: v,
                                }))}
                                selectedValues={filters.category || []}
                                onChange={handleFilterChange}
                            />
                        </div>
                    )} */}

                    {/* {filtersActive && (
                        <div className="hidden sm:flex pb-2">
                            <FilterDropdownComponent
                                label="Category"
                                filterKey="category"
                                options={["HOT", "WARM", "COLD"].map(v => ({
                                    value: v,
                                    label: v,
                                }))}
                                selectedValues={filters.category || []}
                                onChange={handleFilterChange}
                            />
                        </div>
                    )} */}

                    {filtersActive && (
                        <div className="hidden sm:block">
                            <CalendarRangeComponent
                                value={{
                                    from: filters.dateRange?.from ?? undefined,
                                    to: filters.dateRange?.to ?? undefined,
                                }}
                                onApply={(range) => {
                                    handleFilterChange({
                                        dateRange: {
                                            from: range?.from ? new Date(range.from) : null,
                                            to: range?.to ? new Date(range.to) : null
                                        }
                                    })
                                }}
                            />
                        </div>
                    )}

                    {/* {showMobileFilters && (
                        <div className="flex sm:hidden pb-2">
                            <FilterDropdownComponent
                                label="Source"
                                filterKey="source"
                                // options={["Website", "Referral", "Social Media"]}
                                options={leadSources?.data}
                                selectedValues={filters.source || []}
                                onChange={handleFilterChange}
                            />
                        </div>
                    )} */}

                    {showMobileFilters && (
                        <div className="block sm:hidden">
                            <CalendarRangeComponent
                                value={{
                                    from: filters.dateRange?.from ?? undefined,
                                    to: filters.dateRange?.to ?? undefined,
                                }}
                                onApply={(range) => {
                                    handleFilterChange({
                                        dateRange: {
                                            from: range?.from ? new Date(range.from) : null,
                                            to: range?.to ? new Date(range.to) : null
                                        }
                                    })
                                }}
                            />
                        </div>
                    )}

                    {/* {filtersActive.includes("Source") && ( */}
                    {/* {filtersActive && (
                        <div className="hidden sm:flex pb-2">
                            <FilterDropdownComponent
                                label="Source"
                                filterKey="source"
                                // options={["Website", "Referral", "Social Media"]}
                                options={leadSources?.data}
                                selectedValues={filters.source || []}
                                onChange={handleFilterChange}
                            />
                        </div>
                    )} */}

                    {/* {filtersActive.includes("Owner") && (
                    <div className="pb-2">
                        <FilterDropdownComponent
                            label="Owner"
                            filterKey="owner"
                            options={["Alice", "Bob", "Charlie"]}
                            selectedValues={filters.owner || []}
                            onChange={handleFilterChange}
                        />
                    </div>
                    )} */}
                </div>
            </div>

            {/* Tab content */}
            {/* <div className="flex-1 p-4 overflow-y-auto"> */}
            <div className="px-2">
                {activeTab === "all_requests" &&
                    <DataTable
                        columns={mriRequestsColumns}
                        data={allRequestsData}
                        globalFilterFn={leadGlobalFilterFn}
                        globalSearch={globalSearch}
                        onGlobalSearchChange={setGlobalSearch}
                    />
                }
                {activeTab === "appointments" &&
                    <DataTable
                        columns={mriRequestsColumns}
                        data={filteredData}
                        globalFilterFn={leadGlobalFilterFn}
                        globalSearch={globalSearch}
                        onGlobalSearchChange={setGlobalSearch}
                    />
                }
                {activeTab === "pending" &&
                    <DataTable
                        columns={mriRequestsColumns}
                        data={pendingData}
                        globalFilterFn={leadGlobalFilterFn}
                        globalSearch={globalSearch}
                        onGlobalSearchChange={setGlobalSearch}
                    />
                }
            </div>

        </div>
    )
}
