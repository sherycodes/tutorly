'use client';

import { addDocument } from '@/app/(app)/companions/actions';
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
import { type DocumentInput, documentSchema } from '@/lib/validations';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Plus } from 'lucide-react';
import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';

const MAX_TEXT_LENGTH = 50_000;
const MAX_FILE_BYTES = 200_000;

export function AddDocumentDialog({ companionId }: { companionId: string }) {
  const [open, setOpen] = useState(false);
  const [serverError, setServerError] = useState<string>();
  const [file, setFile] = useState<File>();
  const [isPending, startTransition] = useTransition();

  const form = useForm<DocumentInput>({
    resolver: zodResolver(documentSchema),
    defaultValues: { name: '', text: '' },
    mode: 'onChange',
  });

  const handleOpenChange = (nextOpen: boolean) => {
    if (isPending) return;
    setOpen(nextOpen);
    if (!nextOpen) {
      form.reset();
      setFile(undefined);
      setServerError(undefined);
    }
  };

  const handleFileSelect = async (selectedFile: File) => {
    if (!/\.(txt|md)$/i.test(selectedFile.name)) {
      setServerError('Only .txt and .md files are supported.');
      return;
    }

    if (selectedFile.size > MAX_FILE_BYTES) {
      setServerError('This file is too big. Keep notes under 200 KB.');
      return;
    }

    setServerError(undefined);
    setFile(selectedFile);
    const text = await selectedFile.text();
    form.setValue('text', text, { shouldValidate: true, shouldDirty: true });

    if (!form.getValues('name')) {
      form.setValue('name', selectedFile.name.replace(/\.(txt|md)$/i, ''), {
        shouldValidate: true,
      });
    }
  };

  const onSubmit = (values: DocumentInput) => {
    setServerError(undefined);
    startTransition(async () => {
      const result = await addDocument(companionId, values);
      if ('error' in result) {
        setServerError(result.error);
        return;
      }
      form.reset();
      setFile(undefined);
      setOpen(false);
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button size='sm' />}>
        <Plus />
        Add notes
      </DialogTrigger>
      <DialogContent className='max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-2xl'>
        <DialogHeader>
          <DialogTitle>Add notes</DialogTitle>
          <DialogDescription>
            Paste your lesson notes or load a .txt or .md file. Your tutor
            searches them during sessions.
          </DialogDescription>
        </DialogHeader>

        <form
          id='add-document-form'
          onSubmit={form.handleSubmit(onSubmit)}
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
              accept='.txt,.md,text/plain,text/markdown'
              hint='.txt or .md, up to 200 KB. It fills the notes below.'
              file={file}
              disabled={isPending}
              onFileSelect={handleFileSelect}
              onClear={() => setFile(undefined)}
            />
          </Field>

          <FormTextarea
            control={form.control}
            name='text'
            label='Notes'
            placeholder='Paste your notes here...'
            maxLength={MAX_TEXT_LENGTH}
            rows={10}
            scrollClassName='h-56'
          />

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
            {isPending ? 'Processing notes...' : 'Save notes'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
