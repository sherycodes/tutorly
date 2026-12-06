import { CompanionForm } from '@/components/forms/companion';
import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { updateCompanion } from '../../actions';
import { getCompanion } from '../../queries';

export async function EditCompanion({ id }: { id: string }) {
  await connection();
  const companion = await getCompanion(id);
  if (!companion) notFound();

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (data?.claims.sub !== companion.user_id) notFound();

  return (
    <CompanionForm
      action={updateCompanion.bind(null, companion.id)}
      defaultValues={{
        name: companion.name,
        topic: companion.topic,
        subject: companion.subject,
        voice: companion.voice,
        style: companion.style,
        durationMinutes: companion.duration_minutes,
        isPublic: companion.is_public,
      }}
      submitLabel='Save changes'
      submittingLabel='Saving changes...'
    />
  );
}
