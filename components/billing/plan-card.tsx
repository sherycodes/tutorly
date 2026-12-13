import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { PLAN_DETAILS, PLAN_LIMITS } from '@/lib/constants';
import type { Plan, PlanCardProps } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

function getFeatures(plan: Plan) {
  const { companions, voiceMinutes } = PLAN_LIMITS[plan];

  return [
    `${voiceMinutes} voice minutes a month`,
    Number.isFinite(companions)
      ? `Up to ${companions} companions`
      : 'Unlimited companions',
    'Summaries and key points after every session',
    'Tutors that search your class notes',
  ];
}

export function PlanCard({ plan, isCurrent, children }: PlanCardProps) {
  const details = PLAN_DETAILS[plan];
  const features = getFeatures(plan);

  return (
    <Card className={cn(isCurrent && 'ring-2 ring-primary')}>
      <CardHeader>
        <div className='flex items-center justify-between gap-2'>
          <CardTitle className='font-heading text-xl'>{details.name}</CardTitle>
          {isCurrent && <Badge>Current plan</Badge>}
        </div>
        <CardDescription>{details.description}</CardDescription>
      </CardHeader>

      <CardContent className='flex-1 space-y-5'>
        <p>
          <span className='font-heading text-4xl font-semibold'>
            ${details.price}
          </span>
          <span className='text-muted-foreground'> / month</span>
        </p>

        <ul className='space-y-2 text-sm'>
          {features.map((feature) => (
            <li key={feature} className='flex items-start gap-2'>
              <Check className='mt-0.5 size-4 shrink-0 text-primary' />
              {feature}
            </li>
          ))}
        </ul>
      </CardContent>

      {children && <CardFooter>{children}</CardFooter>}
    </Card>
  );
}
