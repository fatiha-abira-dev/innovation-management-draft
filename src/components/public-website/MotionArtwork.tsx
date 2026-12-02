export function MotionArtwork({ type }: { type: 'learning' | 'climate' | 'heritage' }) {
  if (type === 'learning') return <svg viewBox="0 0 520 260" aria-hidden="true" className="art-learning"><g fill="none" stroke="currentColor">{Array.from({length:12},(_,i)=><rect key={i} x={65+i*8} y={38+i*7} width={390-i*14} height={184-i*8} rx="2" style={{transform:`rotate(${i*1.1-6}deg)`,transformOrigin:'260px 130px'}} />)}</g></svg>;
  if (type === 'climate') return <svg viewBox="0 0 520 260" aria-hidden="true" className="art-climate"><g fill="none" stroke="currentColor">{Array.from({length:14},(_,i)=><path key={i} d={`M-30 ${62+i*10} C 120 ${20+i*12}, 260 ${220-i*9}, 550 ${52+i*10}`} />)}</g></svg>;
  return <svg viewBox="0 0 520 260" aria-hidden="true" className="art-heritage"><g fill="none" stroke="currentColor">{Array.from({length:9},(_,i)=><path key={i} d={`M${95+i*18} 220 V${105-i*4} Q260 ${55-i*3} ${425-i*18} ${105-i*4} V220`} />)}</g></svg>;
}
