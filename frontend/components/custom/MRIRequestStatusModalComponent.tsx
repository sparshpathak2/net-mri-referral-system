"use client"

import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useContext, useEffect, useMemo, useState } from "react"
import { MRIRequest, MRIRequestStatus, MRIRequestStatusOption } from "@/lib/types"
import toast from "react-hot-toast"
import { Loader2 } from "lucide-react"
import { SessionContext } from "./SessionProvider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
// import { resolveLeadComputedFields } from "@/lib/leadResolution"

// type Props = {
//     open: boolean
//     onOpenChange: (open: boolean) => void
//     lead: MRIRequest
//     statuses: MRIRequestStatus[]
//     // lostReasons: LeadLostReason[]
//     isSaving: boolean
//     onSubmit?: (data: { status: string; lostReason?: string }) => void
//     updateLeadMutation: any
// }
type Props = {
    open: boolean
    onOpenChange: (open: boolean) => void
    mriRequest: MRIRequest
    // mriRequestStatuses: MRIRequestStatus[]
    mriRequestStatuses: MRIRequestStatusOption[]
    // lostReasons: LeadLostReason[]
    isSaving: boolean
    onSubmit?: (data: { status: string; lostReason?: string }) => void
    updateMriRequestMutation: any
}

const statusMapping: Record<MRIRequestStatus, string> = {
    REQUEST_PENDING: "Request Pending",
    REQUEST_CONFIRMED: "Request Confirmed",
    PATIENT_CONTACTED: "Patient Contacted",
    APPOINTMENT_CONFIRMED: "Appointment Confirmed",
    MRI_SCAN_DONE: "MRI Scan Done",
    REPORT_GENERATED: "Report Generated",
    NO_RESPONSE: "No Response",
    REQUEST_CANCELLED: "Request Cancelled",
}

