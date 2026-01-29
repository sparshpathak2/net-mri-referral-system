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
import { Badge } from "../ui/badge"
import { IconPaperclip, IconReportMedical, IconTrash } from "@tabler/icons-react"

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

export default function MriRequestDetailsComponent({ mriRequest, mriRequestStatuses, updateMriRequestMutation, isSaving }: LeadDetailsFormProps) {
    const [isEditable, setIsEditable] = useState(false)
    const { user } = useContext(SessionContext)

    console.log("mriRequest at MriRequestDetailsComponent:", mriRequest)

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
    // const original = useMemo(() => ({
    //     name: mriRequest?.patient?.name || "",
    //     email: mriRequest?.patient?.email || "",
    //     phone: mriRequest?.patient?.phone || "",
    //     // status: lead?.status?.name || "",
    //     status: mriRequest?.status || "",
    //     // lostReason: lead?.lostReason?.name || "",
    //     alternatePhone: mriRequest?.patient?.altPhone || "",
    //     // oldModel: lead?.oldModel || "",
    //     // location: lead?.customer?.location || "",
    //     city: mriRequest?.patient?.city || "",
    //     // testDrive: lead?.testDrive ? "Yes" : "No",
    //     // finance: lead?.finance ? "Yes" : "No",
    //     // occupation: lead?.occupation || "",
    //     // budget: lead?.budget || ""
    // }), [mriRequest])

    // const [formData, setFormData] = useState(original)

    // check if data changed
    // const isDirty = JSON.stringify(formData) !== JSON.stringify(original)

    // const handleChange = (field: string, value: string) => {
    //     setFormData((prev) => ({ ...prev, [field]: value }))
    // }

    // const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    //     e.preventDefault();
    //     const formData = new FormData(e.currentTarget);
    //     const data = Object.fromEntries(formData.entries());

    //     try {
    //         await updateMriRequestMutation.mutateAsync(data);
    //         toast.success('Lead updated successfully!');
    //         setIsEditable(false);
    //         // console.log('Lead updated successfully');
    //     } catch (error: any) {
    //         // console.error('Failed to update lead:', error);
    //         toast.error(error?.message || 'Failed to update lead');
    //     }
    // };

    return (
        <div className="flex flex-col border h-full w-full bg-white">

            <div className="flex w-full border-b px-2.5 justify-between items-center">
                <div className="font-semibold p-2 border-b-2 border-white">MRI Request Details</div>
                {/* {!isEditable && (user?.role?.name === "SUPER_ADMIN" || user?.role?.name === "ADMIN") && (
                    <SquarePen
                        className="w-5 h-5 cursor-pointer"
                        onClick={() => setIsEditable((prev) => !prev)}
                    />
                )} */}

            </div>

            <div
                // id="leadDetailsForm"
                // onSubmit={handleSubmit}
                // className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-6 p-4.5 overflow-y-auto"
                className="flex-1 h-full w-full overflow-y-auto"
            >

                {/* <div className="grid gap-2 pt-2 px-4 font-semibold">Other details</div> */}

                <div className="flex flex-col">

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4.5 items-start">

                        <div className="grid gap-2">
                            <Label className="text-gray-500">MRI Request Id</Label>
                            <div className="py-1">{mriRequest?.id}</div>
                        </div>


                        <div className="grid gap-2">
                            <Label className="text-gray-500">Referred By</Label>
                            <div className="py-1">{mriRequest?.referredByDoctorName || "-"}</div>
                        </div>


                        <div className="grid gap-2">
                            <Label className="text-gray-500">Status</Label>
                            <div className="py-1">{mriRequest?.status?.label || "-"}</div>
                        </div>

                        <div className="grid gap-2 sm:col-span-2">
                            <Label className="text-gray-500">MRI Scans</Label>

                            <div className="flex flex-wrap gap-2">
                                {mriRequest?.scans?.length ? (
                                    mriRequest.scans.map((scan) => (
                                        <Badge
                                            key={scan.id}
                                            variant="secondary"
                                            className="rounded-full px-3 py-1 text-xs font-medium"
                                        >
                                            {scan.scanName.replaceAll("_", " ")}
                                        </Badge>
                                    ))
                                ) : (
                                    <span className="text-sm text-gray-400">-</span>
                                )}
                            </div>
                        </div>


                        {/* <div className="grid gap-2">
                            <Label className="text-gray-500">Examined By</Label>
                            <div className="py-1">{mriRequest?.examinedByDoctorName || "-"}</div>
                        </div> */}

                        {/* <div className="grid gap-2">
                            <Label className="text-gray-500">Assigned To</Label>
                            <div className="py-1">{mriRequest?.assignedToName || "-"}</div>
                        </div> */}

                        {/* <div className="grid gap-2">
                            <Label className="text-gray-500">MRI Request Source</Label>
                            <div className="py-1">{"-"}</div>
                        </div> */}

                        <div className="grid gap-2 sm:col-span-2">
                            <Label className="text-gray-500">Notes</Label>
                            {mriRequest?.notes ? (
                                <textarea
                                    readOnly
                                    value={mriRequest?.notes || "-"}
                                    className="w-full h-24 resize-none overflow-y-auto rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700 focus:outline-none"
                                />
                            ) : (
                                <div className="py-1">{"-"}</div>
                            )}
                        </div>

                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4.5 border-t items-start">

                        <div className="grid gap-3 min-w-0">
                            <Label className="text-gray-500">Prescriptions</Label>

                            <div className="flex flex-col gap-2 min-w-0">
                                {mriRequest?.prescriptions?.length ? (
                                    mriRequest.prescriptions.map((prescription) => (
                                        <div key={prescription.id} className="w-full min-w-0">
                                            <div className="flex items-center border rounded-md p-2 text-sm w-full min-w-0">
                                                <IconPaperclip className="w-4 h-4 flex-shrink-0" />

                                                <a
                                                    href={prescription.fileUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    download={prescription.name || `prescription-${prescription.id}`}
                                                    className="ml-2 block w-full min-w-0 truncate text-sky-700 hover:underline"
                                                    title={prescription.name}
                                                >
                                                    {prescription.name || "Unnamed prescription"}
                                                </a>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-sm text-gray-400">No prescriptions available</p>
                                )}
                            </div>
                        </div>

                        <div className="grid gap-3 min-w-0">
                            <Label className="text-gray-500">Reports</Label>

                            <div className="flex flex-col gap-2 min-w-0">
                                {mriRequest?.reports?.length ? (
                                    mriRequest.reports.map((report) => (
                                        <div key={report.id} className="w-full min-w-0">
                                            <div className="flex items-center border rounded-md p-2 text-sm w-full min-w-0">
                                                <IconReportMedical className="w-4 h-4 flex-shrink-0" />

                                                <a
                                                    href={report.fileUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    download={report.name || `prescription-${report.id}`}
                                                    className="ml-2 block w-full min-w-0 truncate text-sky-700 hover:underline"
                                                    title={report.name}
                                                >
                                                    {report.name || "Unnamed prescription"}
                                                </a>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-sm text-gray-400">No reports available</p>
                                )}
                            </div>
                        </div>



                    </div>

                </div >

            </div >

            {/* {(user?.role?.name === "SUPER_ADMIN" || user?.role?.name === "ADMIN") && (
                <div className="flex justify-end gap-2 px-4.5 py-3 border-t sticky bottom-0 bg-white">

                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        // onClick={() => setIsEditable(false)}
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
