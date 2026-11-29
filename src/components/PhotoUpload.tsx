"use client";

import React, { useRef, useState } from "react";
import { ImagePlus, RefreshCw, RotateCcw, Trash2, UploadCloud } from "lucide-react";
import {
  getOptimizedImageUrl,
  isCloudinaryConfigured,
  uploadComplaintImage,
  type UploadResult,
} from "@/lib/cloudinary";

interface PhotoUploadProps {
  value: UploadResult | null;
  onChange: (result: UploadResult | null) => void;
}

export function PhotoUpload({ value, onChange }: PhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const runUpload = async (file: File) => {
    setSelectedFile(file);
    setError(null);
    setUploading(true);
    setProgress(5);

    try {
      const result = await uploadComplaintImage(file, (pct) => {
        setProgress(pct);
      });
      onChange(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Upload failed. Please retry."
      );
      onChange(null);
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    void runUpload(file);
    e.target.value = "";
  };

  const handleRemove = () => {
    setSelectedFile(null);
    setError(null);
    setProgress(0);
    onChange(null);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-[#111827]">
          Photo evidence <span className="text-[#DC2626]">*</span>
        </label>
        <span className="text-xs text-[#4B5563]">
          {isCloudinaryConfigured()
            ? "Direct Cloudinary upload · JPG/PNG/WebP · Max 5 MB"
            : "Mock photo storage active · JPG/PNG/WebP · Max 5 MB"}
        </span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Upload complaint photo"
      />

      {!value && !uploading && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex min-h-[156px] w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#D1D5DB] bg-[#F7F8FA] p-6 text-center transition-colors hover:border-[#14325C] hover:bg-white"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white text-[#14325C]">
            <ImagePlus className="h-5 w-5" strokeWidth={1.5} />
          </div>
          <p className="text-sm font-medium text-[#111827]">
            Click to upload a photo of the issue
          </p>
          <p className="text-xs text-[#4B5563]">
            Automatically resized to 1600px before upload
          </p>
        </button>
      )}

      {uploading && (
        <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#111827]">
            <span className="inline-flex items-center gap-2">
              <UploadCloud className="h-4 w-4 text-[#14325C]" strokeWidth={1.5} />
              Compressing &amp; uploading photo...
            </span>
            <span className="tabular-nums">{progress}%</span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
            <div
              className="h-full rounded-full bg-[#14325C] transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {value && !uploading && (
        <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
          <div className="relative h-56 w-full bg-[#F7F8FA]">
            <img
              src={getOptimizedImageUrl(value.secure_url, 800)}
              alt="Uploaded civic grievance preview"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] px-4 py-3">
            <p className="truncate text-xs text-[#4B5563]">
              ID: <span className="font-mono text-[#111827]">{value.public_id}</span>
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#111827] hover:bg-[#F7F8FA]"
              >
                <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.5} />
                Replace
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#DC2626] hover:bg-[#DC2626]/5"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                Remove
              </button>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DC2626]/30 bg-[#DC2626]/5 px-3.5 py-2.5 text-sm text-[#DC2626]"
        >
          <span>{error}</span>
          {selectedFile && (
            <button
              type="button"
              onClick={() => void runUpload(selectedFile)}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#DC2626]/30 bg-white px-2.5 text-xs font-medium text-[#DC2626] hover:bg-[#DC2626]/10"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
              Retry
            </button>
          )}
        </div>
      )}
    </div>
  );
}
