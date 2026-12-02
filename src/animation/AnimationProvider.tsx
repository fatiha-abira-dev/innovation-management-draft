import { useEffect, useRef } from 'react';
import { animationEngine } from './engine';
import { initTextReveal } from './textReveal';

export function AnimationProvider({ children }: { children: React.ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    animationEngine.init(canvasRef.current);

    const textTriggers = initTextReveal('[data-reveal="lines"]');

    return () => {
      textTriggers.forEach((t) => t.kill());
      animationEngine.destroy();
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="animation-canvas"
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />
      {children}
    </>
  );
}