export function MRIRequestStatusModalComponent({
    open,
    onOpenChange,
    mriRequest,
    mriRequestStatuses,
    // lostReasons,
    isSaving,
    updateMriRequestMutation
}: Props) {

    const { user, loading, refreshSession } = useContext(SessionContext)

    // ✅ Compute resolved values once
    // const {
    //     resolvedStatus,
    //     resolvedCategory,
    //     resolvedAssignedToName,
    //     resolvedDateCreated
    // } = resolveLeadComputedFields(lead, user)

    // const [formData, setFormData] = useState({
    //     status: mriRequest?.status || "",
    //     // lostReason: mriRequest?.lostReason?.name || "",
    // })

    // const [formData, setFormData] = useState<{
    //     status: MRIRequestStatusOption
    // }>({
    //     status: mriRequest?.status?.label ?? "Request Created",
    // })

    const [formData, setFormData] = useState<{
        status: MRIRequestStatusOption;
    }>({
        status: mriRequest?.status ?? { value: MRIRequestStatus.REQUEST_PENDING, label: "Request Pending" },
    });



    // Track initial values for change detection
    // const [initialStatus, setInitialStatus] = useState("")
    const [initialStatus, setInitialStatus] = useState<MRIRequestStatusOption>({
        value: MRIRequestStatus.REQUEST_PENDING,
        label: "Request Created",
    });

    // const [initialLostReason, setInitialLostReason] = useState("")

    useEffect(() => {
        if (open) {
            const initialStatusValue = mriRequest?.status || ""
            // const initialLostReasonValue = lead?.lostReason?.name || ""
            // setFormData({ status: initialStatusValue, lostReason: initialLostReasonValue })
            setFormData({ status: initialStatusValue })
            setInitialStatus(initialStatusValue)
            // setInitialLostReason(initialLostReasonValue)
        }
    }, [open, mriRequest])

    // useEffect(() => {
    //     if (open) {
    //         // Reset when reopened with fresh data
    //         setFormData({
    //             // status: lead?.status?.name || "",
    //             status: mriRequest?.status?.label || "New",
    //             // lostReason: lead?.lostReason?.name || "",
    //         })
    //     }
    // }, [open, mriRequest])

    // const handleChange = (key: "status" | "lostReason", value: string) => {
    //     setFormData((prev) => ({ ...prev, [key]: value }))
    // }
    // const handleChange = (key: "status", value: string) => {
    //     setFormData((prev) => ({ ...prev, [key]: value }))
    // }

    // const handleChange = (
    //     key: "status",
    //     value: MRIRequestStatus
    // ) => {
    //     setFormData((prev) => ({
    //         ...prev,
    //         [key]: value,
    //     }))
    // }

    const handleChange = (key: "status", value: MRIRequestStatus) => {
        setFormData({
            ...formData,
            [key]: { value, label: statusMapping[value] },
        });
    };


    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const data = Object.fromEntries(formData.entries());

        try {
            await updateMriRequestMutation.mutateAsync(data);
            // toast.success('Lead updated successfully!');
            // setIsEditable(false);
            // console.log('Lead updated successfully');
            // ✅ Close the modal on success
            onOpenChange(false)
        } catch (error: any) {
            // console.error('Failed to update lead:', error);
            // toast.error(error?.message || 'Failed to update lead');
        }
    };

    // Disable Save button logic
    const isButtonDisabled = useMemo(() => {
        const { status } = formData

        // If no status selected
        if (!status) return true

        // If Lost selected but no reason
        // if (status === "Lost" && !lostReason) return true

        // If values unchanged
        // if (status === initialStatus && lostReason === initialLostReason) return true
        if (status === initialStatus) return true

        // If currently saving
        if (isSaving) return true

        return false
    }, [formData, initialStatus, isSaving])

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Change MRI Request Status</DialogTitle>
                    {/* <DialogDescription>
                        Make changes to your profile here. Click save when you&apos;re done.
                    </DialogDescription> */}
                </DialogHeader>

                <form onSubmit={handleSubmit} className="grid gap-4">
                    {/* <div className="grid gap-3">
                        <Label htmlFor="name-1">Name</Label>
                        <Input id="name-1" name="name" defaultValue="Pedro Duarte" />
                    </div>
                    <div className="grid gap-3">
                        <Label htmlFor="username-1">Username</Label>
                        <Input id="username-1" name="username" defaultValue="@peduarte" />
                    </div> */}

                    {/* Status + Lost Reason Section */}
                    <div className="grid gap-2">
                        <div className="flex gap-2 items-center">
                            {/* Status field */}
                            <div className="flex flex-col flex-1 gap-2">
                                <Label htmlFor="status" className="text-gray-500">
                                    Status
                                </Label>
                                <Select
                                    name="status"
                                    value={formData.status.value}
                                    onValueChange={(val) => {
                                        handleChange("status", val as MRIRequestStatus)
                                    }}

                                >
                                    <SelectTrigger id="status" className="w-full">
                                        <SelectValue placeholder="Select status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {/* {mriRequestStatuses.map((s) => (
                                            <SelectItem key={s} value={s}>
                                                {s}
                                            </SelectItem>
                                        ))} */}
                                        {mriRequestStatuses.map((s) => (
                                            <SelectItem key={s.value} value={s.value}>
                                                {s.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Lost Reason field: only show when status is LOST */}
                            {/* {formData.status === "Lost" && (
                                <div className="flex flex-col flex-1 gap-2">
                                    <Label htmlFor="lostReason" className="text-gray-500">
                                        Lost Reason
                                    </Label>
                                    <Select
                                        name="lostReason"
                                        value={formData.lostReason}
                                        onValueChange={(val) => handleChange("lostReason", val)}
                                    >
                                        <SelectTrigger id="lostReason" className="w-full">
                                            <SelectValue placeholder="Select reason" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {lostReasons.map((r) => (
                                                <SelectItem key={r.id} value={r.name}>
                                                    {r.name.replace(/_/g, " ")}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            )} */}
                        </div>
                    </div>

                    <DialogFooter className="mt-4">
                        <DialogClose asChild className="hidden sm:block">
                            <Button
                                variant="outline"
                                size="sm"
                            >
                                Cancel
                            </Button>
                        </DialogClose>
                        {/* <Button type="submit">Save changes</Button> */}
                        <Button
                            type="submit"
                            size="sm"
                            disabled={isButtonDisabled}
                        >
                            {isSaving ? (
                                <>
                                    <div className="flex items-center gap-1.5">
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        Saving
                                    </div>
                                </>
                            ) : (
                                "Save Changes"
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
