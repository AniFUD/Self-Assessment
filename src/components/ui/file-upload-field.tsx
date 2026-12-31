"use client";

import Image from "next/image";
import * as React from "react";

export interface FileUploadFieldProps {
  id: string;
  label: string;
  maxSizeBytes?: number;
  maxSizeLabel?: string;
  accept?: string;
  fileName?: string | null;
  onFileAccepted?: (fileName: string) => void;
}

const FIVE_MB = 5 * 1024 * 1024;

export function FileUploadField({
  id,
  label,
  maxSizeBytes = FIVE_MB,
  maxSizeLabel = "PDF (5MB Max)",
  accept = "application/pdf,.pdf",
  fileName: controlledFileName,
  onFileAccepted,
}: FileUploadFieldProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [internalFileName, setInternalFileName] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const fileName = controlledFileName !== undefined ? controlledFileName : internalFileName;

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const isPdf =
      file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setError("Only PDF files are accepted.");
      setInternalFileName(null);
      return;
    }
    if (file.size > maxSizeBytes) {
      setError("File exceeds the 5MB maximum size.");
      setInternalFileName(null);
      return;
    }

    setError(null);
    setInternalFileName(file.name);
    onFileAccepted?.(file.name);
  };

  return (
    <div className="flex w-full flex-col gap-2">
      <label
        htmlFor={id}
        className="text-[14px] font-normal leading-5 text-neutral-600"
      >
        {label}
      </label>

      <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-2">
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          className="sr-only"
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? `${id}-error` : undefined}
        />

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-[4px] text-[14px] font-medium leading-5 text-neutral-900 hover:underline"
        >
          {/* Official Figma Upload Icon (a1f60b304c14ae32.svg) */}
          <Image
            src="/assets/figma/a1f60b304c14ae32.svg"
            alt=""
            aria-hidden="true"
            width={16}
            height={16}
            unoptimized
            className="h-4 w-4 shrink-0"
          />
          {fileName ? (
            <span className="truncate text-brand-800">{fileName}</span>
          ) : (
            <span>
              <span className="text-brand-800">Upload</span> document(s)
            </span>
          )}
        </button>

        <span className="shrink-0 text-[12px] font-normal leading-[18px] text-neutral-500">
          {maxSizeLabel}
        </span>
      </div>

      {error ? (
        <p id={`${id}-error`} role="alert" className="text-[12px] leading-[18px] text-error-strong">
          {error}
        </p>
      ) : null}
    </div>
  );
}
