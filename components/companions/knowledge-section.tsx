import { getDocuments } from '@/app/(app)/companions/queries';
import { AddDocumentDialog } from './add-document-dialog';
import { DocumentsTable } from './documents-table';

export async function KnowledgeSection({
  companionId,
}: {
  companionId: string;
}) {
  const documents = await getDocuments(companionId);

  return (
    <section className='space-y-4'>
      <div className='flex items-end justify-between gap-4'>
        <div className='space-y-1'>
          <h2 className='font-heading text-xl font-semibold'>Knowledge</h2>
          <p className='text-sm text-muted-foreground'>
            Your tutor uses these notes during sessions.
          </p>
        </div>
        <AddDocumentDialog companionId={companionId} />
      </div>

      {documents.length > 0 ? (
        <DocumentsTable documents={documents} />
      ) : (
        <div className='rounded-xl border border-dashed p-8 text-center'>
          <p className='font-medium'>No notes yet</p>
          <p className='mt-1 text-sm text-muted-foreground'>
            Add your lesson notes so the tutor teaches from them.
          </p>
        </div>
      )}
    </section>
  );
}
