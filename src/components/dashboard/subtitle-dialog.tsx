"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ProcessedFile, SubtitleData } from "./data-table";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { api } from "@/lib/api-client";
import { toast } from "sonner";

type SubtitleDialogProps = {
  file: ProcessedFile | null;
  onClose: () => void;
};

const SubtitleDialog = ({ file, onClose }: SubtitleDialogProps) => {
  if (!file) return null;

  const getCredentials = () => ({
    apiKey: localStorage.getItem("OPENSUBTITLES_API_KEY") || undefined,
    username: localStorage.getItem("OPENSUBTITLES_USERNAME") || undefined,
    password: localStorage.getItem("OPENSUBTITLES_PASSWORD") || undefined,
  });

  const handleDownload = async (subtitle: SubtitleData) => {
    const credentials = getCredentials();
    const res = await api.download.$post({
      json: { file_id: subtitle.attributes.files[0].file_id, credentials },
    });

    if (res.ok) {
      const data = await res.json();
      const downloadLink = (data as { downloadLink: string }).downloadLink;

      const tempLink = document.createElement("a");
      tempLink.href = downloadLink;

      const fileName = file.file.name.split('.').slice(0, -1).join('.');
      const lang = subtitle.attributes.language;
      tempLink.setAttribute("download", `${fileName}.${lang}.srt`);
      
      document.body.appendChild(tempLink);
      tempLink.click();
      document.body.removeChild(tempLink);
    } else {
      toast.error("Failed to get download link.");
    }
  };

  return (
    <Dialog open={!!file} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle>{file.file.name}</DialogTitle>
          <DialogDescription>
            Found {file.data?.length ?? 0} subtitles.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto">
          {file.data?.map((subtitle) => (
            <div
              key={subtitle.id}
              className="flex items-center justify-between rounded-lg border p-3"
            >
              <div>
                <p className="font-medium">{subtitle.attributes.language}</p>
                <p className="text-sm text-muted-foreground">
                  Downloads: {subtitle.attributes.download_count} | Score:{" "}
                  {subtitle.attributes.ratings}
                </p>
              </div>
              <Button size="sm" onClick={() => handleDownload(subtitle)}>
                <Download className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SubtitleDialog;