"use client";

import Image from "next/image";
import * as React from "react";

export interface FileUploadFieldProps {
  id: string;
  label: string;
  required?: boolean;
  multiple?: boolean;
  maxSizeBytes?: number;
  maxSizeLabel?: string;
  accept?: string;
  fileName?: string | null;
  fileNames?: readonly string[];
  onFileAccepted?: (fileName: string) => void;
  onFilesAccepted?: (fileNames: string[]) => void;
  externalError?: string | null;
}

const FIVE_MB = 5 * 1024 * 1024;

export function FileUploadField({
  id,
  label,
  required = false,
  multiple = false,
  maxSizeBytes = FIVE_MB,
  maxSizeLabel = "PDF (5MB Max)",
  accept = "application/pdf,.pdf",
  fileName: controlledFileName,
  fileNames: controlledFileNames,
  onFileAccepted,
  onFilesAccepted,
  externalError,
}: FileUploadFieldProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [internalFileNames, setInternalFileNames] = React.useState<string[]>([]);
  const [internalError, setInternalError] = React.useState<string | null>(null);

  const activeFileNames =
    controlledFileNames !== undefined
      ? controlledFileNames
      : controlledFileName !== undefined
        ? controlledFileName
          ? [controlledFileName]
          : []
        : internalFileNames;

  const displayError = internalError ?? externalError ?? null;

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;

    const accepted: string[] = [];
    for (const file of files) {
      const isPdf =
        file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
      if (!isPdf) {
        setInternalError("Only PDF files are accepted.");
        setInternalFileNames([]);
        return;
      }
      if (file.size > maxSizeBytes) {
        setInternalError("File exceeds the 5MB maximum size.");
        setInternalFileNames([]);
        return;
      }
      accepted.push(file.name);
    }

    setInternalError(null);
    const nextNames = multiple
      ? Array.from(new Set([...activeFileNames, ...accepted]))
      : accepted.slice(0, 1);
    setInternalFileNames(nextNames);
    if (nextNames[0]) {
      onFileAccepted?.(nextNames[0]);
    }
    onFilesAccepted?.(nextNames);
  };

  return (
    <div className="flex w-full flex-col gap-2">
      <label
        htmlFor={id}
        className="flex items-center gap-0.5 text-[14px] font-normal leading-5 text-neutral-600"
      >
        <span>{label}</span>
        {required ? (
          <span aria-hidden="true" className="text-error">
            *
          </span>
        ) : null}
      </label>

      <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-2">
        <input
          ref={inputRef}
          id={id}
          type="file"
          multiple={multiple}
          accept={accept}
          onChange={handleFileChange}
          className="sr-only"
          aria-invalid={Boolean(displayError) || undefined}
          aria-describedby={displayError ? `${id}-error` : undefined}
        />

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex h-6 min-w-0 cursor-pointer items-center gap-1.5 rounded-[4px] text-[14px] font-medium leading-5 text-neutral-900 hover:underline"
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
          {activeFileNames.length > 0 ? (
            <span className="truncate text-brand-800">{activeFileNames.join(", ")}</span>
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

      {displayError ? (
        <p id={`${id}-error`} role="alert" className="text-[12px] leading-[18px] text-error-strong">
          {displayError}
        </p>
      ) : null}
    </div>
  );
}
