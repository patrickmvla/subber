"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { IconEye, IconLoader, IconSearch } from "@tabler/icons-react";
import { ProcessedFile } from "./data-table";

// This is the new type definition we are adding.
interface TableMeta {
  onFetchSubtitles: (hash: string, index: number) => void;
  onViewSubtitles: (file: ProcessedFile) => void;
}

const StatusBadge = ({ status }: { status: ProcessedFile["status"] }) => {
  const variant = {
    found: "default",
    pending: "secondary",
    loading: "outline",
    error: "destructive",
    none: "secondary",
  }[status] as "default" | "secondary" | "outline" | "destructive";

  return <Badge variant={variant}>{status}</Badge>;
};

export const columns: ColumnDef<ProcessedFile>[] = [
  {
    accessorKey: "file.name",
    header: "File Name",
    cell: ({ row }) => (
      <div className="font-medium">{row.original.file.name}</div>
    ),
  },
  {
    accessorKey: "hash",
    header: "Hash",
    cell: ({ row }) => (
      <div className="font-mono text-xs">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger>
              {row.original.hash.substring(0, 16)}...
            </TooltipTrigger>
            <TooltipContent>
              <p>{row.original.hash}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const { status, data } = row.original;
      if (status === "found") {
        return <Badge variant="default">{data?.length} found</Badge>;
      }
      return <StatusBadge status={status} />;
    },
  },
  {
    id: "actions",
    cell: ({ row, table }) => {
      const { status } = row.original;
      // The type assertion now works because TableMeta is defined.
      const { onFetchSubtitles, onViewSubtitles } =
        table.options.meta as TableMeta;

      if (status === "found") {
        return (
          <div className="text-right">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onViewSubtitles(row.original)}
            >
              <IconEye className="mr-2 h-4 w-4" />
              View
            </Button>
          </div>
        );
      }

      return (
        <div className="text-right">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onFetchSubtitles(row.original.hash, row.index)}
            disabled={status === "loading"}
          >
            {status === "loading" ? (
              <IconLoader className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <IconSearch className="mr-2 h-4 w-4" />
            )}
            Fetch
          </Button>
        </div>
      );
    },
  },
];