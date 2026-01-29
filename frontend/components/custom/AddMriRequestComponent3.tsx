"use client"

import * as React from "react"
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Check } from "lucide-react"

import { useForm, Controller } from "react-hook-form"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import toast from "react-hot-toast"

import {
    CreateMriRequestPayload,
    MRIRequest,
} from "@/lib/types"

import {
    createMriRequest,
    editMriRequest,
    getAllScanPrices,
    getPatientByPhone,
} from "@/features/mri-requests/api/mri-request"

import { SessionContext } from "./SessionProvider"
import { IconPaperclip, IconTrash } from "@tabler/icons-react"
import { isInternalUser } from "@/lib/utils"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"

/* -------------------- TYPES -------------------- */

type BaseProps = {
    open: boolean
    onOpenChange: (open: boolean) => void
}

type CreateProps = BaseProps & {
    mode: "create"
    mriRequest?: never
    initialData?: never
}

type EditProps = BaseProps & {
    mode: "edit"
    mriRequest: MRIRequest
    initialData?: Partial<CreateMriRequestPayload> & { id?: string }
}

type ScanMaster = {
    id: string
    name: string
    basePrice: number
}

interface ScanMasterResponse {
    success: boolean;
    data: ScanMaster[];
}


type Props = CreateProps | EditProps

/* -------------------- COMPONENT -------------------- */

