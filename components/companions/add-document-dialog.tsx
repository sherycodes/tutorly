'use client';

import {
  addDocument,
  processPDF,
  requestUpload,
} from '@/app/(app)/companions/actions';
import { FileDropzone } from '@/components/shared/file-dropzone';
import { FormField } from '@/components/shared/form-field';
import { FormTextarea } from '@/components/shared/form-textarea';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Field, FieldLabel } from '@/components/ui/field';
import {
  DOCUMENTS_BUCKET,
  MAX_FILE_BYTES,
  MAX_PDF_BYTES,
  MAX_TEXT_LENGTH,
} from '@/lib/constants';
import { createClient } from '@/lib/supabase/client';
import { isPdfFile, isTextFile } from '@/lib/utils';
import { type DocumentInput, documentSchema } from '@/lib/validations';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Plus } from 'lucide-react';
import { type SubmitEvent, useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';

export function AddDocumentDialog({ companionId }: { companionId: string }) {
  const [open, setOpen] = useState(false);
  const [serverError, setServerError] = useState<string>();
  const [file, setFile] = useState<File>();
  const [pendingLabel, setPendingLabel] = useState('Processing notes...');
  const [isPending, startTransition] = useTransition();

  const form = useForm<DocumentInput>({
    resolver: zodResolver(documentSchema),
    defaultValues: { name: '', text: '' },
    mode: 'onChange',
  });

  const handleOpenChange = (nextOpen: boolean) => {
    if (isPending) return;
    setOpen(nextOpen);
  };

  const resetAfterClose = (isOpen: boolean) => {
    if (isOpen) return;
    form.reset();
    setFile(undefined);
    setServerError(undefined);
  };

  const isPdf = file ? isPdfFile(file) : false;

  const handleFileSelect = async (selectedFile: File) => {
    const pdf = isPdfFile(selectedFile);

    if (!pdf && !isTextFile(selectedFile)) {
      setServerError('Only PDF, .txt and .md files are supported.');
      return;
    }

    const maxBytes = pdf ? MAX_PDF_BYTES : MAX_FILE_BYTES;
    if (selectedFile.size > maxBytes) {
      setServerError(
        pdf
          ? 'This PDF is too big. Keep it under 5 MB.'
          : 'This file is too big. Keep notes under 200 KB.',
      );
      return;
    }

    setServerError(undefined);
    setFile(selectedFile);

    if (!form.getValues('name')) {
      form.setValue('name', selectedFile.name.replace(/\.[^.]+$/, ''), {
        shouldValidate: true,
      });
    }

    if (pdf) {
      form.setValue('text', '');
      form.clearErrors('text');
      return;
    }

    const text = await selectedFile.text();
    form.setValue('text', text, { shouldValidate: true, shouldDirty: true });
  };

  const closeAfterSave = () => {
    setOpen(false);
  };

  const saveText = (values: DocumentInput) => {
    setServerError(undefined);
    startTransition(async () => {
      setPendingLabel('Processing notes...');
      const result = await addDocument(companionId, values);
      if ('error' in result) {
        setServerError(result.error);
        return;
      }
      closeAfterSave();
    });
  };

  const savePdf = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nameIsValid = await form.trigger('name');
    if (!file || !nameIsValid) return;

    setServerError(undefined);
    startTransition(async () => {
      setPendingLabel('Uploading PDF...');
      const upload = await requestUpload(companionId, {
        name: file.name,
        size: file.size,
      });
      if ('error' in upload) {
        setServerError(upload.error);
        return;
      }

      const { error: uploadError } = await createClient()
        .storage.from(DOCUMENTS_BUCKET)
        .uploadToSignedUrl(upload.path, upload.token, file, {
          contentType: 'application/pdf',
        });
      if (uploadError) {
        console.error('PDF upload failed:', uploadError.message);
        setServerError('Could not upload your PDF. Please try again.');
        return;
      }

      setPendingLabel('Reading PDF...');
      const result = await processPDF(companionId, {
        name: form.getValues('name'),
        path: upload.path,
      });
      if ('error' in result) {
        setServerError(result.error);
        return;
      }

      closeAfterSave();
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      onOpenChangeComplete={resetAfterClose}
    >
      <DialogTrigger render={<Button size='sm' />}>
        <Plus />
        Add notes
      </DialogTrigger>
      <DialogContent className='max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-2xl'>
        <DialogHeader>
          <DialogTitle>Add notes</DialogTitle>
          <DialogDescription>
            Upload a PDF, load a .txt or .md file, or paste your lesson notes.
            Your tutor searches them during sessions.
          </DialogDescription>
        </DialogHeader>

        <form
          id='add-document-form'
          onSubmit={isPdf ? savePdf : form.handleSubmit(saveText)}
          noValidate
          className='space-y-4'
        >
          <FormField
            control={form.control}
            name='name'
            label='Name'
            placeholder='e.g. Photosynthesis notes'
            autoComplete='off'
          />

          <Field>
            <FieldLabel>Load from a file</FieldLabel>
            <FileDropzone
              accept='.pdf,.txt,.md,application/pdf,text/plain,text/markdown'
              hint='PDF up to 5 MB, or .txt and .md up to 200 KB.'
              file={file}
              disabled={isPending}
              onFileSelect={handleFileSelect}
              onClear={() => {
                setFile(undefined);
                setServerError(undefined);
              }}
            />
          </Field>

          {!isPdf && (
            <FormTextarea
              control={form.control}
              name='text'
              label='Notes'
              placeholder='Paste your notes here...'
              maxLength={MAX_TEXT_LENGTH}
              rows={10}
              scrollClassName='h-56'
            />
          )}

          {serverError && (
            <p role='alert' className='text-sm text-destructive'>
              {serverError}
            </p>
          )}
        </form>

        <DialogFooter>
          <Button
            type='button'
            variant='outline'
            disabled={isPending}
            onClick={() => handleOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type='submit' form='add-document-form' disabled={isPending}>
            {isPending && <Loader2 className='animate-spin' />}
            {isPending ? pendingLabel : 'Save notes'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
