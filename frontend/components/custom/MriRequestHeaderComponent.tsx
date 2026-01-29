"use client"

import { leadCategoryColors, leadStatusColors } from "@/app/constants/constants"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { MRIRequest, MRIRequestStatus, MRIRequestStatusOption } from "@/lib/types"
import { isExternalUser, isInternalUser, renderCategoryIcon } from "@/lib/utils"
import { IconCalendarPlus, IconDotsVertical, IconFilter, IconPhone, IconShare, IconStethoscope, IconTarget, IconUser, IconUserStar } from "@tabler/icons-react"
import { useContext, useState } from "react"
// import { LeadOwnerModalComponent } from "./LeadOwnerModalComponent"
import { MRIRequestStatusModalComponent } from "./MRIRequestStatusModalComponent"
// import { LeadCategoryModalComponent } from "./LeadCategoryModalComponent"
import { SessionContext } from "./SessionProvider"
// import { resolveLeadComputedFields } from "@/lib/leadResolution"
import { Button } from "../ui/button"
import { MriDetailsOptionsDropdownComponent } from "./MriDetailsOptionsDropdown"

// type LeadHeaderProps = {
//     lead: Lead
//     bgColor: string
//     firstLetter: string
//     statuses: LeadStatus[] // pass from API
//     lostReasons: LeadLostReason[] // pass from API
//     // handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void
//     isSaving: boolean
//     updateLeadMutation: any
//     users?: User[]
//     dealers?: Dealer[]
// }
type Props = {
    mriRequest: MRIRequest
    bgColor: string
    firstLetter?: string
    // mriRequestStatuses: MRIRequestStatus[]
    mriRequestStatuses: MRIRequestStatusOption[]
    isSaving: boolean
    updateMriRequestMutation: any
    openEditMriRequestModal: boolean
    setOpenEditMriRequestModal: (open: boolean) => void
    openEditAppointmentModal: boolean
    setOpenEditAppointmentModal: (open: boolean) => void
}

