'use client';

import { Button } from '@/components/ui/button';
import type { FileDropzoneProps } from '@/lib/types';
import { cn, formatFileSize } from '@/lib/utils';
import { FileText, Upload, X } from 'lucide-react';
import { useId, useState } from 'react';

export function FileDropzone({
  accept,
  hint,
  file,
  disabled,
  onFileSelect,
  onClear,
}: FileDropzoneProps) {
  const inputId = useId();
  const [isDragging, setIsDragging] = useState(false);

  if (file) {
    return (
      <div className='flex items-center gap-3 rounded-xl border p-3'>
        <span className='flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary'>
          <FileText className='size-4' />
        </span>
        <div className='min-w-0 flex-1'>
          <p className='truncate text-sm font-medium'>{file.name}</p>
          <p className='text-xs text-muted-foreground'>
            {formatFileSize(file.size)}
          </p>
        </div>
        <Button
          type='button'
          variant='ghost'
          size='icon-sm'
          aria-label={`Remove ${file.name}`}
          disabled={disabled}
          onClick={onClear}
        >
          <X />
        </Button>
      </div>
    );
  }

  return (
    <label
      htmlFor={inputId}
      onDragOver={(event) => {
        event.preventDefault();
        if (!disabled) setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setIsDragging(false);
        const droppedFile = event.dataTransfer.files?.[0];
        if (droppedFile && !disabled) onFileSelect(droppedFile);
      }}
      className={cn(
        'flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed p-6 text-center transition-colors hover:bg-muted/50 has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/50',
        isDragging && 'border-primary bg-primary/5',
        disabled && 'pointer-events-none opacity-50',
      )}
    >
      <span className='flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary'>
        <Upload className='size-5' />
      </span>
      <p className='text-sm font-medium'>
        Drag and drop a file here, or{' '}
        <span className='text-primary underline underline-offset-4'>
          browse
        </span>
      </p>
      <p className='text-xs text-muted-foreground'>{hint}</p>
      <input
        id={inputId}
        type='file'
        accept={accept}
        disabled={disabled}
        className='sr-only'
        onChange={(event) => {
          const selectedFile = event.target.files?.[0];
          event.target.value = '';
          if (selectedFile) onFileSelect(selectedFile);
        }}
      />
    </label>
  );
}
