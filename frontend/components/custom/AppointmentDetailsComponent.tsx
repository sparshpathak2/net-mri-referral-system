"use client"

import { Label } from "@/components/ui/label"
import { MRIRequest, MRIRequestStatusOption } from "@/lib/types"
import { useContext, useMemo, useState } from "react"
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select"
import toast from "react-hot-toast"
// import { resolveLeadComputedFields } from "@/lib/leadResolution"
import { SessionContext } from "./SessionProvider"
import { Button } from "../ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { formatDateTime, isExternalUser, isInternalUser } from "@/lib/utils"

type Props = {
    mriRequest: MRIRequest
    // mriRequestStatuses: MRIRequestStatus[]
    mriRequestStatuses: MRIRequestStatusOption[]
    setOpenEditAppointmentModal: (open: boolean) => void
    isSaving: boolean
    updateMriRequestMutation: any
}

export default function AppointmentDetailsComponent({ mriRequest, mriRequestStatuses, updateMriRequestMutation, isSaving, setOpenEditAppointmentModal }: Props) {
    const { user } = useContext(SessionContext)
    const hideField = isInternalUser(user?.role?.name);

    // console.log("mriRequest AppointmentDetailsComponent:", mriRequest.appointment)

    return (
        <div className="flex flex-col border h-fit w-full bg-white">
            <div className="flex w-full border-b px-2.5 justify-between items-center">
                <div className="font-semibold p-2 border-b-2 border-white">Appointment Details</div>
            </div>

            <div className="flex-1 h-full w-full overflow-y-auto p-4.5">
                {!mriRequest?.appointment ? (
                    <div className="flex flex-col gap-4">
                        <div className="text-center text-gray-500">
                            No appointment exists for this MRI request.
                        </div>
                        {hideField &&
                            <div className="flex justify-center">
                                <Button className="w-fit" size='sm' onClick={() => setOpenEditAppointmentModal(true)}>
                                    Create
                                </Button>
                            </div>
                        }
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label className="text-gray-500">Date</Label>
                            <div className="py-1">{formatDateTime(mriRequest.appointment.scheduledAt)}</div>
                        </div>
                        {hideField &&
                            <div className="grid gap-2">
                                <Label className="text-gray-500">Bill Id</Label>
                                <div className="py-1">{mriRequest.appointment.billing?.id || "-"}</div>
                            </div>
                        }
                        {/* <div className="grid gap-2">
                            <Label className="text-gray-500">Place</Label>
                            <div className="py-1">{mriRequest.appointment.place || "-"}</div>
                        </div> */}
                        {/* <div className="grid gap-2">
                            <Label className="text-gray-500">Examined By Doctor</Label>
                            <div className="py-1">{mriRequest.appointment.examinedByDoctorName || "-"}</div>
                        </div> */}
                        <div className="grid gap-2">
                            <Label className="text-gray-500">Appointment Status</Label>
                            <div className="py-1">{mriRequest.appointment.status || "-"}</div>
                        </div>
                        <div className="grid gap-2">
                            <Label className="text-gray-500">Assigned To</Label>
                            <div className="py-1">{mriRequest.appointment.assignedToName || "-"}</div>
                        </div>
                    </div>
                )}
            </div>
        </div>

    )
}
