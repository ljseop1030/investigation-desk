import { useEffect, useState } from 'react';
import S from './strings.js';
import { fmt } from './format.js';

// BIOS POST 화면. 콘텐츠의 script를 한 줄씩 찍고, 메모리 줄에서는 숫자가 다 오를
// 때까지 멈춘다. 다 찍히면 한 박자 쉬고 사라진다. 누르면 언제든 건너뛴다.
const STEP = 160;
const MEM_STEPS = 12;
const HOLD = 700;
const FADE = 500;

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function Boot({ boot, onDone }) {
  const { script, memory } = boot;
  const memStep = Math.ceil(memory / MEM_STEPS);
  const memAt = script.findIndex((l) => l.mem);

  // 움직임을 줄이라는 설정이면 처음부터 다 찍힌 화면을 보여준다.
  const [step, setStep] = useState(() => (reduced() ? script.length : 0));
  const [mem, setMem] = useState(() => (reduced() ? memory : 0));
  const [fade, setFade] = useState(false);

  useEffect(() => {
    if (step < script.length) {
      const t = setTimeout(() => {
        // 메모리 줄이 화면에 나와 있고 아직 덜 셌으면 줄을 넘기지 않고 숫자만 올린다.
        if (step === memAt + 1 && mem < memory) setMem((m) => Math.min(memory, m + memStep));
        else setStep((s) => s + 1);
      }, STEP);
      return () => clearTimeout(t);
    }
    const t1 = setTimeout(() => setFade(true), HOLD);
    const t2 = setTimeout(onDone, HOLD + FADE);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [step, mem, script.length, memAt, memory, memStep, onDone]);

  const text = (l) =>
    l.mem ? fmt(boot.memLine, { k: String(mem).padStart(8, ' ') }) + (mem >= memory ? boot.memOk : '') : l.text;

  return (
    <div onClick={onDone} className={`boot${fade ? ' is-fading' : ''}`}>
      <div className="boot-brand" aria-hidden="true">
        <div className="boot-logo">{boot.vendor}</div>
        <div className="boot-model">{boot.model}</div>
      </div>

      <div className="boot-lines">
        {script.slice(0, step).map((l, i) => (
          <div key={i} className={`boot-line tone-${l.tone ?? 'base'}`}>
            {text(l)}
          </div>
        ))}
        <span className="boot-cursor" aria-hidden="true" />
      </div>

      <div className="boot-skip">{S.boot.skip}</div>
    </div>
  );
}
