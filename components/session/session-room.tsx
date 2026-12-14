'use client';

import { startSession } from '@/app/(app)/sessions/actions';
import { SUBJECT_OPTIONS } from '@/lib/constants';
import type {
  CallStatus,
  SessionRoomProps,
  TranscriptLine,
  VapiMessage,
} from '@/lib/types';
import { cn, getOptionLabel } from '@/lib/utils';
import { vapi } from '@/lib/vapi/client';
import { Mic, MicOff, PhoneOff } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { UpgradeLink } from '../billing/upgrade-link';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { TranscriptLines } from './transcript-lines';

export function SessionRoom({
  companionId,
  companionName,
  subject,
  topic,
  remainingMinutes,
  plan,
  resetDate,
}: SessionRoomProps) {
  const [status, setStatus] = useState<CallStatus>('idle');
  const [lines, setLines] = useState<TranscriptLine[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState<string>();
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const sessionIdRef = useRef<string | null>(null);

  const transcriptEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onCallStart = () => setStatus('active');
    const onCallEnd = () => {
      setStatus('ended');
      setIsMuted(false);
      setIsSpeaking(false);

      const sessionId = sessionIdRef.current;
      sessionIdRef.current = null;
      if (sessionId) router.push(`/sessions/${sessionId}`);
    };
    const onSpeechStart = () => setIsSpeaking(true);
    const onSpeechEnd = () => setIsSpeaking(false);

    const onMessage = (message: VapiMessage) => {
      if (
        message.type === 'transcript' &&
        message.transcriptType === 'final' &&
        message.role &&
        message.transcript
      ) {
        const line = { role: message.role, text: message.transcript };
        setLines((prev) => [...prev, line]);
      }
    };

    const onError = (vapiError: unknown) => {
      console.error('Vapi error', vapiError);
      sessionIdRef.current = null;
      setError('The call dropped. Please try again.');
      setStatus('ended');
    };

    vapi.on('call-start', onCallStart);
    vapi.on('call-end', onCallEnd);
    vapi.on('speech-start', onSpeechStart);
    vapi.on('speech-end', onSpeechEnd);
    vapi.on('message', onMessage);
    vapi.on('error', onError);

    return () => {
      vapi.removeListener('call-start', onCallStart);
      vapi.removeListener('call-end', onCallEnd);
      vapi.removeListener('speech-start', onSpeechStart);
      vapi.removeListener('speech-end', onSpeechEnd);
      vapi.removeListener('message', onMessage);
      vapi.removeListener('error', onError);
      vapi.stop();
    };
  }, [router]);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  const handleStart = async () => {
    setError(undefined);
    setShowUpgrade(false);
    setLines([]);
    setStatus('connecting');

    startTransition(async () => {
      const result = await startSession(companionId);
      if ('error' in result) {
        setError(result.error);
        setShowUpgrade(Boolean(result.upgrade));
        setStatus('idle');
        return;
      }

      try {
        sessionIdRef.current = result.sessionId;
        await vapi.start(result.assistant);
      } catch (startError) {
        sessionIdRef.current = null;
        console.error('vapi.start failed', startError);
        setError(
          'Could not start the call. Check that your microphone is allowed.',
        );
        setStatus('idle');
      }
    });
  };

  const handleEnd = () => {
    vapi.stop();
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    vapi.setMuted(nextMuted);
    setIsMuted(nextMuted);
  };

  return (
    <div className='space-y-6'>
      <div className='space-y-2'>
        <div className='flex flex-wrap items-center gap-2'>
          <Badge>{getOptionLabel(SUBJECT_OPTIONS, subject)}</Badge>
          <span className='text-sm text-muted-foreground'>
            {remainingMinutes}{' '}
            {plan === 'free' ? 'free minutes' : 'Pro minutes'} left
          </span>
        </div>
        <h1 className='font-heading text-3xl font-semibold tracking-tight'>
          {companionName}
        </h1>
        <p className='text-muted-foreground'>{topic}</p>
      </div>
      <div className='flex flex-col items-center gap-4 rounded-xl border p-8'>
        <div className='relative flex size-32 items-center justify-center'>
          {isSpeaking && (
            <span className='absolute inset-0 animate-ping rounded-full bg-primary/20' />
          )}
          <span
            className={cn(
              'relative flex size-28 items-center justify-center rounded-full bg-primary text-4xl font-semibold text-primary-foreground transition-transform',
              isSpeaking && 'scale-105',
            )}
          >
            {companionName.charAt(0)}
          </span>
        </div>
        <p className='text-sm text-muted-foreground' aria-live='polite'>
          {status}
        </p>
        {error && (
          <p role='alert' className='text-sm text-destructive'>
            {error}{' '}
            {showUpgrade && (
              <UpgradeLink>Upgrade to Pro to keep learning</UpgradeLink>
            )}
          </p>
        )}
        {!error && remainingMinutes < 1 && (
          <p className='text-sm text-muted-foreground'>
            {plan === 'free' ? (
              <>
                You&apos;ve used your free minutes this month.{' '}
                <UpgradeLink>Upgrade to Pro to keep learning</UpgradeLink>
              </>
            ) : (
              `You've used all your minutes for this billing period. They reset on ${resetDate}.`
            )}
          </p>
        )}
        <div className='flex flex-wrap justify-center gap-2'>
          {status === 'active' ? (
            <>
              <Button variant='outline' onClick={handleToggleMute}>
                {isMuted ? <MicOff /> : <Mic />}
                {isMuted ? 'Unmute' : 'Mute'}
              </Button>
              <Button variant='destructive' onClick={handleEnd}>
                <PhoneOff />
                End session
              </Button>
            </>
          ) : (
            <Button
              onClick={handleStart}
              disabled={
                isPending || status === 'connecting' || remainingMinutes < 1
              }
            >
              <Mic />
              {status === 'ended' ? 'Start again' : 'Start session'}
            </Button>
          )}
        </div>
      </div>
      {lines.length > 0 && (
        <div className='max-h-80 space-y-3 overflow-y-auto rounded-xl border p-4'>
          <TranscriptLines lines={lines} />
          <div ref={transcriptEndRef} />
        </div>
      )}
    </div>
  );
}
