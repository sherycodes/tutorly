import type { TranscriptLine } from '@/lib/types';
import { cn } from '@/lib/utils';

export function TranscriptLines({ lines }: { lines: TranscriptLine[] }) {
  return lines.map((line, index) => (
    <p
      key={index}
      className={cn(
        'max-w-[85%] rounded-lg px-3 py-2 text-sm',
        line.role === 'user'
          ? 'ml-auto bg-primary text-primary-foreground'
          : 'bg-muted',
      )}
    >
      {line.text}
    </p>
  ));
}
