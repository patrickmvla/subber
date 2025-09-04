"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { FolderUp } from "lucide-react";

type FileSelectorProps = {
  onFilesSelected: (files: FileList) => void;
};

const FileSelector = ({ onFilesSelected }: FileSelectorProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      onFilesSelected(event.target.files);
    }
  };

  const handleButtonClick = () => {
    inputRef.current?.click();
  };

  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-2 rounded-lg border border-dashed shadow-sm p-12 text-center">
      <input
        type="file"
        className="hidden"
        ref={inputRef}
        onChange={handleFileChange}
        multiple
        webkitdirectory=""
      />
      <h3 className="text-2xl font-bold tracking-tight">No folder selected</h3>
      <p className="text-sm text-muted-foreground">
        Select a folder containing your video files to get started.
      </p>
      <Button className="mt-4" onClick={handleButtonClick}>
        <FolderUp className="mr-2 h-4 w-4" />
        Select Folder
      </Button>
    </div>
  );
};

export default FileSelector;