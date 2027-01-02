"use client";

import Image from "next/image";
import * as React from "react";

export interface FileUploadFieldProps {
  id: string;
  label: string;
  required?: boolean;
  allowImages?: boolean;
  maxSizeBytes?: number;
  maxSizeLabel?: string;
  accept?: string;
  fileName?: string | null;
  onFileAccepted?: (fileName: string) => void;
  externalError?: string | null;
}

const FIVE_MB = 5 * 1024 * 1024;

export function FileUploadField({
  id,
  label,
  required = false,
  allowImages = false,
  maxSizeBytes = FIVE_MB,
  maxSizeLabel,
  accept,
  fileName: controlledFileName,
  onFileAccepted,
  externalError,
}: FileUploadFieldProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [internalFileName, setInternalFileName] = React.useState<string | null>(null);
  const [internalError, setInternalError] = React.useState<string | null>(null);
  const fileName = controlledFileName !== undefined ? controlledFileName : internalFileName;
  const displayError = internalError ?? externalError ?? null;

  const resolvedAccept =
    accept ??
    (allowImages
      ? "application/pdf,.pdf,image/jpeg,.jpg,.jpeg,image/png,.png"
      : "application/pdf,.pdf");
  const resolvedMaxSizeLabel =
    maxSizeLabel ?? (allowImages ? "PDF, JPG, PNG (5MB Max)" : "PDF (5MB Max)");

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const lower = file.name.toLowerCase();
    const isPdf = file.type === "application/pdf" || lower.endsWith(".pdf");
    const isImage =
      file.type === "image/jpeg" ||
      file.type === "image/png" ||
      lower.endsWith(".jpg") ||
      lower.endsWith(".jpeg") ||
      lower.endsWith(".png");

    if (allowImages ? !isPdf && !isImage : !isPdf) {
      setInternalError(
        allowImages
          ? "Only PDF, JPG, or PNG files are accepted."
          : "Only PDF files are accepted.",
      );
      setInternalFileName(null);
      return;
    }
    if (file.size > maxSizeBytes) {
      setInternalError("File exceeds the 5MB maximum size.");
      setInternalFileName(null);
      return;
    }

    setInternalError(null);
    setInternalFileName(file.name);
    onFileAccepted?.(file.name);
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
          accept={resolvedAccept}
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
          {fileName ? (
            <span className="truncate text-brand-800">{fileName}</span>
          ) : (
            <span>
              <span className="text-brand-800">Upload</span> document(s)
            </span>
          )}
        </button>

        <span className="shrink-0 text-[12px] font-normal leading-[18px] text-neutral-500">
          {resolvedMaxSizeLabel}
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
