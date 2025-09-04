"use client";

import { useState, useEffect } from "react";
import {
  IconFile,
  IconFileCheck,
  IconFileX,
  IconHourglass,
} from "@tabler/icons-react";
import FileSelector from "@/components/dashboard/file-selector";
import { DataTable, ProcessedFile } from "@/components/dashboard/data-table";
import { columns } from "@/components/dashboard/columns";
import { calculateHash } from "@/lib/hash";
import { api } from "@/lib/api-client";
import SubtitleDialog from "@/components/dashboard/subtitle-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

const VIDEO_EXTENSIONS = ["mkv", "mp4", "avi", "mov", "wmv"];

const HomePage = () => {
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null);
  const [processedFiles, setProcessedFiles] = useState<ProcessedFile[]>([]);
  const [viewingFile, setViewingFile] = useState<ProcessedFile | null>(null);
  const [isFetchingAll, setIsFetchingAll] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });

  useEffect(() => {
    if (!selectedFiles) return;

    const processFiles = async () => {
      setProcessedFiles([]);
      const filesArray = Array.from(selectedFiles);
      const videoFiles = filesArray.filter((file) => {
        const extension = file.name.split(".").pop()?.toLowerCase();
        return extension && VIDEO_EXTENSIONS.includes(extension);
      });
      const processed = await Promise.all(
        videoFiles.map(async (file) => {
          const hash = await calculateHash(file);
          return { file, hash, status: "pending" as const };
        })
      );
      setProcessedFiles(processed);
    };

    processFiles();
  }, [selectedFiles]);

  const getCredentials = () => ({
    apiKey: localStorage.getItem("OPENSUBTITLES_API_KEY") || undefined,
    username: localStorage.getItem("OPENSUBTITLES_USERNAME") || undefined,
    password: localStorage.getItem("OPENSUBTITLES_PASSWORD") || undefined,
  });

  const handleFetchSubtitles = async (hash: string, index: number) => {
    setProcessedFiles((files) =>
      files.map((f, i) => (i === index ? { ...f, status: "loading" } : f))
    );

    const credentials = getCredentials();
    if (!credentials.apiKey) {
      toast.error("API Key not set. Please add it in Settings.");
      setProcessedFiles((files) =>
        files.map((f, i) => (i === index ? { ...f, status: "error" } : f))
      );
      return;
    }

    // Get the filename from the state using the index
    const filename = processedFiles[index].file.name;

    // Send the filename along with the hash
    const res = await api.subtitles.$post({
      json: { hash, filename, credentials },
    });
    if (!res.ok) {
      const errorData = (await res.json()) as { details?: string };
      toast.error(errorData.details || "Failed to fetch subtitles.");
      setProcessedFiles((files) =>
        files.map((f, i) => (i === index ? { ...f, status: "error" } : f))
      );
      return;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const data = (await res.json()) as { data: any[] };
    const newStatus = data.data && data.data.length > 0 ? "found" : "none";
    setProcessedFiles((files) =>
      files.map((f, i) =>
        i === index ? { ...f, status: newStatus, data: data.data } : f
      )
    );
  };

  const handleFetchAll = async () => {
    setIsFetchingAll(true);

    const pendingFiles = processedFiles
      .map((file, index) => ({ ...file, originalIndex: index }))
      .filter((file) => file.status === "pending");

    setProgress({ current: 0, total: pendingFiles.length });
    toast.info(`Starting batch fetch for ${pendingFiles.length} files...`);

    let foundCount = 0;
    for (let i = 0; i < pendingFiles.length; i++) {
      const file = pendingFiles[i];
      await handleFetchSubtitles(file.hash, file.originalIndex);
      setProcessedFiles((currentFiles) => {
        if (currentFiles[file.originalIndex].status === "found") {
          foundCount++;
        }
        return currentFiles;
      });
      setProgress({ current: i + 1, total: pendingFiles.length });
    }

    setIsFetchingAll(false);
    toast.success(
      `Batch process complete! Found subtitles for ${foundCount} files.`
    );
  };

  const tableMeta = {
    onFetchSubtitles: handleFetchSubtitles,
    onViewSubtitles: setViewingFile,
  };

  const stats = {
    total: processedFiles.length,
    found: processedFiles.filter((f) => f.status === "found").length,
    pending: processedFiles.filter((f) => f.status === "pending").length,
    errors: processedFiles.filter((f) => f.status === "error").length,
  };

  return (
    <>
      <SubtitleDialog file={viewingFile} onClose={() => setViewingFile(null)} />
      <main className="flex-1 space-y-4 p-4 sm:px-6 md:py-8">
        {processedFiles.length === 0 ? (
          <div className="flex h-[calc(100vh-var(--header-height)-6rem)] items-center justify-center">
            <FileSelector onFilesSelected={setSelectedFiles} />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Files
                  </CardTitle>
                  <IconFile className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.total}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Subtitles Found
                  </CardTitle>
                  <IconFileCheck className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.found}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending</CardTitle>
                  <IconHourglass className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.pending}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Errors</CardTitle>
                  <IconFileX className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.errors}</div>
                </CardContent>
              </Card>
            </div>
            <DataTable
              columns={columns}
              data={processedFiles}
              isFetchingAll={isFetchingAll}
              onFetchAll={handleFetchAll}
              meta={tableMeta}
              progress={progress}
            />
          </div>
        )}
      </main>
    </>
  );
};

export default HomePage;
