"use client";

import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  IconLoader,
  IconPlayerTrackNextFilled,
  IconPlayerTrackPrevFilled,
  IconSearch,
} from "@tabler/icons-react";
import { Progress } from "@/components/ui/progress";

export type SubtitleData = {
  id: string;
  attributes: {
    language: string;
    download_count: number;
    ratings: number;
    feature_details: { movie_name: string };
    files: Array<{ file_id: number; file_name: string }>;
  };
};

export type ProcessedFile = {
  file: File;
  hash: string;
  status: "pending" | "loading" | "found" | "error" | "none";
  data?: SubtitleData[];
};

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  isFetchingAll: boolean;
  onFetchAll: () => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  meta: any;
  progress: { current: number; total: number };
}

export const DataTable = <TData, TValue>({
  columns,
  data,
  isFetchingAll,
  onFetchAll,
  meta,
  progress,
}: DataTableProps<TData, TValue>) => {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    meta,
  });

  const pendingCount = (data as ProcessedFile[]).filter(
    (f) => f.status === "pending"
  ).length;

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>File Analysis</CardTitle>
            {isFetchingAll ? (
              <CardDescription>
                Fetching subtitles... {progress.current} of {progress.total}{" "}
                processed.
              </CardDescription>
            ) : (
              <CardDescription>
                Found {data.length} video files in the selected folder.
              </CardDescription>
            )}
          </div>
          <Button
            onClick={onFetchAll}
            disabled={isFetchingAll || pendingCount === 0}
          >
            {isFetchingAll ? (
              <IconLoader className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <IconSearch className="mr-2 h-4 w-4" />
            )}
            {isFetchingAll ? `Processing...` : `Fetch All (${pendingCount})`}
          </Button>
        </div>
        {isFetchingAll && (
          <Progress
            value={(progress.current / progress.total) * 100}
            className="mt-2"
          />
        )}
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && "selected"}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center"
                  >
                    No results.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <div className="flex items-center justify-end space-x-2 py-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            <IconPlayerTrackPrevFilled className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            <IconPlayerTrackNextFilled className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
