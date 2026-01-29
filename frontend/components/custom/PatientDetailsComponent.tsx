"use client"

import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { MRIRequest, MRIRequestStatus, MRIRequestStatusOption } from "@/lib/types"
import { Loader2, SquarePen } from "lucide-react"
import { useContext, useMemo, useState } from "react"
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select"
import toast from "react-hot-toast"
// import { resolveLeadComputedFields } from "@/lib/leadResolution"
import { SessionContext } from "./SessionProvider"
import { Button } from "../ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"

// type LeadDetailsFormProps = {
//     lead: Lead
//     statuses: LeadStatus[] // pass from API
//     lostReasons: LeadLostReason[] // pass from API
//     // handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void
//     isSaving: boolean
//     updateLeadMutation: any
// }
type LeadDetailsFormProps = {
    mriRequest: MRIRequest
    // mriRequestStatuses: MRIRequestStatus[]
    mriRequestStatuses: MRIRequestStatusOption[]
    // lostReasons: LeadLostReason[]
    isSaving: boolean
    updateMriRequestMutation: any
}

export default function PatientDetailsComponent({ mriRequest, mriRequestStatuses, updateMriRequestMutation, isSaving }: LeadDetailsFormProps) {
    const [isEditable, setIsEditable] = useState(false)
    const { user } = useContext(SessionContext)

    // RESOLVE computed values
    // const { resolvedStatus, resolvedCategory, resolvedAssignedToName, resolvedLeadLostReason } =
    //     resolveLeadComputedFields(lead, user) // If you have user, pass here



    // original values for dirty check
    // const original = useMemo(() => ({
    //     name: lead?.customer?.name || "",
    //     email: lead?.customer?.email || "",
    //     phone: lead?.customer?.phone || "",
    //     // status: lead?.status?.name || "",
    //     status: resolvedStatus || "",
    //     lostReason: lead?.lostReason?.name || "",
    //     alternatePhone: lead?.customer?.alternatePhone || "",
    //     oldModel: lead?.oldModel || "",
    //     // location: lead?.customer?.location || "",
    //     city: lead?.customer?.city || "",
    //     testDrive: lead?.testDrive ? "Yes" : "No",
    //     finance: lead?.finance ? "Yes" : "No",
    //     occupation: lead?.occupation || "",
    //     budget: lead?.budget || ""
    // }), [lead])
    const original = useMemo(() => ({
        name: mriRequest?.patient?.name || "",
        email: mriRequest?.patient?.email || "",
        phone: mriRequest?.patient?.phone || "",
        // status: lead?.status?.name || "",
        status: mriRequest?.status || "",
        // lostReason: lead?.lostReason?.name || "",
        alternatePhone: mriRequest?.patient?.altPhone || "",
        // oldModel: lead?.oldModel || "",
        // location: lead?.customer?.location || "",
        city: mriRequest?.patient?.city || "",
        // testDrive: lead?.testDrive ? "Yes" : "No",
        // finance: lead?.finance ? "Yes" : "No",
        // occupation: lead?.occupation || "",
        // budget: lead?.budget || ""
    }), [mriRequest])

    const [formData, setFormData] = useState(original)

    // check if data changed
    const isDirty = JSON.stringify(formData) !== JSON.stringify(original)

    const handleChange = (field: string, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }))
    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const data = Object.fromEntries(formData.entries());

        try {
            await updateMriRequestMutation.mutateAsync(data);
            toast.success('Lead updated successfully!');
            setIsEditable(false);
            // console.log('Lead updated successfully');
        } catch (error: any) {
            // console.error('Failed to update lead:', error);
            toast.error(error?.message || 'Failed to update lead');
        }
    };

    return (
        <div className="flex flex-col border h-full w-full bg-white">

            <div className="flex w-full border-b px-2.5 justify-between items-center">
                <div className="font-semibold p-2 border-b-2 border-white">Patient Details</div>
                {/* {!isEditable && (user?.role?.name === "SUPER_ADMIN" || user?.role?.name === "ADMIN") && (
                    <SquarePen
                        className="w-5 h-5 cursor-pointer"
                        onClick={() => setIsEditable((prev) => !prev)}
                    />
                )} */}

            </div>

            <form
                id="leadDetailsForm"
                onSubmit={handleSubmit}
                // className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-6 p-4.5 overflow-y-auto"
                className="flex-1 h-full w-full overflow-y-auto"
            >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4">
                    <div className="grid gap-2">
                        <Label htmlFor="name" className="text-gray-500">Name</Label>
                        <div className="py-1">{mriRequest?.patient?.name || "-"}</div>
                    </div>

                    <div className="grid gap-2">
                        <Label className="text-gray-500">UHID</Label>
                        <div className="py-1">{mriRequest?.patient?.uhid || "-"}</div>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="phone" className="text-gray-500">Phone</Label>
                        <div className="py-1">{mriRequest?.patient?.phone || "-"}</div>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="alternatePhone" className="text-gray-500">Alternate Phone</Label>
                        {isEditable ?
                            <Input
                                id="alternatePhone"
                                name="alternatePhone"
                                type="tel"
                                defaultValue={mriRequest?.patient?.altPhone || ""}
                                onChange={(e) => handleChange("alternatePhone", e.target.value)}
                                disabled={!isEditable}
                            />
                            :
                            <div className="py-1">{mriRequest?.patient?.altPhone || "-"}</div>
                        }
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="email" className="text-gray-500">Email</Label>
                        <div className="py-1">{mriRequest?.patient?.email || "-"}</div>
                    </div>

                    <div className="grid gap-2">
                        <Label className="text-gray-500">Gender</Label>
                        <div className="py-1">{mriRequest?.patient?.gender || "-"}</div>
                    </div>

                    <div className="grid gap-2">
                        <Label className="text-gray-500">Age</Label>
                        <div className="py-1">{mriRequest?.patient?.age || "-"}</div>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="city" className="text-gray-500">City</Label>
                        {isEditable ?
                            <Input
                                id="city"
                                name="city"
                                defaultValue={mriRequest?.patient?.city || ""}
                                onChange={(e) => handleChange("city", e.target.value)}
                                disabled={!isEditable}
                            />
                            :
                            <div className="py-1">{mriRequest?.patient?.city || "-"}</div>
                        }
                    </div>

                    <div className="grid gap-2">
                        <Label className="text-gray-500">State</Label>
                        <div className="py-1">{mriRequest?.patient?.state || "-"}</div>
                    </div>

                    <div className="grid gap-2">
                        <Label className="text-gray-500">Address</Label>
                        <div className="py-1">{mriRequest?.patient?.address || "-"}</div>
                    </div>

                </div>

            </form >

            {/* {(user?.role?.name === "SUPER_ADMIN" || user?.role?.name === "ADMIN") && (
                <div className="flex justify-end gap-2 px-4.5 py-3 border-t sticky bottom-0 bg-white">

                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                            setFormData(original)
                            setIsEditable(false)
                        }}
                        disabled={!isEditable}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        form="leadDetailsForm"
                        size="sm"
                        disabled={!isEditable || !isDirty || isSaving}
                    >
                        {isSaving ? (
                            <>
                                <div className="flex items-center gap-1.5">
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    Saving
                                </div>
                            </>
                        ) : (
                            "Save"
                        )}
                    </Button>
                </div>
            )} */}

        </div >
    )
}
