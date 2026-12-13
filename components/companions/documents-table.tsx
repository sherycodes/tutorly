import { deleteDocument } from '@/app/(app)/companions/actions';
import { ConfirmDeleteButton } from '@/components/shared/confirm-delete-button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { DocumentRow } from '@/lib/types';
import { dateFormatter, formatFileSize } from '@/lib/utils';
import { FileText } from 'lucide-react';
import { OpenDocumentButton } from './open-document-button';

export function DocumentsTable({ documents }: { documents: DocumentRow[] }) {
  return (
    <div className='rounded-xl border'>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead className='w-28 text-right'>Sections</TableHead>
            <TableHead className='hidden w-48 sm:table-cell'>Added</TableHead>
            <TableHead className='w-24'>
              <span className='sr-only'>Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {documents.map((document) => (
            <TableRow key={document.id}>
              <TableCell className='max-w-0'>
                <div className='flex items-center gap-2'>
                  <FileText className='size-4 shrink-0 text-muted-foreground' />
                  <div className='min-w-0'>
                    <p className='truncate font-medium'>{document.name}</p>
                    {document.storage_path && (
                      <p className='text-xs text-muted-foreground'>
                        PDF
                        {document.file_size
                          ? ` · ${formatFileSize(document.file_size)}`
                          : ''}
                      </p>
                    )}
                  </div>
                </div>
              </TableCell>
              <TableCell className='text-right tabular-nums'>
                {document.sectionCount}
              </TableCell>
              <TableCell className='hidden text-muted-foreground sm:table-cell'>
                {dateFormatter.format(new Date(document.created_at))}
              </TableCell>
              <TableCell>
                <div className='flex items-center justify-end gap-1'>
                  {document.storage_path && (
                    <OpenDocumentButton
                      documentId={document.id}
                      name={document.name}
                    />
                  )}
                  <ConfirmDeleteButton
                    action={deleteDocument.bind(null, document.id)}
                    title={`Delete ${document.name}?`}
                    description="Your tutor won't use these notes in sessions anymore. This can't be undone."
                    label={`Delete ${document.name}`}
                    variant='ghost'
                  />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
