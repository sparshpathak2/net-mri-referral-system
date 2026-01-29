"use client"

import * as React from "react"
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
    SheetFooter,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import toast from "react-hot-toast"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { IconPaperclip, IconTrash } from "@tabler/icons-react"

import { createQuickMriRequest } from "@/features/mri-requests/api/mri-request"

type Props = {
    open: boolean
    onOpenChange: (open: boolean) => void
}

export function AddQuickMriRequestComponent({ open, onOpenChange }: Props) {
    const queryClient = useQueryClient()

    const [files, setFiles] = React.useState<File[]>([])
    const inputRef = React.useRef<HTMLInputElement | null>(null)

    const mutation = useMutation({
        mutationFn: (data: FormData) => createQuickMriRequest(data),
        onSuccess: () => {
            toast.success("Quick MRI request submitted")
            queryClient.invalidateQueries({ queryKey: ["mriRequests"] })
            setFiles([])
            onOpenChange(false)
        },
        onError: () => {
            toast.error("Failed to create quick request")
        },
    })

    const onSubmit = () => {
        if (files.length === 0) {
            toast.error("Please upload at least one document")
            return
        }

        const formData = new FormData()
        files.forEach(file => formData.append("prescriptions", file))

        mutation.mutate(formData)
    }

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent side="right" className="w-full sm:max-w-[420px]">
                <SheetHeader className="border-b">
                    <SheetTitle>Quick MRI Request</SheetTitle>
                    <SheetDescription>
                        Upload prescription. Hospital admin will complete the details.
                    </SheetDescription>
                </SheetHeader>

                <div className="flex flex-col gap-4 p-4">
                    <div className="flex justify-between items-center">
                        <Label>Prescription / Referral</Label>

                        <input
                            type="file"
                            ref={inputRef}
                            className="hidden"
                            multiple
                            accept="image/*,application/pdf"
                            onChange={(e) => {
                                const files = e.target.files
                                if (!files) return
                                setFiles(prev => [...prev, ...Array.from(files)])
                                e.target.value = ""
                            }}
                        />

                        <Button size="sm" onClick={() => inputRef.current?.click()}>
                            Add
                        </Button>
                    </div>

                    {files.length === 0 && (
                        <p className="text-sm text-muted-foreground">
                            No documents uploaded
                        </p>
                    )}

                    {files.length > 0 && (
                        <div className="grid gap-2">
                            {files.map((file, index) => (
                                <div
                                    key={index}
                                    className="flex items-center gap-2 border rounded-md p-2 text-sm"
                                >
                                    <IconPaperclip className="w-4 h-4 shrink-0" />
                                    <span className="truncate flex-1">{file.name}</span>
                                    <IconTrash
                                        className="w-5 h-5 cursor-pointer"
                                        onClick={() =>
                                            setFiles(prev => prev.filter((_, i) => i !== index))
                                        }
                                    />
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <SheetFooter className="border-t">
                    <Button onClick={onSubmit} disabled={mutation.isPending}>
                        {mutation.isPending ? "Submitting..." : "Submit Request"}
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    )
}
