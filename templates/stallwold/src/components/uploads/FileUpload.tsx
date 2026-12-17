'use client';

/**
 * FileUpload — client primitive for the Phase 3.6 uploads abstraction.
 *
 * Templates compose this rather than reinventing dropzone / preview /
 * progress UI. POSTs to /api/uploads, surfaces structured success / error,
 * and respects SITE_CONFIG.uploads.enabled (rendered as a disabled card when
 * the developer has opted out of file uploads at config-time).
 */

import { useCallback, useRef, useState } from 'react';
import { Loader2, UploadCloud, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SITE_CONFIG } from '@/lib/site-config';
import { cn } from '@/lib/utils';

export interface FileUploadResult {
  id: string;
  url: string;
  mimeType: string;
  size: number;
  filename: string;
  createdAt: string;
}

export interface FileUploadProps {
  /** HTML <input accept> string. Defaults to common image types. */
  accept?: string;
  /** Override SITE_CONFIG.uploads.maxSizeBytes for THIS instance. */
  maxSizeBytes?: number;
  /** Allow multiple files. Each is uploaded sequentially; onUpload fires per file. */
  multiple?: boolean;
  /** Label shown in the dropzone. */
  label?: string;
  className?: string;
  onUpload: (result: FileUploadResult) => void;
  onError?: (error: Error) => void;
}

interface PreviewItem {
  file: File;
  objectUrl: string | null;
}

export function FileUpload(props: FileUploadProps) {
  const {
    accept = 'image/*',
    maxSizeBytes,
    multiple = false,
    label = 'Drop a file here or click to browse',
    className,
    onUpload,
    onError,
  } = props;

  const enabled = SITE_CONFIG.uploads.enabled;
  const effectiveMaxSize = maxSizeBytes ?? SITE_CONFIG.uploads.maxSizeBytes;

  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<PreviewItem | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const reset = useCallback(() => {
    if (preview?.objectUrl) URL.revokeObjectURL(preview.objectUrl);
    setPreview(null);
    setProgress(null);
    setErrorMessage(null);
  }, [preview]);

  const uploadOne = useCallback(
    async (file: File): Promise<FileUploadResult> => {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/uploads', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        const errorPayload =
          (errorBody as { error?: { message?: string; code?: string } }).error;
        const message =
          errorPayload?.message ??
          `Upload failed (${response.status})`;
        throw new Error(message);
      }

      const json = (await response.json()) as { data: FileUploadResult };
      return json.data;
    },
    [],
  );

  const handleFiles = useCallback(
    async (fileList: FileList | null) => {
      if (!fileList || fileList.length === 0) return;
      setErrorMessage(null);

      const files = Array.from(fileList).slice(0, multiple ? fileList.length : 1);

      for (const file of files) {
        if (file.size > effectiveMaxSize) {
          const message = `File "${file.name}" exceeds the ${formatBytes(effectiveMaxSize)} limit`;
          setErrorMessage(message);
          onError?.(new Error(message));
          continue;
        }

        const objectUrl = file.type.startsWith('image/')
          ? URL.createObjectURL(file)
          : null;
        setPreview({ file, objectUrl });
        setBusy(true);
        setProgress(0);

        try {
          const result = await uploadOne(file);
          setProgress(100);
          onUpload(result);
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Upload failed';
          setErrorMessage(message);
          onError?.(err instanceof Error ? err : new Error(message));
        } finally {
          setBusy(false);
        }
      }
    },
    [effectiveMaxSize, multiple, onError, onUpload, uploadOne],
  );

  const onDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      setDragging(false);
      if (!enabled || busy) return;
      void handleFiles(event.dataTransfer.files);
    },
    [busy, enabled, handleFiles],
  );

  if (!enabled) {
    return (
      <div
        className={cn(
          'rounded-lg border border-dashed border-muted-foreground/30 bg-muted/20 px-6 py-8 text-center text-sm text-muted-foreground',
          className,
        )}
        aria-disabled="true"
      >
        File uploads are disabled.
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div
        onDragOver={(event) => {
          event.preventDefault();
          if (!busy) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => !busy && inputRef.current?.click()}
        className={cn(
          'group flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/10 px-6 py-10 text-center transition',
          dragging && 'border-primary bg-primary/5',
          busy && 'cursor-not-allowed opacity-70',
        )}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if ((event.key === 'Enter' || event.key === ' ') && !busy) {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        aria-label="Upload file"
      >
        {busy ? (
          <Loader2 className="h-6 w-6 animate-spin text-primary" aria-hidden="true" />
        ) : (
          <UploadCloud className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
        )}
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">
          Up to {formatBytes(effectiveMaxSize)} · {accept}
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          className="sr-only"
          aria-label={label}
          onChange={(event) => void handleFiles(event.target.files)}
          disabled={busy}
        />
      </div>

      {preview && (
        <div className="flex items-center gap-3 rounded-md border border-border bg-card px-3 py-2">
          {preview.objectUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={preview.objectUrl}
              alt=""
              className="h-12 w-12 rounded object-cover"
            />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded bg-muted text-xs">
              FILE
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="truncate text-sm font-medium">{preview.file.name}</p>
            <p className="text-xs text-muted-foreground">
              {formatBytes(preview.file.size)}
              {progress !== null && ` · ${progress}%`}
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={reset}
            aria-label="Clear preview"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}

      {errorMessage && (
        <p className="text-sm text-destructive" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${(bytes / 1024 / 1024 / 1024).toFixed(1)} GB`;
}
