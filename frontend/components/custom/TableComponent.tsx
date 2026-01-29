import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { TableColumn } from "@/lib/types"
import { cn } from "@/lib/utils"

interface Props<T> {
  columns: TableColumn<T>[]
  data: T[]
  caption?: string
  footer?: React.ReactNode
  rowKey: (row: T) => string
}

export function TableComponent<T>({
  columns,
  data,
  caption,
  footer,
  rowKey,
}: Props<T>) {
  return (
    // <div className="relative w-full overflow-x-auto">
    <div className="relative w-full overflow-x-hidden">

      {/* <Table> */}
      {/* <Table className="w-full"> */}
      <Table className="w-full table-fixed">

        {/* ✅ THIS IS EXACTLY WHERE colgroup GOES */}
        <colgroup>
          {columns.map((col) => (
            <col
              key={col.key}
              style={{ width: col.width ?? "auto" }}
            />
          ))}
        </colgroup>

        {caption && <caption className="text-sm text-muted-foreground">{caption}</caption>}

        <TableHeader>
          <TableRow>
            {columns?.map((col) => (
              <TableHead key={col.key}
                // className={col.headerClassName}
                className={cn(
                  "whitespace-normal break-words",
                  col.headerClassName
                )}
              >
                {col.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>

        <TableBody>
          {data?.map((row) => (
            <TableRow key={rowKey(row)}>
              {columns?.map((col) => (
                <TableCell
                  key={col.key}
                  // className={col.cellClassName}
                  className={cn(
                    "whitespace-normal break-words align-top",
                    col.cellClassName
                  )}
                >
                  {col.cell(row)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>

        {/* {footer && (
          <TableFooter>
            <TableRow>{footer}</TableRow>
          </TableFooter>
        )} */}

        {footer && (
          <TableFooter>
            <TableRow className="[&_td]:whitespace-normal [&_td]:break-words [&_td]:align-top">
              {footer}
            </TableRow>
          </TableFooter>
        )}


      </Table>
    </div>
  )
}
