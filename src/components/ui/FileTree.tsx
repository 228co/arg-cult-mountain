import { ChevronRight, Folder, File, FileText, Lock, Image } from "lucide-react";
import { useState } from "react";
import type { FileItem as FileItemType } from "@/types/game";

interface FileTreeProps {
  files: FileItemType[];
  decryptedFiles: string[];
  onSelectFile: (file: FileItemType) => void;
  selectedFileId: string | null;
}

const FOLDER_ICONS: Record<string, React.ReactNode> = {
  "研究资料": <Folder size={14} className="text-cult-gold" />,
  "个人文件": <Folder size={14} className="text-cult-text-dim" />,
};

const FILE_ICONS: Record<string, React.ReactNode> = {
  txt: <FileText size={14} className="text-cult-text-dim" />,
  pdf: <File size={14} className="text-cult-red-bright" />,
  image: <Image size={14} className="text-cult-gold" />,
  encrypted: <Lock size={14} className="text-cult-red" />,
};

export function FileTree({ files, decryptedFiles, onSelectFile, selectedFileId }: FileTreeProps) {
  const folders = [...new Set(files.map((f) => f.folder))];

  return (
    <div className="space-y-1">
      {folders.map((folder) => {
        const folderFiles = files.filter((f) => f.folder === folder);
        return (
          <div key={folder}>
            <div className="flex items-center gap-1.5 px-2 py-1.5 font-mono text-xs text-cult-text-dim">
              <ChevronRight size={12} />
              {FOLDER_ICONS[folder] || <Folder size={14} />}
              <span>{folder}</span>
              <span className="text-cult-text-dim/50">({folderFiles.length})</span>
            </div>
            <div className="ml-4">
              {folderFiles.map((file) => (
                <button
                  key={file.id}
                  onClick={() => onSelectFile(file)}
                  className={`flex items-center gap-1.5 px-2 py-1.5 w-full text-left font-mono text-xs rounded transition-colors
                    ${selectedFileId === file.id
                      ? "bg-cult-red/20 text-cult-red-bright"
                      : "text-cult-text hover:bg-cult-border/50"
                    }`}
                >
                  {FILE_ICONS[file.type]}
                  <span className="truncate">{file.name}</span>
                  {file.type === "encrypted" && decryptedFiles.includes(file.id) && (
                    <span className="text-cult-gold text-[10px] ml-auto">已解密</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