export function AddMriRequestComponent({
    open,
    onOpenChange,
    mode,
    initialData,
    mriRequest,
}: Props) {
    const queryClient = useQueryClient()
    const { user } = React.useContext(SessionContext)

    const [prescriptions, setPrescriptions] = React.useState<File[]>([])
    const prescriptionInputRef = React.useRef<HTMLInputElement | null>(null)
    const [reports, setReports] = React.useState<File[]>([])
    const reportsInputRef = React.useRef<HTMLInputElement | null>(null)
    const [search, setSearch] = React.useState("") // <-- add this

    // Track deletions of existing files
    const [deletedPrescriptionIds, setDeletedPrescriptionIds] = React.useState<string[]>([]);
    const [deletedReportIds, setDeletedReportIds] = React.useState<string[]>([]);

    const [isPatientExisting, setIsPatientExisting] = React.useState(false);
    const [autoFilled, setAutoFilled] = React.useState(false);
    const autoFillLockedRef = React.useRef(false);

    const hideField = isInternalUser(user?.role?.name);

    const {
        register,
        handleSubmit,
        reset,
        control,
        formState: { errors, isDirty },
        watch,
        setValue,
    } = useForm<CreateMriRequestPayload>({
        defaultValues: initialData,
    })

    /* -------------------- FETCH SCANS (MASTER) -------------------- */

    const { data: scansResponse, isLoading, error } = useQuery<ScanMasterResponse>({
        queryKey: ['scanMaster'],
        queryFn: getAllScanPrices,
    });

    // ✅ Log the scans properly
    console.log('Fetched scans:', scansResponse);

    // Raw list of scans
    const scans = scansResponse?.data ?? [];

    const filteredScans = React.useMemo(
        () =>
            scans.filter(scan =>
                scan.name.toLowerCase().includes(search.toLowerCase())
            ),
        [scans, search]
    );


    // const filteredScans = React.useMemo(() => {
    //     if (!scans) return [];
    //     return scans.filter(scan =>
    //         scan.name.toLowerCase().includes(search.toLowerCase())
    //     );
    // }, [scans, search]);

    // const filteredScans = React.useMemo(() => {
    //     if (!scans) return [];
    //     return scans.filter(scan =>
    //         scan.name.toLowerCase().includes(search.toLowerCase())
    //     );
    // }, [scans, search]);


    /* -------------------- EDIT MODE HYDRATION -------------------- */

    React.useEffect(() => {
        if (mode === "edit" && mriRequest) {
            reset({
                ...initialData,
                scans: mriRequest.scans.map(scan => scan.scanPriceId),
            })
        }
    }, [mode, mriRequest, initialData, reset])


    /* -------------------- SUBMIT -------------------- */

    const mutation = useMutation({
        mutationFn:
            mode === "edit"
                ? (data: FormData) => editMriRequest(initialData!.id!, data)
                : (data: FormData) => createMriRequest(data),

        onSuccess: () => {
            toast.success(mode === "edit" ? "MRI Request updated" : "MRI Request created")
            queryClient.invalidateQueries({ queryKey: ["mriRequests"] })
            queryClient.invalidateQueries({ queryKey: ["mriRequest"] })
            onOpenChange(false)
            reset()
            setPrescriptions([])
            setReports([])
        },
        onError: () => toast.error("Something went wrong"),
    })

    const hasFileChanges =
        prescriptions.length > 0 ||
        reports.length > 0 ||
        deletedPrescriptionIds.length > 0 ||
        deletedReportIds.length > 0;

    const onSubmit = (data: CreateMriRequestPayload) => {
        const formData = new FormData()

        Object.entries(data).forEach(([key, value]) => {
            if (value == null) return

            if (key === "scans" && Array.isArray(value)) {
                value.forEach(scanId => formData.append("scans[]", scanId))
                return
            }

            formData.append(key, String(value))
        })

        prescriptions.forEach(file => formData.append("prescriptions", file))
        reports.forEach(file => formData.append("reports", file))

        mutation.mutate(formData)
    }

    const visiblePrescriptions =
        mriRequest?.prescriptions?.filter(
            file => !deletedPrescriptionIds.includes(file.id)
        ) ?? []

    const visibleReports =
        mriRequest?.reports?.filter(
            file => !deletedReportIds.includes(file.id)
        ) ?? []

    // Delete existing prescription
    const handleDeletePrescription = (fileId: string) => {
        setDeletedPrescriptionIds(prev => [...prev, fileId]);
        setPrescriptions(prev => prev.filter(f => f.name !== fileId)); // optional if in UI
    }

    // Delete existing report
    const handleDeleteReport = (fileId: string) => {
        setDeletedReportIds(prev => [...prev, fileId]);
        setReports(prev => prev.filter(f => f.name !== fileId)); // optional if in UI
    }


    /* -------------------- RENDER -------------------- */

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="w-full sm:max-w-[720px]" side="right">
                <SheetHeader className="border-b">
                    <SheetTitle>
                        {mode === "edit" ? "Edit MRI Request" : "Create MRI Request"}
                    </SheetTitle>
                    <SheetDescription>
                        {mode === "edit"
                            ? "Update the details and save changes."
                            : "Fill in the details and click Save."}
                    </SheetDescription>
                </SheetHeader>

                <div className="flex flex-col flex-1 overflow-y-auto gap-6">
                    <form
                        id="mri-request-form"
                        onSubmit={handleSubmit(onSubmit)}
                        // className="grid sm:grid-cols-2 gap-4"
                        className="flex flex-col"
                    >
                        <div className="flex flex-col gap-5 p-4">
                            {/* <Label>
                                <IconUserPlus className="w-5 h-5" />
                                Patient Details
                            </Label> */}
                            <div className="grid sm:grid-cols-2 gap-4 items-start">

                                {/* Patient Name */}
                                {/* <div className="grid gap-2 items-start">
                                    <Label>Patient Name</Label>
                                    <Input
                                        {...register("patientName", {
                                            required: "Patient name is required",
                                        })}
                                    />
                                    {errors.patientName && (
                                        <p className="text-sm text-red-500">
                                            {errors.patientName.message}
                                        </p>
                                    )}
                                </div> */}

                                {/* UHID */}
                                {/* {!hideField && (
                                    <div className="grid gap-2">
                                        <Label>UHID</Label>
                                        <Input {...register("patientUhid")} />
                                    </div>
                                )} */}

                                {/* Phone */}
                                {/* <div className="grid gap-2">
                                    <Label>Phone Number</Label>
                                    <Input
                                        type="tel"
                                        {...register("patientPhone", {
                                            required: "Phone number is required",
                                            // pattern: {
                                            //     value: /^\+?\d{8,15}$/,
                                            //     message: "Invalid phone number",
                                            // },
                                            pattern: {
                                                value: /^(\+91)?\d{10}$/,
                                                message: "Invalid phone number",
                                            },

                                        })}
                                    />
                                    <Input
                                        type="tel"
                                        {...register("patientPhone", {
                                            required: "Phone number is required",
                                            pattern: {
                                                value: /^(\+91)?\d{10}$/,
                                                message: "Invalid phone number",
                                            },
                                            onChange: () => {
                                                setAutoFilled(false);
                                                setIsPatientExisting(false);
                                            },
                                        })}
                                    />

                                    <Input
                                        type="tel"
                                        {...register("patientPhone", {
                                            required: "Phone number is required",
                                            pattern: {
                                                value: /^(\+91)?\d{10}$/,
                                                message: "Invalid phone number",
                                            },
                                        })}
                                    />


                                    {errors.patientPhone && (
                                        <p className="text-sm text-red-500">
                                            {errors.patientPhone.message}
                                        </p>
                                    )}
                                </div> */}

                                <div className="grid gap-2">
                                    <Label>Phone Number</Label>
                                    <Input
                                        type="tel"
                                        {...register("patientPhone", {
                                            required: "Phone number is required",
                                            pattern: {
                                                value: /^(\+91)?\d{10}$/,
                                                message: "Invalid phone number",
                                            },
                                            onBlur: async (e) => {
                                                const digits = e.target.value.replace(/\D/g, "");
                                                if (digits.length !== 10) return;

                                                try {
                                                    const data = await getPatientByPhone(digits);

                                                    if (data.exists && data.patient) {
                                                        setValue("patientName", data.patient.name, {
                                                            shouldDirty: false,
                                                            shouldTouch: false,
                                                        });
                                                        setValue("patientUhid", data.patient.uhid, {
                                                            shouldDirty: false,
                                                            shouldTouch: false,
                                                        });
                                                        setIsPatientExisting(true);
                                                    } else {
                                                        setIsPatientExisting(false);
                                                    }
                                                } catch {
                                                    setIsPatientExisting(false);
                                                }
                                            },
                                        })}
                                    />
                                </div>




                                {/* {hideField && (
                                    <div className="grid gap-2 items-start">
                                        <Label>UHID</Label>
                                        <Input
                                            {...register("patientUhid", {
                                                required: hideField ? "UHID is required" : false,
                                            })}
                                        />
                                        {errors.patientUhid && (
                                            <p className="text-sm text-red-500">
                                                {errors.patientUhid.message}
                                            </p>
                                        )}
                                    </div>
                                )} */}

                                {/* Patient Name */}
                                {/* <div className="grid gap-2 items-start">
                                    <Label>Patient Name</Label>
                                    <Input
                                        {...register("patientName")}
                                        readOnly={isPatientExisting}
                                        className={isPatientExisting ? "bg-muted cursor-not-allowed" : ""}
                                    />
                                    <Input
                                        {...register("patientName")}
                                        readOnly={isPatientExisting && autoFilled}
                                        className={isPatientExisting && autoFilled ? "bg-muted cursor-not-allowed" : ""}
                                        onChange={(e) => {
                                            setAutoFilled(false);          // 🔥 break auto-fill
                                            setIsPatientExisting(false);   // 🔥 treat as new patient
                                            setValue("patientName", e.target.value, {
                                                shouldDirty: true,
                                                shouldTouch: true,
                                            });
                                        }}
                                    />

                                </div> */}

                                <div className="grid gap-2 items-start">
                                    <Label>Patient Name</Label>
                                    {/* <Controller
                                        control={control}
                                        name="patientName"
                                        render={({ field }) => (
                                            <Input
                                                {...field}
                                                readOnly={isPatientExisting && autoFilled}
                                                className={isPatientExisting && autoFilled ? "bg-muted cursor-not-allowed" : ""}
                                                onChange={(e) => {
                                                    setAutoFilled(false);
                                                    setIsPatientExisting(false);
                                                    field.onChange(e.target.value); // ✅ RHF state updated
                                                }}
                                            />
                                        )}
                                    /> */}
                                    {/* <Controller
                                        control={control}
                                        name="patientName"
                                        render={({ field }) => (
                                            <Input
                                                {...field}
                                                readOnly={isPatientExisting && autoFilled}
                                                className={isPatientExisting && autoFilled ? "bg-muted cursor-not-allowed" : ""}
                                                onChange={(e) => {
                                                    autoFillLockedRef.current = true; // 🔒 PERMANENT LOCK
                                                    setAutoFilled(false);
                                                    setIsPatientExisting(false);
                                                    field.onChange(e.target.value);
                                                }}
                                            />
                                        )}
                                    /> */}
                                    <Controller
                                        control={control}
                                        name="patientName"
                                        render={({ field }) => (
                                            <Input
                                                {...field}
                                                onChange={(e) => {
                                                    setIsPatientExisting(false);
                                                    field.onChange(e.target.value);
                                                }}
                                            />
                                        )}
                                    />


                                </div>



                                {/* UHID */}
                                {/* {hideField && (
                                    <div className="grid gap-2 items-start">
                                        <Label>UHID</Label>
                                        <Input
                                            {...register("patientUhid")}
                                            readOnly={isPatientExisting}
                                            className={isPatientExisting ? "bg-muted cursor-not-allowed" : ""}
                                        />
                                        <Input
                                            {...register("patientUhid")}
                                            readOnly={isPatientExisting && autoFilled}
                                            className={isPatientExisting && autoFilled ? "bg-muted cursor-not-allowed" : ""}
                                            onChange={(e) => {
                                                setAutoFilled(false);
                                                setIsPatientExisting(false);
                                                setValue("patientUhid", e.target.value, {
                                                    shouldDirty: true,
                                                    shouldTouch: true,
                                                });
                                            }}
                                        />

                                    </div>
                                )} */}

                                {hideField && (
                                    <div className="grid gap-2 items-start">
                                        <Label>UHID</Label>
                                        {/* <Controller
                                            control={control}
                                            name="patientUhid"
                                            render={({ field }) => (
                                                <Input
                                                    {...field}
                                                    readOnly={isPatientExisting && autoFilled}
                                                    className={isPatientExisting && autoFilled ? "bg-muted cursor-not-allowed" : ""}
                                                    onChange={(e) => {
                                                        setAutoFilled(false);
                                                        setIsPatientExisting(false);
                                                        field.onChange(e.target.value); // ✅ RHF state updated
                                                    }}
                                                />
                                            )}
                                        /> */}
                                        {/* <Controller
                                            control={control}
                                            name="patientUhid"
                                            render={({ field }) => (
                                                <Input
                                                    {...field}
                                                    readOnly={isPatientExisting && autoFilled}
                                                    className={isPatientExisting && autoFilled ? "bg-muted cursor-not-allowed" : ""}
                                                    onChange={(e) => {
                                                        autoFillLockedRef.current = true; // 🔒 PERMANENT LOCK
                                                        setAutoFilled(false);
                                                        setIsPatientExisting(false);
                                                        field.onChange(e.target.value);
                                                    }}
                                                />
                                            )}
                                        /> */}
                                        <Controller
                                            control={control}
                                            name="patientUhid"
                                            render={({ field }) => (
                                                <Input
                                                    {...field}
                                                    onChange={(e) => {
                                                        setIsPatientExisting(false);
                                                        field.onChange(e.target.value);
                                                    }}
                                                />
                                            )}
                                        />


                                    </div>
                                )}


                                {/* Alternate Phone */}
                                <div className="grid gap-2">
                                    <Label>Alternate Number</Label>
                                    <Input
                                        type="tel"
                                        {...register("patientAltPhone", {
                                            pattern: {
                                                value: /^\+?\d{8,15}$/,
                                                message: "Invalid phone number",
                                            },
                                        })}
                                    />
                                </div>

                                {/* Email */}
                                <div className="grid gap-2">
                                    <Label>Email</Label>
                                    <Input
                                        type="email"
                                        {...register("patientEmail", {
                                            pattern: {
                                                value:
                                                    /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                                message: "Invalid email",
                                            },
                                        })}
                                    />
                                </div>

                                {/* Gender */}
                                <div className="grid gap-2">
                                    <Label>Gender</Label>
                                    <Controller
                                        control={control}
                                        name="patientGender"
                                        render={({ field }) => (
                                            <Select
                                                value={field.value ?? ""}
                                                onValueChange={field.onChange}
                                            >
                                                <SelectTrigger className="w-full">
                                                    <SelectValue placeholder="Select gender" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="MALE">
                                                        Male
                                                    </SelectItem>
                                                    <SelectItem value="FEMALE">
                                                        Female
                                                    </SelectItem>
                                                    <SelectItem value="OTHER">
                                                        Other
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                        )}
                                    />
                                </div>

                                {/* MRI Type */}
                                {/* <div className="grid gap-2">
                                    <Label>MRI Type</Label>
                                    <Controller
                                        control={control}
                                        name="mriType"
                                        rules={{ required: "MRI type is required" }}
                                        render={({ field }) => (
                                            <Select
                                                value={field.value}
                                                onValueChange={field.onChange}
                                            >
                                                <SelectTrigger className="w-full">
                                                    <SelectValue placeholder="Select MRI type" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {Object.values(MRIType).map(
                                                        (type) => (
                                                            <SelectItem
                                                                key={type}
                                                                value={type}
                                                            >
                                                                {type.replaceAll(
                                                                    "_",
                                                                    " "
                                                                )}
                                                            </SelectItem>
                                                        )
                                                    )}
                                                </SelectContent>
                                            </Select>
                                        )}
                                    />
                                    {errors.mriType && (
                                        <p className="text-sm text-red-500">
                                            {errors.mriType.message}
                                        </p>
                                    )}
                                </div> */}

                                {/* <div className="grid gap-2">
                                    <Label>Select MRI Scans</Label>

                                    <Controller
                                        control={control}
                                        name="scans"
                                        rules={{ required: "At least one scan is required" }}
                                        render={({ field }) => {
                                            const selected: string[] = field.value ?? []

                                            return (
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button
                                                            variant="outline"
                                                            className="w-full justify-between min-h-[20px] h-auto px-2 py-[6.5px]"
                                                        >
                                                            {selected.length === 0 ? (
                                                                <span className="text-muted-foreground">Select MRI scans</span>
                                                            ) : (
                                                                <div className="flex flex-wrap gap-1">
                                                                    {selected.slice(0, 3).map(id => {
                                                                        const scan = scans.find(s => s.id === id)
                                                                        return (
                                                                            <span
                                                                                key={id}
                                                                                className="bg-muted text-xs px-2 py-0.5 rounded-full"
                                                                            >
                                                                                {scan?.name}
                                                                            </span>
                                                                        )
                                                                    })}
                                                                    {selected.length > 3 && (
                                                                        <span className="text-xs text-muted-foreground">
                                                                            +{selected.length - 3} more
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </Button>
                                                    </DropdownMenuTrigger>

                                                    <DropdownMenuContent
                                                        align="start"
                                                        className="w-[--radix-dropdown-menu-trigger-width] p-2"
                                                    >
                                                        <Input
                                                            placeholder="Search scans..."
                                                            className="mb-2"
                                                            onChange={(e) => setSearch(e.target.value)}
                                                        />

                                                        <div className="max-h-[260px] overflow-y-auto">
                                                            {filteredScans.map(scan => {
                                                                const isSelected = selected.includes(scan.id)

                                                                return (
                                                                    <div
                                                                        key={scan.id}
                                                                        onClick={() =>
                                                                            field.onChange(
                                                                                isSelected
                                                                                    ? selected.filter(v => v !== scan.id)
                                                                                    : [...selected, scan.id]
                                                                            )
                                                                        }
                                                                        className="flex items-center gap-2 px-2 py-1.5 cursor-pointer rounded-sm hover:bg-muted text-sm"
                                                                    >
                                                                        <Check className={`h-4 w-4 ${isSelected ? "opacity-100" : "opacity-0"}`} />
                                                                        {scan.name}
                                                                    </div>
                                                                )
                                                            })}
                                                        </div>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            )
                                        }}
                                    />


                                    {errors.scans && (
                                        <p className="text-sm text-red-500">{errors.scans.message}</p>
                                    )}
                                </div> */}

                                {/* SCANS */}
                                <div className="grid gap-2">
                                    <Label>Select MRI Scans</Label>

                                    <Controller
                                        control={control}
                                        name="scans"
                                        rules={{ required: "At least one scan is required" }}
                                        render={({ field }) => {
                                            const selected: string[] = field.value ?? []

                                            return (
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="outline" className="w-full justify-between">
                                                            {selected.length === 0
                                                                ? "Select MRI scans"
                                                                : `${selected.length} scan(s) selected`}
                                                        </Button>
                                                    </DropdownMenuTrigger>

                                                    <DropdownMenuContent className="w-[300px] p-2">
                                                        <Input
                                                            placeholder="Search scans..."
                                                            className="mb-2"
                                                            onChange={e => setSearch(e.target.value)}
                                                        />

                                                        <div className="max-h-[240px] overflow-y-auto">
                                                            {filteredScans.map(scan => {
                                                                const isSelected = selected.includes(scan.id)

                                                                return (
                                                                    <div
                                                                        key={scan.id}
                                                                        onClick={() =>
                                                                            field.onChange(
                                                                                isSelected
                                                                                    ? selected.filter(id => id !== scan.id)
                                                                                    : [...selected, scan.id]
                                                                            )
                                                                        }
                                                                        className="flex items-center gap-2 px-2 py-1.5 cursor-pointer hover:bg-muted"
                                                                    >
                                                                        <Check className={`h-4 w-4 ${isSelected ? "opacity-100" : "opacity-0"}`} />
                                                                        {scan.name}
                                                                    </div>
                                                                )
                                                            })}
                                                        </div>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            )
                                        }}
                                    />

                                    {errors.scans && (
                                        <p className="text-sm text-red-500">{errors.scans.message}</p>
                                    )}
                                </div>

                                {/* Age */}
                                <div className="grid gap-2">
                                    <Label>Age</Label>
                                    <Input
                                        type="number"
                                        {...register("patientAge", {
                                            valueAsNumber: true,
                                        })}
                                    />
                                </div>

                                {/* City */}
                                <div className="grid gap-2">
                                    <Label>City</Label>
                                    <Input {...register("city")} />
                                </div>

                                {/* State */}
                                <div className="grid gap-2">
                                    <Label>State</Label>
                                    <Input {...register("state")} />
                                </div>

                                {/* Address */}
                                {/* <div className="grid gap-2 sm:col-span-2"> */}
                                <div className="grid gap-2">
                                    <Label>Address</Label>
                                    <Input {...register("patientAddress")} />
                                </div>

                                {/* Notes */}
                                <div className="grid gap-2 sm:col-span-2">
                                    <Label>Notes</Label>
                                    <Textarea
                                        rows={4}
                                        placeholder="Clinical notes or instructions"
                                        {...register("notes")}
                                    />
                                </div>

                            </div>
                        </div>

                        <div className="flex flex-col w-full border-t gap-2 p-4">

                            <div className="flex justify-between w-full">
                                <Label>Prescriptions</Label>

                                <input
                                    type="file"
                                    ref={prescriptionInputRef}
                                    className="hidden"
                                    multiple
                                    accept="image/*,application/pdf"
                                    onChange={(e) => {
                                        const files = e.target.files
                                        if (!files) return

                                        setPrescriptions(prev => [...prev, ...Array.from(files)])
                                        e.target.value = ""
                                    }}
                                />

                                <Button
                                    size="sm"
                                    type="button"
                                    onClick={() => prescriptionInputRef.current?.click()}
                                >
                                    Add
                                </Button>
                            </div>

                            {/* Existing prescriptions (edit mode) */}
                            {mriRequest && visiblePrescriptions.length > 0 && (
                                visiblePrescriptions.length > 0 ? (
                                    <div className="grid sm:grid-cols-2 gap-2">
                                        {visiblePrescriptions.map((file, index) => (
                                            <div
                                                key={`${file.name}-${index}`}
                                                className="flex items-center gap-2 border rounded-md p-2 text-sm"
                                            >
                                                <div className="flex items-center gap-2 flex-1 min-w-0">
                                                    <IconPaperclip className="w-4 h-4 shrink-0" />
                                                    <a
                                                        href={file?.fileUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        download={file.name || `prescription-${file.id}`}
                                                        className="block w-full min-w-0 truncate text-sky-700 hover:underline"
                                                        title={file.name}
                                                    >
                                                        {file.name}
                                                    </a>
                                                    {/* <span className="truncate">{file.name}</span> */}
                                                </div>
                                                <IconTrash
                                                    className="w-5 h-5 shrink-0 cursor-pointer"
                                                    onClick={() => handleDeletePrescription(file.id)}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-sm text-muted-foreground">
                                        No prescriptions available
                                    </div>
                                )
                            )}



                            {prescriptions.length > 0 && (
                                <div className="grid sm:grid-cols-2 gap-2">
                                    {prescriptions.map((file, index) => (
                                        <div
                                            key={`${file.name}-${index}`}
                                            className="flex items-center gap-2 border rounded-md p-2 text-sm"
                                        >
                                            {/* Left content */}
                                            <div className="flex items-center gap-2 flex-1 min-w-0">
                                                <IconPaperclip className="w-4 h-4 shrink-0" />
                                                <span className="truncate">{file.name}</span>
                                            </div>

                                            {/* Trash icon (never shrink) */}
                                            <IconTrash
                                                className="w-5 h-5 shrink-0 cursor-pointer"
                                                onClick={() =>
                                                    setPrescriptions(prev =>
                                                        prev.filter((_, i) => i !== index)
                                                    )
                                                }
                                            />
                                        </div>
                                    ))}
                                </div>
                            )}


                        </div>


                        {mode === "edit" && (
                            <div className="flex flex-col w-full border-t gap-2 p-4">
                                <div className="flex justify-between w-full">
                                    <Label>Reports</Label>

                                    <input
                                        type="file"
                                        ref={reportsInputRef}
                                        className="hidden"
                                        multiple
                                        accept="image/*,application/pdf"
                                        onChange={(e) => {
                                            const files = e.target.files
                                            if (!files) return

                                            setReports(prev => [...prev, ...Array.from(files)])
                                            e.target.value = ""
                                        }}
                                    />

                                    <Button
                                        size="sm"
                                        type="button"
                                        onClick={() => reportsInputRef.current?.click()}
                                    >
                                        Add
                                    </Button>
                                </div>


                                {mriRequest && visibleReports.length > 0 && (
                                    visibleReports.length > 0 ? (
                                        <div className="grid sm:grid-cols-2 gap-2">
                                            {visibleReports.map((file, index) => (
                                                <div
                                                    key={`${file.name}-${index}`}
                                                    className="flex items-center gap-2 border rounded-md p-2 text-sm"
                                                >
                                                    <div className="flex items-center gap-2 flex-1 min-w-0">
                                                        <IconPaperclip className="w-4 h-4 shrink-0" />
                                                        <a
                                                            href={file?.fileUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            download={file.name || `prescription-${file.id}`}
                                                            className="ml-2 block w-full min-w-0 truncate text-sky-700 hover:underline"
                                                            title={file.name}
                                                        >
                                                            {file.name}
                                                        </a>
                                                    </div>
                                                    <IconTrash
                                                        className="w-5 h-5 shrink-0 cursor-pointer"
                                                        onClick={() => handleDeleteReport(file.id)}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-sm text-muted-foreground">
                                            No reports available
                                        </div>
                                    )
                                )}


                                {reports.length > 0 && (
                                    <div className="grid sm:grid-cols-2 gap-2">
                                        {reports.map((file, index) => (
                                            <div
                                                key={`${file.name}-${index}`}
                                                className="flex items-center gap-2 border rounded-md p-2 text-sm"
                                            >
                                                {/* Left content */}
                                                <div className="flex items-center gap-2 flex-1 min-w-0">
                                                    <IconPaperclip className="w-4 h-4 shrink-0" />
                                                    <span className="truncate">{file.name}</span>
                                                </div>

                                                {/* Trash icon (never shrink) */}
                                                <IconTrash
                                                    className="w-5 h-5 shrink-0 cursor-pointer"
                                                    onClick={() =>
                                                        setReports(prev =>
                                                            prev.filter((_, i) => i !== index)
                                                        )
                                                    }
                                                />
                                            </div>
                                        ))}
                                    </div>
                                )}

                            </div>
                        )}

                    </form>
                </div>

                <SheetFooter className="border-t pt-4">
                    <Button
                        type="submit"
                        form="mri-request-form"
                        disabled={mode === "edit" && !isDirty && !hasFileChanges}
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
            </SheetContent >
        </Sheet >
    )
}

