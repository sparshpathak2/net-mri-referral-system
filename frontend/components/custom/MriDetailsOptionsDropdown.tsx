import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MRIRequest } from "@/lib/types"
import { IconDotsVertical } from "@tabler/icons-react"
import { SessionContext } from "./SessionProvider"
import { useContext } from "react"
import { isExternalUser, isInternalUser } from "@/lib/utils"

interface Props {
    mriRequest: MRIRequest
    // open: boolean
    onOpenChange: (open: boolean) => void
    openEditMriRequestModal: boolean
    setOpenEditMriRequestModal: (open: boolean) => void
    openEditAppointmentModal: boolean
    setOpenEditAppointmentModal: (open: boolean) => void
}

export function MriDetailsOptionsDropdownComponent({ mriRequest, setOpenEditMriRequestModal, openEditAppointmentModal, setOpenEditAppointmentModal }: Props) {
    const { user, loading, refreshSession } = useContext(SessionContext)
    const isInternal = isInternalUser(user?.role?.name);

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild className="focus:ring-0 focus:ring-offset-0 focus:outline-none">
                <Button
                    size="sm"
                    // className="
                    //     rounded-l-none
                    //     border-l-white 
                    //     border-l-1 
                    //     focus-visible:outline-none
                    //     focus-visible:ring-0
                    //     focus-visible:ring-offset-0
                    // "
                    className={`
                        focus-visible:outline-none
                        focus-visible:ring-0
                        focus-visible:ring-offset-0
                        ${!isInternal ? "" : "rounded-l-none border-l-white border-l-1"}
                    `}
                >
                    <IconDotsVertical className="text-white" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-48" align="end">
                {/* <DropdownMenuLabel>My Account</DropdownMenuLabel> */}
                <DropdownMenuGroup>
                    {!mriRequest?.appointment?.billing?.id &&
                        <DropdownMenuItem onClick={() => setOpenEditMriRequestModal(true)}>
                            Edit MRI Details
                            {/* <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut> */}
                        </DropdownMenuItem>
                    }
                    {isInternal &&
                        <DropdownMenuItem onClick={() => setOpenEditAppointmentModal(true)}>
                            {mriRequest?.appointment?.id ? "Edit Appointment" : "Create Appointment"}
                        </DropdownMenuItem>
                    }
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
