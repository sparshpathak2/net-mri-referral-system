'use client'

import { useParams } from 'next/navigation'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getMriRequestById, getMriRequestStatuses, editMriRequest } from '@/features/mri-requests/api/mri-request'
import { Loader2 } from 'lucide-react'
import { avatarBgColors } from '@/app/constants/constants'
import { CreateMriRequestPayload, MRIRequest, MRIRequestStatus, MRIRequestStatusOption, MRIScan, MRIType, User } from '@/lib/types'
import toast from 'react-hot-toast'
import { useRef, useState } from 'react'
import { stringToColorIndex } from '@/lib/utils'
import MriRequestDetailsComponent from '@/components/custom/MriRequestDetailsComponent'
import AppointmentDetailsComponent from '@/components/custom/AppointmentDetailsComponent'
import PatientDetailsComponent from '@/components/custom/PatientDetailsComponent'
import MriRequestHeaderComponent from '@/components/custom/MriRequestHeaderComponent'
// import { AddMriRequestComponent } from '@/components/custom/AddMriRequestComponent2'
import { AddMriRequestComponent } from '@/components/custom/AddMriRequestComponent3'
// import { AddAppointmentComponent } from '@/components/custom/AddAppointmentComponent3'
import { AddAppointmentComponent } from '@/components/custom/AddAppointmentComponent5'
import { IconAlertCircle } from '@tabler/icons-react'

