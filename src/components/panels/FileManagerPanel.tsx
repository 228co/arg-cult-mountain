import { useState, useMemo } from "react";
import { FileText, Image, Lock, File } from "lucide-react";
import { files } from "@/data/files";
import type { FileItem } from "@/types/game";
import { FileTree } from "@/components/ui/FileTree";
import { EncryptedFile } from "@/components/ui/EncryptedFile";
import { useGameStore } from "@/store/useGameStore";

const TYPE_ICONS: Record<FileItem["type"], React.ReactNode> = {
  txt: <FileText size={20} />,
  pdf: <File size={20} />,
  image: <Image size={20} />,
  encrypted: <Lock size={20} />,
};

const TYPE_LABELS: Record<FileItem["type"], string> = {
  txt: "文本文件",
  pdf: "PDF 文档",
  image: "图片文件",
  encrypted: "加密文件",
};

export function FileManagerPanel() {
  const { decryptedFiles, unlockedItems, decryptFile, viewItem, discoverClue, checkAndUnlock } =
    useGameStore();
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);

  // ========== 过滤可见文件 ==========
  const visibleFiles = useMemo(() => {
    return files.filter((f) => {
      if (!f.unlockCondition) return true;
      return unlockedItems.includes(f.unlockCondition);
    });
  }, [unlockedItems]);

  // ========== 当前选中文件 ==========
  const selectedFile = useMemo(() => {
    if (!selectedFileId) return null;
    return visibleFiles.find((f) => f.id === selectedFileId) ?? null;
  }, [selectedFileId, visibleFiles]);

  // ========== 选择文件 ==========
  const handleSelectFile = (file: FileItem) => {
    setSelectedFileId(file.id);
    viewItem(file.id);
  };

  // ========== 解密回调 ==========
  const handleDecrypt = (file: FileItem) => {
    decryptFile(file.id);
    if (file.id === "file_cult_doc") {
      discoverClue("clue_cult_doc");
    }
    checkAndUnlock();
  };

  // ========== 渲染文件内容 ==========
  const renderFileContent = () => {
    if (!selectedFile) return null;

    switch (selectedFile.type) {
      case "txt":
        return (
          <div className="p-4 font-mono text-sm text-cult-text whitespace-pre-wrap leading-relaxed">
            {selectedFile.content}
          </div>
        );

      case "pdf":
        return (
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2 py-0.5 bg-cult-red/20 text-cult-red-bright text-[10px] font-mono border border-cult-red/30 rounded">
                PDF
              </span>
            </div>
            <div className="font-mono text-sm text-cult-text whitespace-pre-wrap leading-relaxed">
              {selectedFile.content}
            </div>
          </div>
        );

      case "image":
        return (
          <div className="p-4">
            <div className="p-6 border border-dashed border-cult-border rounded flex flex-col items-center gap-3">
              <Image size={32} className="text-cult-text-dim" />
              <p className="font-mono text-sm text-cult-text-dim text-center">
                {selectedFile.content}
              </p>
            </div>
          </div>
        );

      case "encrypted":
        return (
          <EncryptedFile
            fileName={selectedFile.name}
            password={selectedFile.password ?? ""}
            content={selectedFile.content}
            isDecrypted={decryptedFiles.includes(selectedFile.id)}
            onDecrypt={() => handleDecrypt(selectedFile)}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="h-full flex bg-cult-bg overflow-hidden">
      {/* ===== 左侧文件树 ===== */}
      <div className="w-[240px] flex-shrink-0 border-r border-cult-border bg-cult-surface flex flex-col">
        <div className="px-4 py-3 border-b border-cult-border">
          <h2 className="text-xs font-mono text-cult-text-dim uppercase tracking-wider">
            文件管理器
          </h2>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          <FileTree
            files={visibleFiles}
            decryptedFiles={decryptedFiles}
            onSelectFile={handleSelectFile}
            selectedFileId={selectedFileId}
          />
        </div>
      </div>

      {/* ===== 右侧内容区 ===== */}
      <div className="flex-1 flex flex-col min-w-0">
        {selectedFile ? (
          <>
            {/* 文件头部 */}
            <div className="px-4 py-3 border-b border-cult-border bg-cult-surface flex items-center gap-3 flex-shrink-0">
              <span
                className={
                  selectedFile.type === "encrypted"
                    ? "text-cult-red"
                    : selectedFile.type === "pdf"
                      ? "text-cult-red-bright"
                      : selectedFile.type === "image"
                        ? "text-cult-gold"
                        : "text-cult-text-dim"
                }
              >
                {TYPE_ICONS[selectedFile.type]}
              </span>
              <div>
                <span className="text-sm font-mono text-cult-text-bright">
                  {selectedFile.name}
                </span>
                <span className="ml-2 text-[10px] font-mono text-cult-text-dim">
                  {TYPE_LABELS[selectedFile.type]}
                </span>
              </div>
            </div>

            {/* 文件内容 */}
            <div className="flex-1 overflow-y-auto">{renderFileContent()}</div>
          </>
        ) : (
          /* 空状态 */
          <div className="flex-1 flex items-center justify-center">
            <p className="text-xs font-mono text-cult-text-dim/50">选择一个文件</p>
          </div>
        )}
      </div>
    </div>
  );
}
