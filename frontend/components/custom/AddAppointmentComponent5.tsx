"use client"

import * as React from "react"
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import { useForm, Controller } from "react-hook-form"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import toast from "react-hot-toast"

// import { DateTimePickerComponent } from "@/components/custom/DateTimePickerComponent3"
// import { DateTimePickerComponent } from "@/components/custom/DateTimePickerComponent5"
// import { DateTimePickerComponent } from "@/components/custom/DateTimePickerComponent6"
import { DateTimePickerComponent } from "@/components/custom/DateTimePickerComponent7"
import {
    createAppointment,
    editAppointment,
    getScanPricesByMriRequest,
} from "@/features/mri-requests/api/mri-request"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { TableComponent } from "./TableComponent"
// features/invoices/invoiceColumns.ts
import { TableColumn } from "@/lib/types"
import { Invoice, invoices } from "@/data/scans"
import { TableCell } from "../ui/table"


// Define a type for scan items
interface ScanItem {
    scanType: string;
    price: number;
}

interface ScanWithPrice {
    scanType: string;
    price: number;
}

// export const scanColumns: TableColumn<ScanWithPrice>[] = [
//     {
//         key: "scanType",
//         header: "Scan",
//         cell: (row) => <span className="font-medium">{row.scanType}</span>,
//         headerClassName: "sticky left-0 z-30 bg-background",
//         cellClassName: "sticky left-0 z-20 bg-background",
//     },
//     {
//         key: "price",
//         header: "Price",
//         cell: (row) => `₹${row.price.toLocaleString()}`,
//         // cellClassName: "text-right",
//         // headerClassName: "text-right",
//         headerClassName: "sticky right-0 z-30 bg-background",
//         cellClassName: "sticky right-0 z-20 bg-background",
//     },
// ];

// export const scanColumns: TableColumn<ScanWithPrice>[] = [
//     {
//         key: "scanType",
//         header: "Scan",
//         cell: (row) => <span className="font-medium">{row.scanType}</span>,
//         headerClassName: "sticky left-0 z-30 bg-background min-w-[180px]",
//         cellClassName: "sticky left-0 z-20 bg-background min-w-[180px]",
//     },
//     {
//         key: "price",
//         header: "Price",
//         cell: (row) => `₹${row.price.toLocaleString()}`,
//         headerClassName: "sticky right-0 z-30 bg-background min-w-[140px] text-right",
//         cellClassName: "sticky right-0 z-20 bg-background min-w-[140px] text-right",
//     },
// ];


export const scanColumns: TableColumn<ScanWithPrice>[] = [
    {
        key: "scanType",
        header: "Scan",
        width: "70%", // 👈 MAIN COLUMN
        cell: (row) => (
            <span className="font-medium whitespace-normal break-words">
                {row.scanType}
            </span>
        ),
        headerClassName: "bg-background",
        cellClassName: "bg-background",
    },
    {
        key: "price",
        header: "Price",
        width: "30%", // 👈 COMPACT COLUMN
        cell: (row) => `₹${row.price.toLocaleString()}`,
        headerClassName: "bg-background text-right whitespace-nowrap",
        cellClassName: "bg-background text-right whitespace-nowrap tabular-nums",
    },
]



interface FormValues {
    billId: string
    // scheduledAt: Date | null
    scheduledAt: Date | undefined
    amount: number
    discount: number
    status: "SCHEDULED" | "RESCHEDULED" | "CANCELLED" | "COMPLETED"
    place: string
}

interface Props {
    open: boolean
    onOpenChange: (open: boolean) => void
    mode?: "create" | "edit"
    mriRequestId?: string
    initialData?: {
        id?: string
        billId?: string
        scheduledAt?: string
        amount?: number
        discount?: number
        place?: string
        status?: string
    }
}

