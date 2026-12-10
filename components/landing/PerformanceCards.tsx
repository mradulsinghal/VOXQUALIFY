'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';

const GLYPHS: Record<string, string[]> = {
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['010', '110', '010', '010', '010', '010', '111'],
  '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '10000', '11110', '00001', '00001', '11110'],
  '6': ['01110', '10000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
  '.': ['0', '0', '0', '0', '0', '0', '1'],
};

function DotNumber({
  value,
  radius = 1.55,
}: {
  value: string;
  radius?: number;
}) {
  const circles: Array<{ cx: number; cy: number }> = [];
  let x = 0;
  for (let c = 0; c < value.length; c++) {
    const glyph = GLYPHS[value[c]];
    if (!glyph) continue;
    const cols = glyph[0].length;
    for (let y = 0; y < 7; y++) {
      for (let col = 0; col < cols; col++) {
        if (glyph[y][col] === '1') {
          circles.push({ cx: x + col * 5 + 1.55, cy: y * 4 + 1.55 });
        }
      }
    }
    x += cols * 5 + 1;
  }

  return (
    <svg
      viewBox={`0 0 ${Math.max(1, x)} 28`}
      className="block w-full h-full overflow-visible"
      aria-label={value}
    >
      {circles.map((pt, i) => (
        <circle
          key={i}
          cx={pt.cx}
          cy={pt.cy}
          r={radius}
          fill="currentColor"
        />
      ))}
    </svg>
  );
}

export function PerformanceCards() {
  const ticksRef = useRef<SVGGElement | null>(null);

  useEffect(() => {
    const group = ticksRef.current;
    if (!group || group.childElementCount > 0) return;
    const ns = 'http://www.w3.org/2000/svg';
    for (let i = 0; i <= 22; i++) {
      const angle = ((190 + i * 5) * Math.PI) / 180;
      const outer = 142;
      const inner = i % 5 === 0 ? 129 : 133;
      const line = document.createElementNS(ns, 'line');
      line.setAttribute('x1', (163 + outer * Math.cos(angle)).toFixed(2));
      line.setAttribute('y1', (163 + outer * Math.sin(angle)).toFixed(2));
      line.setAttribute('x2', (163 + inner * Math.cos(angle)).toFixed(2));
      line.setAttribute('y2', (163 + inner * Math.sin(angle)).toFixed(2));
      line.setAttribute('stroke', 'rgba(255,188,210,0.34)');
      line.setAttribute('stroke-width', i % 5 === 0 ? '1.5' : '1');
      group.appendChild(line);
    }
  }, []);

  return (
    <section className="bg-[#fafafa] py-20 px-6">
      <div className="max-w-[1200px] mx-auto">
        <div className="mb-10">
          <span className="inline-block text-[11px] font-semibold tracking-[0.05em] uppercase text-[#777eff]">
            Built for Conversion
          </span>
          <h2 className="font-display text-[32px] font-medium leading-[1.13] tracking-[-0.01em] text-[#1c1a17] mt-2">
            Engineered for fast, natural sales conversations
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* CARD 1: SPEED */}
          <article
            className="relative overflow-hidden rounded-[17px] border border-white/40 text-white aspect-[429/554] shadow-[0_2px_4px_rgba(50,28,39,0.30),inset_0_1px_0_rgba(255,255,255,0.24)]"
            style={{
              background:
                'linear-gradient(180deg, #bd4468 0%, #ad355b 38%, #a63b50 72%, #8c1320 100%)',
            }}
          >
            <video
              className="absolute inset-0 w-full h-full object-fill pointer-events-none motion-reduce:hidden"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-hidden="true"
              poster="https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/167977c6-8539-46b1-9a15-8dba566f50b8.png"
              src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260826_130045_1a612b69-4854-4b34-8043-ccb91f2c60af.mp4"
            />
            <h3 className="relative z-10 pt-[7%] px-4 text-center text-[18px] font-semibold leading-[1.45]">
              Instant Voice Reply
              <br />
              Zero Awkward Pauses
            </h3>

            <svg
              className="absolute z-10 top-[27.6%] left-[10.5%] w-[79%] h-[59%] overflow-visible pointer-events-none"
              viewBox="0 0 326 326"
              aria-hidden="true"
            >
              <path
                d="M6.91 135.48A158.5 158.5 0 0 1 311.94 108.79"
                fill="none"
                stroke="rgba(255,231,237,0.65)"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M19.22 137.65A146 146 0 0 1 236 36.56"
                fill="none"
                strokeWidth="1.15"
                stroke="rgba(255,166,194,0.31)"
              />
              <g ref={ticksRef} />
            </svg>

            <div className="absolute z-20 top-[48.6%] inset-x-0 flex items-end justify-center">
              <div className="w-[31%]">
                <DotNumber value="118" radius={2.05} />
              </div>
              <span className="ml-1 text-[22px] font-normal leading-none">
                ms
              </span>
            </div>

            <p className="absolute z-20 top-[64.8%] inset-x-[10%] text-center text-[15px] text-white/90 leading-[1.4]">
              Average voice
              <br />
              response time
            </p>

            <Link
              href="/signup"
              className="absolute z-30 top-[83.8%] left-1/2 -translate-x-1/2 rounded-full bg-white/95 text-[#2d2d2d] px-6 py-2.5 text-[13px] font-medium hover:-translate-y-0.5 transition-transform shadow-sm"
            >
              Learn More
            </Link>
          </article>

          {/* CARD 2: CONTEXT */}
          <article
            className="relative overflow-hidden rounded-[17px] border border-white/40 text-white aspect-[429/554] shadow-[0_2px_4px_rgba(50,28,39,0.30),inset_0_1px_0_rgba(255,255,255,0.24)]"
            style={{
              background:
                'linear-gradient(164deg, #c9b5e1 0%, #ad80ca 29%, #9d4f72 64%, #793246 100%)',
            }}
          >
            <video
              className="absolute inset-0 w-full h-full object-fill pointer-events-none motion-reduce:hidden"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-hidden="true"
              poster="https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/0446d1d5-e65e-4db5-8090-3e30d09afc43.png"
              src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260826_130054_dd005674-d693-4d81-80a5-357f7f10b3a3.mp4"
            />
            <h3 className="relative z-10 pt-[7%] px-4 text-center text-[18px] font-semibold leading-[1.45]">
              Product Knowledge
              <br />
              Answers Every FAQ
            </h3>

            <div
              className="absolute z-10 top-[32.4%] left-[20.4%] w-[59%] h-[30.1%] rounded-[10px] backdrop-blur-md"
              style={{
                background:
                  'linear-gradient(105deg, rgba(250,232,250,0.72) 0%, rgba(238,120,214,0.68) 51%, rgba(222,86,177,0.82) 100%)',
                boxShadow: '0 13px 25px rgba(70,17,69,0.31)',
              }}
            />

            <div className="absolute z-20 top-[48%] inset-x-0 flex items-end justify-center">
              <div className="w-[30.5%]">
                <DotNumber value="2.4" radius={2.32} />
              </div>
              <span className="ml-1 text-[22px] font-normal leading-none">
                M
              </span>
            </div>

            <p className="absolute z-20 top-[65.7%] inset-x-[10%] text-center text-[15px] text-white/90 leading-[1.4]">
              Pages of product
              <br />
              knowledge ready
            </p>

            <Link
              href="/signup"
              className="absolute z-30 top-[83.8%] left-1/2 -translate-x-1/2 rounded-full bg-white/95 text-[#2d2d2d] px-6 py-2.5 text-[13px] font-medium hover:-translate-y-0.5 transition-transform shadow-sm"
            >
              Learn More
            </Link>
          </article>

          {/* CARD 3: CONNECTIONS */}
          <article
            className="relative overflow-hidden rounded-[17px] border border-white/40 text-white aspect-[429/554] shadow-[0_2px_4px_rgba(50,28,39,0.30),inset_0_1px_0_rgba(255,255,255,0.24)]"
            style={{
              background:
                'linear-gradient(177deg, #d84736 0%, #dd523c 24%, #e8703d 52%, #de5641 78%, #d34239 100%)',
            }}
          >
            <video
              className="absolute inset-0 w-full h-full object-fill pointer-events-none motion-reduce:hidden"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-hidden="true"
              poster="https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/da8d0242-4dee-4f6d-813f-a5887e86ad77.png"
              src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260826_130103_7550f407-f14b-40a6-9616-7a26d7a8bd9f.mp4"
            />
            <h3 className="relative z-10 pt-[7%] px-4 text-center text-[18px] font-semibold leading-[1.45]">
              Calendar &amp; CRM Sync
              <br />
              Instant Booking
            </h3>

            <svg
              className="absolute z-10 top-[21.7%] left-0 w-full h-[43%] opacity-80 pointer-events-none"
              viewBox="0 0 429 238"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <g fill="none" stroke="#fff8dd" strokeWidth="1.15">
                <path
                  opacity=".52"
                  d="M0 61h95c14 0 22-6 27-20 4-13 12-20 27-20h115c15 0 23 6 27 20 5 14 13 20 28 20h110"
                />
                <path
                  opacity=".94"
                  d="M0 117h88c15 0 22-8 25-25 4-24 12-31 31-31h129c20 0 27 7 31 31 3 17 10 25 26 25h99"
                />
              </g>
              <circle cx="45" cy="117" r="6.5" fill="#fff" />
              <circle cx="133" cy="61" r="6.5" fill="#fff4a7" />
              <circle cx="319" cy="61" r="6.5" fill="#fff4a6" />
              <circle cx="319" cy="117" r="6.5" fill="#fff2a0" />
            </svg>

            <div className="absolute z-20 top-[48.5%] inset-x-0 flex items-end justify-center">
              <div className="w-[23%]">
                <DotNumber value="16" radius={1.55} />
              </div>
              <span className="ml-1 text-[22px] font-normal leading-none">
                K
              </span>
            </div>

            <p className="absolute z-20 top-[65.1%] inset-x-[10%] text-center text-[15px] text-white/90 leading-[1.4]">
              Qualified calls
              <br />
              booked monthly
            </p>

            <Link
              href="/signup"
              className="absolute z-30 top-[83.8%] left-1/2 -translate-x-1/2 rounded-full bg-white/95 text-[#2d2d2d] px-6 py-2.5 text-[13px] font-medium hover:-translate-y-0.5 transition-transform shadow-sm"
            >
              Learn More
            </Link>
          </article>
        </div>
      </div>
    </section>
  );
}