export default function MriRequestHeaderComponent({ mriRequest, bgColor, firstLetter, mriRequestStatuses, updateMriRequestMutation, openEditMriRequestModal, setOpenEditMriRequestModal, openEditAppointmentModal, setOpenEditAppointmentModal }: Props) {
    const { user, loading, refreshSession } = useContext(SessionContext)

    const [isOwnerModalOpen, setOwnerModalOpen] = useState(false)
    const [isStatusModalOpen, setStatusModalOpen] = useState(false)
    const [isCategoryModalOpen, setCategoryModalOpen] = useState(false)

    const leadStatusClass = leadStatusColors[mriRequest?.status?.label] || "bg-gray-100 text-gray-800 border border-gray-300"
    // const categoryClass = leadCategoryColors[resolvedCategory] || "bg-gray-100 text-gray-800 border border-gray-300"
    // const categoryClass = leadCategoryColors[mriRequest?.mriType?.label] || "bg-gray-100 text-gray-800 border border-gray-300"

    return (
        <>
            <div className="flex gap-4 border p-4 bg-white">
                {/* Avatar */}
                <div className="hidden sm:flex sm:items-center">
                    <Avatar className="h-16 w-16">
                        <AvatarFallback className={`${bgColor} text-white text-2xl`}>
                            {firstLetter ? (
                                <span className="text-2xl font-semibold">{firstLetter}</span>
                            ) : (
                                <IconUser className="h-7 w-7" />
                            )}
                        </AvatarFallback>
                    </Avatar>
                </div>

                {/* MRIRequest Info */}
                <div className="flex flex-col w-full gap-4 sm:gap-0 sm:justify-between">
                    <div className="flex gap-4 items-center">
                        <div className="flex sm:hidden sm:items-center">
                            <Avatar className="h-12 w-12">
                                <AvatarFallback className={`${bgColor} text-white text-2xl`}>
                                    {firstLetter ? (
                                        <span className="text-xl font-semibold">{firstLetter}</span>
                                    ) : (
                                        <IconUser className="h-7 w-7" />
                                    )}
                                </AvatarFallback>
                            </Avatar>
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full">
                            <div className="font-semibold text-2xl">
                                {mriRequest?.patient?.name ? (
                                    <div>{mriRequest.patient.name}</div>
                                    // ) : mriRequest?.patientUhid ? (
                                    //     <div>UHID: {mriRequest.patientUhid}</div>
                                    // ) : mriRequest?.id ? (
                                    //     <div>MRI Request #{mriRequest.id.slice(-6)}</div>
                                ) : (
                                    <div className="text-gray-400">Unassigned MRI Request</div>
                                )}
                            </div>

                            {/* {mriRequest?.mriType?.label &&
                                <Badge className={leadStatusClass}>{mriRequest?.status?.label || "Request Created"}</Badge>
                            } */}
                        </div>
                        {/* <div>
                            <IconShare className="w-6 h-6" />
                        </div> */}
                    </div>

                    <div className="flex justify-between items-center w-full">

                        <div className="flex flex-col sm:flex-row gap-1 sm:gap-4 sm:items-center">
                            {/* <Badge className={leadStatusClass}>{status || "NA"}</Badge> */}

                            {/* <Badge className={categoryClass}>
                                {renderCategoryIcon(resolvedCategory)}
                                {mriRequest?.mriType?.label}
                            </Badge> */}

                            <div className="flex gap-1 items-center">
                                <IconPhone className="w-4 h-4" />
                                <div>{mriRequest?.patient?.phone || "NA"}</div>
                            </div>

                            <div className="flex gap-1 items-center">
                                <IconCalendarPlus className="w-4 h-4" />
                                {/* <div>
                                    {lead?.createdAt
                                        ? new Date(lead.createdAt).toLocaleDateString("en-US", {
                                            year: "numeric",
                                            month: "short",
                                            day: "numeric",
                                        })
                                        : "NA"}
                                </div> */}
                                <div>
                                    {mriRequest?.createdAt
                                        ? new Date(mriRequest?.createdAt).toLocaleDateString("en-US", {
                                            year: "numeric",
                                            month: "short",
                                            day: "numeric",
                                        })
                                        : "NA"}
                                </div>
                            </div>

                            {/* {mriRequest?.mriType?.label &&
                                <div className="flex gap-1 items-center">
                                    <IconStethoscope className="w-4 h-4" />
                                    <div>{mriRequest?.mriType?.label}</div>
                                </div>
                            } */}

                            {/* <div className="flex gap-1 items-center">
                                <IconUserStar className="w-4 h-4" />
                                <div>{mriRequest?.assignedToName || "NA"}</div>
                            </div> */}
                        </div>

                        <div className="flex gap-[-1px] h-full items-end">

                            {isInternalUser(user?.role?.name) && (
                                <Button
                                    size="sm"
                                    onClick={() => setStatusModalOpen(true)}
                                    className="rounded-r-none"
                                >
                                    <IconFilter className="text-white" />
                                    Status
                                </Button>
                            )}


                            {/* <Button
                                size="sm"
                                onClick={() => setCategoryModalOpen(true)}
                                // className="rounded-r-none bg-white text-blue-600 border border-blue-600"
                                className="rounded-none border-x-1 border-l-white"
                            >
                                <IconTarget className="text-white" />
                                Category
                            </Button> */}

                            {/* <Button
                                size="sm"
                                onClick={() => setOwnerModalOpen(true)}
                                // className="rounded-r-none bg-white text-blue-600 border border-blue-600"
                                className="rounded-l-none border-l-white border-l-1"
                            >
                                <IconDotsVertical className="text-white" />
                            </Button> */}

                            <MriDetailsOptionsDropdownComponent
                                onOpenChange={setOwnerModalOpen}
                                mriRequest={mriRequest}
                                openEditMriRequestModal={openEditMriRequestModal}
                                setOpenEditMriRequestModal={setOpenEditMriRequestModal}
                                openEditAppointmentModal={openEditAppointmentModal}
                                setOpenEditAppointmentModal={setOpenEditAppointmentModal}
                            />

                        </div>
                    </div>
                </div>
            </div>
            {/* <LeadOwnerModalComponent
                open={isOwnerModalOpen}
                onOpenChange={setOwnerModalOpen}
                users={users}
                dealers={dealers}
                lead={lead}
                isSaving={updateLeadMutation.isPending}
                updateLeadMutation={updateLeadMutation}
            /> */}
            {/* <LeadOwnerModalComponent
                open={isOwnerModalOpen}
                onOpenChange={setOwnerModalOpen}
                users={users}
                dealers={dealers}
                lead={lead}
                isSaving={updateLeadMutation.isPending}
                updateLeadMutation={updateLeadMutation}
            /> */}
            {/* <LeadStatusModalComponent
                open={isStatusModalOpen}
                onOpenChange={setStatusModalOpen}
                lead={lead}
                statuses={statuses}
                lostReasons={lostReasons}
                isSaving={updateLeadMutation.isPending}
                updateLeadMutation={updateLeadMutation}
            /> */}
            <MRIRequestStatusModalComponent
                open={isStatusModalOpen}
                onOpenChange={setStatusModalOpen}
                mriRequest={mriRequest}
                mriRequestStatuses={mriRequestStatuses}
                // lostReasons={lostReasons}
                isSaving={updateMriRequestMutation.isPending}
                updateMriRequestMutation={updateMriRequestMutation}
            />
            {/* <LeadCategoryModalComponent
                open={isCategoryModalOpen}
                onOpenChange={setCategoryModalOpen}
                lead={lead}
                statuses={statuses}
                lostReasons={lostReasons}
                isSaving={updateLeadMutation.isPending}
                updateLeadMutation={updateLeadMutation}
            /> */}
        </>
    )
}
