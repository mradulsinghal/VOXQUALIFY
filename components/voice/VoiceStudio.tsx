'use client';

import { useEffect, useRef, useState } from 'react';
import Vapi from '@vapi-ai/web';
import { AlertCircle, Loader2, Mic, MicOff, PhoneOff } from 'lucide-react';

interface VoiceStudioProps {
  orgName: string;
  slug: string;
}

type CallStatus = 'idle' | 'connecting' | 'active' | 'ended';

interface LiveMessage {
  role: 'assistant' | 'user';
  text: string;
}

export function VoiceStudio({ orgName, slug }: VoiceStudioProps) {
  const vapiRef = useRef<Vapi | null>(null);
  const connectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [status, setStatus] = useState<CallStatus>('idle');
  const [toolStatus, setToolStatus] = useState<string>('Listening');
  const [volumeLevel, setVolumeLevel] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [messages, setMessages] = useState<LiveMessage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [micBlocked, setMicBlocked] = useState(false);

  function clearConnectTimeout() {
    if (connectTimeoutRef.current) {
      clearTimeout(connectTimeoutRef.current);
      connectTimeoutRef.current = null;
    }
  }

  useEffect(() => {
    const publicKey = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;
    if (!publicKey || vapiRef.current) return;

    const vapi = new Vapi(publicKey);
    vapiRef.current = vapi;

    vapi.on('call-start', () => {
      clearConnectTimeout();
      setStatus('active');
      setToolStatus('Listening');
      setError(null);
    });

    vapi.on('call-end', () => {
      clearConnectTimeout();
      setStatus('ended');
      setVolumeLevel(0);
    });

    vapi.on('volume-level', (level: number) => {
      setVolumeLevel(level);
    });

    vapi.on('message', (msg: unknown) => {
      if (!msg || typeof msg !== 'object') return;
      const m = msg as {
        type?: string;
        role?: string;
        transcript?: string;
        transcriptType?: string;
        toolCalls?: Array<{ function?: { name?: string } }>;
      };

      if (m.type === 'transcript' && m.transcriptType === 'final' && m.transcript) {
        const role = m.role === 'user' ? 'user' : 'assistant';
        setMessages((prev) => [...prev, { role, text: m.transcript! }]);
      }

      if (m.type === 'tool-calls' && Array.isArray(m.toolCalls)) {
        const fnName = m.toolCalls[0]?.function?.name;
        if (fnName === 'check_availability') {
          setToolStatus('Checking Calendar');
        } else if (fnName === 'book_meeting') {
          setToolStatus('Booking Meeting');
        }
      }
    });

    vapi.on('error', (err: unknown) => {
      clearConnectTimeout();
      const msg =
        err instanceof Error
          ? err.message
          : typeof err === 'object' && err !== null && 'message' in err
            ? String((err as { message: unknown }).message)
            : JSON.stringify(err) || 'Voice connection error';
      setError(msg);
      setStatus('idle');
    });

    return () => {
      clearConnectTimeout();
      vapi.stop();
    };
  }, []);

  async function handleStartCall() {
    setError(null);
    setMicBlocked(false);
    setMessages([]);
    setStatus('connecting');

    try {
      if (navigator.mediaDevices?.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            audio: true,
          });
          stream.getTracks().forEach((track) => track.stop());
        } catch {
          setMicBlocked(true);
          setError(
            'Microphone access was denied. Please allow microphone permissions in your browser settings and try again.'
          );
          setStatus('idle');
          return;
        }
      }

      const sessionRes = await fetch('/api/call/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug }),
      });

      const sessionData = await sessionRes.json();
      if (!sessionRes.ok) {
        setError(sessionData.error || 'Unable to start voice session');
        setStatus('idle');
        return;
      }

      if (!process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY) {
        setError('Missing NEXT_PUBLIC_VAPI_PUBLIC_KEY.');
        setStatus('idle');
        return;
      }

      if (!sessionData.assistantId) {
        setError('Assistant ID is missing for this organization.');
        setStatus('idle');
        return;
      }

      if (!vapiRef.current) {
        setError('Voice SDK is not initialized.');
        setStatus('idle');
        return;
      }

      clearConnectTimeout();
      connectTimeoutRef.current = setTimeout(() => {
        vapiRef.current?.stop();
        setStatus('idle');
        setError(
          'Connection timed out. Check mic permissions or try Chrome.'
        );
      }, 12000);

      try {
        await vapiRef.current.start(sessionData.assistantId);
      } catch (startErr) {
        clearConnectTimeout();
        const msg =
          startErr instanceof Error
            ? startErr.message
            : JSON.stringify(startErr) || 'Failed to start voice call';
        setError(msg);
        setStatus('idle');
      }
    } catch (err) {
      clearConnectTimeout();
      setError(
        err instanceof Error ? err.message : 'Failed to start voice call'
      );
      setStatus('idle');
    }
  }

  function handleEndCall() {
    vapiRef.current?.stop();
    setStatus('ended');
  }

  function handleToggleMute() {
    if (!vapiRef.current) return;
    const next = !isMuted;
    vapiRef.current.setMuted(next);
    setIsMuted(next);
  }

  const bars = [0.4, 0.7, 1.0, 0.85, 0.55, 0.9, 0.65, 0.45];

  return (
    <div className="min-h-screen bg-[#fafafa] flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-[1040px] grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* LEFT: Spectrum Gradient DemoPanel */}
        <div className="lg:col-span-7 rounded-[16px] spectrum-gradient p-6 md:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-block rounded-[6px] bg-white/20 backdrop-blur-sm px-2.5 py-1 text-[11px] font-semibold tracking-[0.04em] uppercase text-white">
                Live Voice Studio
              </span>
              <span className="text-[12px] font-medium text-white/90">
                {status === 'active'
                  ? 'Connected'
                  : status === 'connecting'
                    ? 'Connecting...'
                    : status === 'ended'
                      ? 'Call Ended'
                      : 'Ready'}
              </span>
            </div>

            <h1 className="font-display text-[32px] font-medium leading-[1.13] tracking-[-0.01em] text-white mt-4">
              Speak with {orgName}
            </h1>
            <p className="mt-1.5 text-[14px] text-white/90 max-w-[440px]">
              Ask questions about our product and book a meeting directly on
              our calendar.
            </p>
          </div>

          {/* Frosted Inner Visualizer Card */}
          <div className="my-8 rounded-[12px] bg-white/15 backdrop-blur-md border border-white/20 p-6 flex flex-col items-center justify-center min-h-[160px]">
            <div className="flex items-center justify-center gap-2 h-16">
              {bars.map((multiplier, i) => {
                const heightPct =
                  status === 'active'
                    ? Math.max(
                        22,
                        Math.min(100, 26 + volumeLevel * 140 * multiplier)
                      )
                    : 22;
                return (
                  <div
                    key={i}
                    style={{ height: `${heightPct}%` }}
                    className="w-2.5 rounded-full bg-white/95 transition-all duration-100"
                  />
                );
              })}
            </div>
            <p className="mt-4 text-[13px] font-medium text-white">
              {status === 'active'
                ? 'Listening — speak naturally'
                : status === 'connecting'
                  ? 'Establishing secure audio...'
                  : 'Click below to start your conversation'}
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-[10px] bg-white/95 p-3.5 text-[13px] text-[#1c1a17] flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-[#ff6020] shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">{error}</p>
                {micBlocked && (
                  <p className="mt-1 text-[12px] text-[#5a5957]">
                    Tip: Click the site-settings icon in your browser address
                    bar, set Microphone to &ldquo;Allow&rdquo;, and click Retry.
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="flex items-center justify-center gap-3">
            {status === 'idle' || status === 'ended' ? (
              <button
                type="button"
                onClick={handleStartCall}
                className="rounded-[48px] bg-[#ff6020] px-7 py-3 text-[14px] font-semibold tracking-[-0.02em] text-white flex items-center gap-2 hover:bg-[#e55318] active:scale-[0.99] transition-all cursor-pointer shadow-[0px_1px_4px_rgba(43,43,48,0.1)]"
              >
                <Mic className="w-4 h-4" />
                {micBlocked ? 'Retry Microphone' : 'Start Live Call'}
              </button>
            ) : status === 'connecting' ? (
              <button
                type="button"
                disabled
                className="rounded-[48px] bg-[#ff6020] px-7 py-3 text-[14px] font-semibold tracking-[-0.02em] text-white flex items-center gap-2 opacity-80"
              >
                <Loader2 className="w-4 h-4 animate-spin" />
                Connecting...
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleToggleMute}
                  className="rounded-[999px] bg-white/95 px-5 py-2.5 text-[13px] font-medium text-[#1c1a17] flex items-center gap-2 hover:bg-white cursor-pointer"
                >
                  {isMuted ? (
                    <>
                      <MicOff className="w-4 h-4" />
                      Unmute
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4" />
                      Mute
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleEndCall}
                  className="rounded-[48px] bg-[#1c1a17] px-6 py-2.5 text-[13px] font-semibold text-white flex items-center gap-2 hover:opacity-90 cursor-pointer"
                >
                  <PhoneOff className="w-4 h-4" />
                  End Call
                </button>
              </>
            )}
          </div>
        </div>

        {/* RIGHT: Live Transcript Feed & Tool Status */}
        <div className="lg:col-span-5 bg-white border border-[#f1f1f1] rounded-[10px] p-6 shadow-[0px_1px_4px_rgba(43,43,48,0.06)] flex flex-col min-h-[420px]">
          <div className="flex items-center justify-between pb-4 border-b border-[#f1f1f1]">
            <div>
              <span className="text-[11px] font-semibold tracking-[0.05em] uppercase text-[#7e7d7b]">
                Live Transcript
              </span>
              <h2 className="font-display text-[24px] font-medium leading-[1.2] text-[#1c1a17] mt-0.5">
                Conversation
              </h2>
            </div>

            <span className="inline-flex items-center rounded-[6px] bg-[#777eff]/10 px-2.5 py-1 text-[11px] font-semibold tracking-[0.03em] uppercase text-[#777eff]">
              {status === 'active' ? toolStatus : 'Standby'}
            </span>
          </div>

          <div className="flex-1 py-4 space-y-3 overflow-y-auto max-h-[340px]">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <p className="text-[13px] text-[#969594]">
                  Transcript messages will appear here in real time once the
                  call begins.
                </p>
              </div>
            ) : (
              messages.map((msg, i) => (
                <div
                  key={i}
                  className="rounded-[10px] border border-[#f1f1f1] bg-[#fafafa] p-3 text-[13px]"
                >
                  <span
                    className={`text-[11px] font-semibold uppercase tracking-[0.04em] ${
                      msg.role === 'assistant'
                        ? 'text-[#777eff]'
                        : 'text-[#1c1a17]'
                    }`}
                  >
                    {msg.role === 'assistant' ? orgName : 'You'}
                  </span>
                  <p className="mt-1 text-[#1c1a17] leading-[1.45]">
                    {msg.text}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