export default function MriRequestDetailPage() {
    const errorHandledRef = useRef(false);
    const { mriRequestId } = useParams<{ mriRequestId: string }>()
    const queryClient = useQueryClient()

    const [openEditMriRequestModal, setOpenEditMriRequestModal] = useState(false)
    const [openEditAppointmentModal, setOpenEditAppointmentModal] = useState(false)

    // Fetch lead
    const {
        data: getMriRequestResponse,
        isLoading: getMriRequestLoading,
        error: getMriRequestError,
    } = useQuery<{ data: MRIRequest }, Error>({
        queryKey: ['mriRequest', mriRequestId],
        queryFn: () => getMriRequestById(mriRequestId),
        enabled: !!mriRequestId,
        // onSuccess: () => toast.success("Lead details loaded"),
        // onError: () => {
        //     toast.error("Failes to fetch lead details")
        // }
    })

    const mriRequest = getMriRequestResponse?.data

    // console.log("getMriRequest at MriRequestDetailPage:", mriRequest)

    // Fetch statuses + lost reasons
    const {
        data: mriRequestStatusesResponse,
        isLoading: mriRequestStatusesLoading,
        error: mriRequestStatusesError,
        // } = useQuery<{ data: MRIRequestStatus[] }, Error>({
    } = useQuery<{ data: MRIRequestStatusOption[] }, Error>({
        queryKey: ['mriRequestStatuses'],
        queryFn: () => getMriRequestStatuses(),
    })

    const mriRequestStatuses = mriRequestStatusesResponse?.data || []

    // Fetch all users
    // const {
    //     data: usersRes,
    //     isLoading: usersLoading,
    //     error: usersError,
    // } = useQuery<{ data: User[] }, Error>({
    //     queryKey: ['users'],
    //     queryFn: getAllUsers,
    // });

    // const users = usersRes?.data


    // const {
    //     data: allDealersRes,
    //     isLoading: allDealersLoading,
    //     error: allDealersError,
    // } = useQuery<{ data: Dealer[] }, Error>({
    //     queryKey: ['dealers'],
    //     queryFn: getAllDealers,
    // });

    // const dealers = allDealersRes?.data


    const updateMriRequestMutation = useMutation({
        mutationFn: (data: any) => editMriRequest(mriRequestId, data),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["mriRequest", mriRequestId],
            });

            toast.success("MRI request updated successfully");
        },

        onError: (error: any) => {
            console.log("AXIOS ERROR OBJECT:", error);

            const message =
                error?.response?.data?.message ??
                error?.message ??
                "Something went wrong while updating MRI request";

            toast.error(message);
        },
    });

    if (getMriRequestLoading || mriRequestStatusesLoading) {
        return (
            <div className="flex w-full justify-center mt-[10%]">
                <Loader2 className="animate-spin" size={24} />
            </div>
        )
    }

    if (getMriRequestError || !mriRequest) {
        return (
            <div className="flex w-full justify-center mt-[10%]">
                <div className="flex flex-col gap-3 items-center">
                    <IconAlertCircle className="w-10 h-10" />
                    <div className="font-semibold">Some error occured while getting MRI details</div>
                </div>
            </div>
        )
    }

    const bgColor = avatarBgColors[stringToColorIndex(mriRequest?.patient?.name || mriRequest?.id)]
    // const firstLetter = mriRequest?.patient?.name ? mriRequest.patient?.name.charAt(0).toUpperCase() : '?'
    const firstLetter = mriRequest.patient?.name.charAt(0).toUpperCase()


    // function mapToMRIType(
    //     value?: string | null
    // ): MRIType | undefined {
    //     if (!value) return undefined

    //     if (Object.values(MRIType).includes(value as MRIType)) {
    //         return value as MRIType
    //     }

    //     return undefined
    // }

    // function mapToMRITypes(
    //     types?: { value: MRIType }[] | null
    // ): MRIType[] {
    //     if (!types || !Array.isArray(types)) return []

    //     return types
    //         .map(t => t.value)
    //         .filter((v): v is MRIType =>
    //             Object.values(MRIType).includes(v)
    //         )
    // }

    // function mapScansToMRITypes(scans?: MRIScan[] | null): MRIType[] {
    //     if (!scans) return []

    //     return scans.map(scan => scan.scanType)
    // }

    function mapScansToMRITypes(scans?: MRIScan[] | null): string[] {
        if (!scans) return []

        return scans.map(scan => scan.scanName) // ✅ use scanName
    }





    const editInitialData: (Partial<CreateMriRequestPayload> & { id?: string }) | undefined = mriRequest
        ? {
            id: mriRequest.id,

            patientName: mriRequest.patient?.name ?? "",
            patientUhid: mriRequest.patient?.uhid ?? "",
            patientPhone: mriRequest.patient?.phone ?? "",
            patientAltPhone: mriRequest.patient?.altPhone ?? "",
            patientEmail: mriRequest.patient?.email ?? null,

            // ✅ map null to undefined
            patientGender: mriRequest.patient?.gender ?? undefined,
            patientAge: mriRequest.patient?.age ?? undefined,

            city: mriRequest.patient?.city ?? undefined,
            state: mriRequest.patient?.state ?? undefined,
            patientAddress: mriRequest.patient?.address ?? undefined,

            // mriType mapping from previous step
            // mriType: mapToMRIType(mriRequest.mriType?.value),
            // mriType: mapToMRITypes(mriRequest.mriType),
            // mriType: mapScansToMRITypes(mriRequest.scans),
            scans: mriRequest.scans.map(scan => scan.id), // <- Use `id` here



            notes: mriRequest.notes ?? undefined,
        }
        : undefined


    const appointmentModalMode = mriRequest?.appointment ? "edit" : "create"

    return (
        <>
            <div className="flex flex-col md:h-[calc(100vh-64px)] p-2 gap-2 sm:p-4 sm:gap-4">
                <MriRequestHeaderComponent
                    mriRequest={mriRequest}
                    bgColor={bgColor}
                    firstLetter={firstLetter}
                    mriRequestStatuses={mriRequestStatuses}
                    isSaving={updateMriRequestMutation.isPending}
                    updateMriRequestMutation={updateMriRequestMutation}
                    openEditMriRequestModal={openEditMriRequestModal}
                    setOpenEditMriRequestModal={setOpenEditMriRequestModal}
                    openEditAppointmentModal={openEditAppointmentModal}
                    setOpenEditAppointmentModal={setOpenEditAppointmentModal}
                />

                <div className="flex flex-1 flex-col sm:flex-row gap-4 overflow-hidden">
                    <div className="flex flex-col gap-2 sm:gap-4 w-full sm:w-1/2 h-full">
                        {/* AppointmentDetails takes only the needed height */}
                        <div className="w-full">
                            <AppointmentDetailsComponent
                                mriRequest={mriRequest}
                                mriRequestStatuses={mriRequestStatuses}
                                isSaving={updateMriRequestMutation.isPending}
                                updateMriRequestMutation={updateMriRequestMutation}
                                setOpenEditAppointmentModal={setOpenEditAppointmentModal}
                            />
                        </div>

                        {/* PatientDetails takes remaining height */}
                        <div className="w-full flex-1 overflow-y-auto">
                            <PatientDetailsComponent
                                mriRequest={mriRequest}
                                mriRequestStatuses={mriRequestStatuses}
                                isSaving={updateMriRequestMutation.isPending}
                                updateMriRequestMutation={updateMriRequestMutation}
                            />
                        </div>
                    </div>

                    <div className="w-full sm:w-1/2 h-full overflow-y-auto">
                        <MriRequestDetailsComponent
                            mriRequest={mriRequest}
                            mriRequestStatuses={mriRequestStatuses}
                            isSaving={updateMriRequestMutation.isPending}
                            updateMriRequestMutation={updateMriRequestMutation}
                        />
                    </div>
                </div>

            </div>

            <AddMriRequestComponent
                open={openEditMriRequestModal}
                onOpenChange={setOpenEditMriRequestModal}
                mode="edit"
                initialData={editInitialData}
                mriRequest={mriRequest}
            />
            <AddAppointmentComponent
                open={openEditAppointmentModal}
                onOpenChange={setOpenEditAppointmentModal}
                mriRequestId={mriRequestId}
                // mode="edit"
                mode={appointmentModalMode}
                // initialData={mriRequest?.appointment}
                initialData={
                    mriRequest?.appointment
                        ? {
                            id: mriRequest.appointment?.id,
                            scheduledAt: new Date(
                                mriRequest.appointment?.scheduledAt
                            )
                                .toISOString()
                                .slice(0, 16), // for datetime-local
                            amount: mriRequest.appointment?.billing?.amount ?? 0,
                            discount: mriRequest.appointment?.billing?.discount ?? 0,
                            billId: mriRequest.appointment?.billing?.id,
                            place: mriRequest.appointment?.place,
                            status: mriRequest.appointment?.status
                        }
                        : undefined
                }
            />
        </>

    )
}
