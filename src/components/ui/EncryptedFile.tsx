import { useState } from "react";
import { Lock, FileText } from "lucide-react";

interface EncryptedFileProps {
  fileName: string;
  password: string;
  content: string;
  onDecrypt: () => void;
  isDecrypted: boolean;
}

export function EncryptedFile({ fileName, password, content, onDecrypt, isDecrypted }: EncryptedFileProps) {
  const [input, setInput] = useState("");
  const [error, setError] = useState(false);

  const handleSubmit = () => {
    if (input === password) {
      onDecrypt();
      setError(false);
    } else {
      setError(true);
    }
  };

  if (isDecrypted) {
    return (
      <div className="p-4 font-mono text-sm text-cult-text whitespace-pre-wrap leading-relaxed">
        <div className="flex items-center gap-2 mb-3 text-cult-gold text-xs">
          <FileText size={14} />
          <span>解密成功 — {fileName}</span>
        </div>
        {content}
      </div>
    );
  }

  return (
    <div className="p-6 flex flex-col items-center gap-4">
      <Lock size={32} className="text-cult-red" />
      <p className="font-mono text-sm text-cult-text-dim text-center">
        此文件已加密。请输入密码以解密。
      </p>
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => { setInput(e.target.value); setError(false); }}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          placeholder="输入密码..."
          className="input-cult w-40"
        />
        <button onClick={handleSubmit} className="btn-cult">
          解密
        </button>
      </div>
      {error && (
        <p className="text-cult-red-bright text-xs font-mono">密码错误，请重试</p>
      )}
    </div>
  );
}
