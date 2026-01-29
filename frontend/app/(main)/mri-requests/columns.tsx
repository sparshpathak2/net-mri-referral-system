import {
  leadCategoryColors,
  leadStatusColors,
  mriStatusColors
} from "@/app/constants/constants";
import { Badge } from "@/components/ui/badge";
import { MRIRequest, MRIRequestStatusOption } from "@/lib/types";
import { renderCategoryIcon } from "@/lib/utils";
import { ColumnDef } from "@tanstack/react-table";
import { useContext } from "react";
import { SessionContext } from "@/components/custom/SessionProvider";



export const mriRequestsColumns: ColumnDef<MRIRequest>[] = [
  {
    id: "serial",
    header: "No",
    cell: ({ row }) => row.index + 1,
    enableSorting: false,
    enableHiding: false,
  },

  {
    accessorKey: "id",
    header: "Request ID",
    cell: ({ row }) => {
      const mriRequest = row.original; // ✅ get the current MRI request
      return (
        <a
          href={`/mri-requests/${mriRequest.id}`} // use mriRequest.id here
          className="text-sky-700 hover:underline"
        >
          {mriRequest.id}
        </a>
      );
    },
  },


  {
    id: "patientName",
    header: "Patient",
    cell: ({ row }) => {
      const patient = row.original.patient;
      const mriRequest = row.original;
      return (
        <div>
          <div>{patient?.name || "-"}</div>
          {/* <a
            href={`/mri-requests/${mriRequest.id}`}
            className="text-sky-700 hover:underline"
          >
            {patient?.name || "-"}
          </a> */}
        </div>
      );
    },
  },

  {
    id: "patientUhid",
    header: "Patient UHID",
    cell: ({ row }) => {
      const patient = row.original.patient;

      return (
        <div>
          <div className="">
            {patient?.uhid || "-"}
          </div>
        </div>
      );
    },
  },


  {
    id: "patientPhone",
    header: "Phone",
    cell: ({ row }) => row.original.patient?.phone || "-",
  },

  {
    accessorKey: "mriType",
    header: "MRI Type",
    cell: ({ row }) => {
      const typeObj = row.getValue("mriType") as { value: string; label: string };
      const typeLabel = typeObj?.label || "";
      return <div>{typeLabel}</div>;
    },
  },


  // {
  //   accessorKey: "status",
  //   header: "Status",
  //   cell: ({ row }) => {
  //     const status = row.getValue("status") as string;
  //     const color =
  //       mriStatusColors[status] || "bg-gray-100 text-gray-700";

  //     return (
  //       <Badge className={`capitalize ${color}`}>
  //         {status.replaceAll("_", " ")}
  //       </Badge>
  //     );
  //   },
  // },

  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      // row.getValue("status") now returns MRIRequestStatusOption
      const statusObj = row.getValue("status") as MRIRequestStatusOption;
      const statusValue = statusObj?.value || ""; // enum value, used for color mapping
      const statusLabel = statusObj?.label || ""; // readable label

      const color = mriStatusColors[statusValue] || "bg-gray-100 text-gray-700";

      return (
        <Badge className={`capitalize ${color}`}>
          {statusLabel} {/* already readable */}
        </Badge>
      );
    },
  },


  {
    id: "referredBy",
    header: "Referred By",
    cell: ({ row }) => row.original.referredByDoctorName || "-",
  },

  {
    id: "assignedTo",
    header: "Assigned To",
    cell: ({ row }) => row.original.assignedToName || "-",
  },

  {
    id: "appointment",
    header: "Appointment",
    cell: ({ row }) => {
      const appt = row.original.appointment;
      if (!appt) return <span>-</span>;

      return (
        <div className="text-sm">
          {new Date(appt.scheduledAt).toLocaleString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </div>
      );
    },
  },

  {
    accessorKey: "createdAt",
    header: "Created At",
    cell: ({ row }) => {
      const date = row.getValue("createdAt") as string;
      return (
        <span className="whitespace-nowrap">
          {/* {new Date(date).toLocaleString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })} */}
          {new Date(date).toLocaleString("en-GB", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: false, // ✅ 24-hour format
          })}
        </span>
      );
    },
  },
];
