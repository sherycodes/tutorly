'use client';

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@/components/ui/field';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form';

type FormTextareaProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  placeholder?: string;
  maxLength?: number;
  rows?: number;
  scrollClassName?: string;
};

export function FormTextarea<T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  maxLength,
  rows = 3,
  scrollClassName,
}: FormTextareaProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={name}>{label}</FieldLabel>
          {scrollClassName ? (
            <ScrollArea
              className={cn(
                'rounded-lg border border-input transition-colors has-[textarea:focus-visible]:border-ring has-[textarea:focus-visible]:ring-3 has-[textarea:focus-visible]:ring-ring/50 dark:bg-input/30',
                fieldState.invalid &&
                  'border-destructive ring-3 ring-destructive/20',
                scrollClassName,
              )}
            >
              <Textarea
                {...field}
                id={name}
                rows={rows}
                placeholder={placeholder}
                maxLength={maxLength}
                aria-invalid={fieldState.invalid}
                className='min-h-full resize-none rounded-none border-0 bg-transparent focus-visible:ring-0 aria-invalid:ring-0 dark:bg-transparent'
              />
            </ScrollArea>
          ) : (
            <Textarea
              {...field}
              id={name}
              rows={rows}
              placeholder={placeholder}
              maxLength={maxLength}
              aria-invalid={fieldState.invalid}
            />
          )}
          {(fieldState.invalid || maxLength) && (
            <div className='flex items-start gap-4'>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              {maxLength && (
                <FieldDescription className='ml-auto shrink-0 text-xs'>
                  {field.value?.length ?? 0}/{maxLength}
                </FieldDescription>
              )}
            </div>
          )}
        </Field>
      )}
    />
  );
}