export function AddAppointmentComponent({
    open,
    onOpenChange,
    // mode = "create",
    mode,
    mriRequestId,
    initialData,
}: Props) {
    const queryClient = useQueryClient()

    // console.log("initialData at AddAppointmentComponent:", initialData)

    // console.log("=== DEBUGGING TIMEZONE ===");
    // console.log("Raw scheduledAt from backend:", initialData?.scheduledAt);
    // console.log("After new Date():", initialData?.scheduledAt ? new Date(initialData.scheduledAt) : null);
    // console.log("getHours():", initialData?.scheduledAt ? new Date(initialData.scheduledAt).getHours() : null);
    // console.log("Current time for comparison:", new Date());

    const parseScheduledAt = (dateString?: string): Date | undefined => {
        if (!dateString) return undefined;

        // console.log("=== parseScheduledAt DEBUG ===");
        // console.log("1. Raw string from backend:", dateString);

        const date = new Date(dateString);

        // console.log("2. After new Date():", date);
        // console.log("3. date.toString():", date.toString());
        // console.log("4. getHours():", date.getHours());
        // console.log("5. getMinutes():", date.getMinutes());
        // console.log("6. toISOString():", date.toISOString());
        // console.log("7. toLocaleString('en-IN'):", date.toLocaleString('en-IN'));

        return date;
    };

    // Then update your useForm defaultValues:
    const {
        register,
        handleSubmit,
        reset,
        control,
        formState: { isDirty, errors },
    } = useForm<FormValues>({
        defaultValues: {
            billId: initialData?.billId || "",
            scheduledAt: parseScheduledAt(initialData?.scheduledAt), // ✅ Use helper
            amount: initialData?.amount || 0,
            discount: initialData?.discount || 0,
            place: initialData?.place,
            status: (initialData?.status as
                | "SCHEDULED"
                | "RESCHEDULED"
                | "CANCELLED"
                | "COMPLETED") || "SCHEDULED",
        },
    })

    const { data: scanPricesData, isLoading: isScanPricesLoading } = useQuery({
        queryKey: ["scan-prices", mriRequestId],
        queryFn: () => getScanPricesByMriRequest(mriRequestId!),
        enabled: !!mriRequestId,
    });

    const scans: ScanItem[] = React.useMemo(() => {
        if (!scanPricesData?.data) return [];

        return scanPricesData.data.map((scan: any) => ({
            scanType: scan.name,
            price: Number(scan.finalPrice ?? scan.price),
        }));
    }, [scanPricesData]);


    const totalAmount = scans.reduce((sum, scan) => sum + scan.price, 0);

    const formattedTotal = totalAmount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
    });

    // And update the reset in useEffect:
    React.useEffect(() => {
        if (mode === "edit" && initialData) {
            reset({
                billId: initialData.billId || "",
                scheduledAt: parseScheduledAt(initialData.scheduledAt), // ✅ Use helper
                amount: initialData.amount || 0,
                discount: initialData.discount || 0,
                place: initialData.place || "",
                status: (initialData.status as any) || "SCHEDULED",
            })
        }
    }, [mode, initialData, reset])


    // Helper function to format Date to local datetime string
    const formatLocalDateTime = (date: Date): string => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');

        return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
    };


    const mutation = useMutation({
        mutationFn:
            mode === "edit"
                ? (data: FormValues) => {
                    if (!data.scheduledAt) {
                        throw new Error("Scheduled date is required")
                    }

                    return editAppointment(initialData?.id!, {
                        ...data,
                        scheduledAt: formatLocalDateTime(data.scheduledAt), // ✅ Use helper instead of toISOString()
                    })
                }
                : (data: FormValues) => {
                    if (!mriRequestId) {
                        throw new Error("MRI Request ID is required")
                    }

                    if (!data.scheduledAt) {
                        throw new Error("Scheduled date is required")
                    }

                    console.log("FORM DATE (Date):", data.scheduledAt)
                    console.log("Local DateTime String:", formatLocalDateTime(data.scheduledAt)) // ✅ Log the local format
                    console.log(
                        "For comparison - ISO would be:",
                        data.scheduledAt.toISOString()
                    )

                    return createAppointment({
                        ...data,
                        scheduledAt: formatLocalDateTime(data.scheduledAt), // ✅ Use helper instead of toISOString()
                        mriRequestId,
                    })
                },
        onSuccess: () => {
            toast.success(
                mode === "edit"
                    ? "Appointment updated successfully"
                    : "Appointment created successfully"
            )

            queryClient.invalidateQueries({ queryKey: ["appointments"] })
            queryClient.invalidateQueries({
                queryKey: ["mriRequest", mriRequestId],
            })

            onOpenChange(false)
            reset()
        },
        onError: (error: any) => {
            const message =
                error?.response?.data?.message ||
                error?.message ||
                "Something went wrong"

            toast.error(message)
        },
    })

    const parseAmount = (amount: string) => Number(amount.replace(/[^0-9.-]+/g, ""))


    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent side="right" className="w-full sm:max-w-[520px]">
                <SheetHeader className="border-b">
                    <SheetTitle>
                        {mode === "edit" ? "Edit Appointment" : "Create Appointment"}
                    </SheetTitle>
                    <SheetDescription>
                        Schedule appointment and attach billing
                    </SheetDescription>
                </SheetHeader>

                <div className="flex-1 overflow-y-auto">

                    <div className="flex flex-col gap-2">

                        <form
                            id="appointment-form"
                            onSubmit={handleSubmit((data) =>
                                mutation.mutate(data as unknown as FormValues)
                            )}
                            className="grid sm:grid-cols-2 gap-4 p-4 items-start"
                        >

                            {/* Place */}
                            {/* <div className="grid gap-2">
                        <Label>Place</Label>
                        <Input
                            {...register("place", {
                                required: "Place of appointment is required",
                            })}
                        />
                        {errors.place && (
                            <p className="text-sm text-red-500">
                                {errors.place.message}
                            </p>
                        )}
                    </div> */}

                            {/* Place */}
                            {/* <div className="grid gap-2">
                                <Label>Place</Label>
                                <Controller
                                    name="place"
                                    control={control}
                                    rules={{ required: "Place of appointment is required" }}
                                    defaultValue={initialData?.place || ""}
                                    render={({ field }) => <Input {...field} />}
                                />
                                {errors.place && <p className="text-sm text-red-500">{errors.place.message}</p>}
                            </div> */}

                            {/* Scheduled At */}
                            <div className="grid gap-2">
                                {/* <Label>Scheduled At</Label> */}
                                {/* <Controller
                                    name="scheduledAt"
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field }) => (
                                        <DateTimePickerComponent
                                            value={
                                                field.value
                                                    ? new Date(field.value)
                                                    : undefined
                                            }
                                            onChange={(date) =>
                                                field.onChange(date.toISOString())
                                            }
                                        />
                                    )}
                                /> */}

                                <Controller
                                    name="scheduledAt"
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field }) => (
                                        <DateTimePickerComponent
                                            value={field.value ?? undefined}
                                            onChange={(date) => field.onChange(date)}
                                        />
                                    )}
                                />

                            </div>

                            {/* Status */}
                            <div className="grid gap-2">
                                <Label>Status</Label>
                                <Controller
                                    control={control}
                                    name="status"
                                    // defaultValue={initialData?.status || "SCHEDULED"}
                                    rules={{ required: "MRI type is required" }}
                                    render={({ field }) => (
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <SelectTrigger className="w-full">
                                                <SelectValue placeholder="Select status" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="SCHEDULED">SCHEDULED</SelectItem>
                                                <SelectItem value="RESCHEDULED">RESCHEDULED</SelectItem>
                                                <SelectItem value="CANCELLED">CANCELLED</SelectItem>
                                                <SelectItem value="COMPLETED">COMPLETED</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                            </div>

                            {/* Bill ID */}
                            <div className="grid gap-2">
                                <Label>Bill ID</Label>
                                <Input
                                    {...register("billId")}
                                    readOnly={!!initialData?.billId} // Make read-only if billing exists
                                    className={!!initialData?.billId ? "bg-muted cursor-not-allowed" : ""}
                                />
                                {errors.billId && (
                                    <p className="text-sm text-red-500">
                                        {errors.billId.message}
                                    </p>
                                )}
                            </div>

                            {/* Amount */}
                            {/* <div className="grid gap-2">
                        <Label>Amount</Label>
                        <Input
                            type="number"
                            min={0}
                            {...register("amount", { valueAsNumber: true })}
                            readOnly={!!initialData?.billId} // Make read-only if billing exists
                            className={!!initialData?.billId ? "bg-muted cursor-not-allowed" : ""}
                        />
                    </div> */}

                            {/* Discount (read-only) */}
                            {/* <div className="grid gap-2">
                        <Label>Discount</Label>
                        <Input
                            type="number"
                            readOnly
                            {...register("discount", { valueAsNumber: true })}
                            className="bg-muted cursor-not-allowed"
                        />
                    </div> */}
                        </form>

                        <div className="flex p-4 gap-2 border-t">
                            <TableComponent
                                columns={scanColumns}
                                data={scans}
                                caption=""
                                rowKey={(row) => row.scanType}
                                footer={
                                    <>
                                        <TableCell>Total</TableCell>
                                        <TableCell className="text-right">{formattedTotal}</TableCell>
                                    </>
                                }
                            />
                        </div>

                    </div>
                </div>


                <SheetFooter className="border-t pt-4">
                    <Button
                        type="submit"
                        form="appointment-form"
                        // disabled={mode === "edit" && !isDirty}
                        onClick={() => console.log("Submit button clicked")}
                    >
                        {mutation.isPending
                            ? "Saving..."
                            : mode === "edit"
                                ? "Update"
                                : "Create"}
                    </Button>

                    {/* <SheetClose asChild>
                        <Button variant="outline">Close</Button>
                    </SheetClose> */}
                </SheetFooter>
            </SheetContent>
        </Sheet>
    )
}
