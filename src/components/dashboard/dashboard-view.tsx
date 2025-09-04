"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Eye, Loader2, Search } from "lucide-react";

export type SubtitleData = {
  id: string;
  attributes: {
    language: string;
    download_count: number;
    ratings: number;
    feature_details: {
      movie_name: string;
    };
    files: Array<{
      file_id: number;
      file_name: string;
    }>;
  };
};

export type ProcessedFile = {
  file: File;
  hash: string;
  status: "pending" | "loading" | "found" | "error" | "none";
  data?: SubtitleData[];
};

type DashboardViewProps = {
  files: ProcessedFile[];
  isFetchingAll: boolean;
  onFetchSubtitles: (hash: string, index: number) => void;
  onViewSubtitles: (file: ProcessedFile) => void;
  onFetchAll: () => void;
};

const StatusBadge = ({ status }: { status: ProcessedFile["status"] }) => {
  // The fix is on the next line:
  const variant = {
    found: "default",
    pending: "secondary",
    loading: "outline",
    error: "destructive",
    none: "secondary",
  }[status] as "default" | "secondary" | "outline" | "destructive";

  return <Badge variant={variant}>{status}</Badge>;
};

const DashboardView = ({
  files,
  isFetchingAll,
  onFetchSubtitles,
  onViewSubtitles,
  onFetchAll,
}: DashboardViewProps) => {
  const pendingCount = files.filter((f) => f.status === "pending").length;

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>File Analysis</CardTitle>
            <CardDescription>
              Found {files.length} video files in the selected folder.
            </CardDescription>
          </div>
          <Button onClick={onFetchAll} disabled={isFetchingAll || pendingCount === 0}>
            {isFetchingAll ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Search className="mr-2 h-4 w-4" />
            )}
            Fetch All ({pendingCount})
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>File Name</TableHead>
              <TableHead>Hash</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {files.map((processedFile, index) => (
              <TableRow key={processedFile.file.name}>
                <TableCell className="font-medium">
                  {processedFile.file.name}
                </TableCell>
                <TableCell className="font-mono text-xs">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        {processedFile.hash.substring(0, 16)}...
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{processedFile.hash}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </TableCell>
                <TableCell>
                  <StatusBadge status={processedFile.status} />
                </TableCell>
                <TableCell className="text-right">
                  {processedFile.status === "found" ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onViewSubtitles(processedFile)}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View ({processedFile.data?.length})
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        onFetchSubtitles(processedFile.hash, index)
                      }
                      disabled={processedFile.status === "loading"}
                    >
                      {processedFile.status === "loading" ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Search className="mr-2 h-4 w-4" />
                      )}
                      Fetch
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default DashboardView;