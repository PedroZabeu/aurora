export function Logo({ curto = false }: { curto?: boolean }) {
  return (
    <span className="logo">
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <path className="arco" pathLength={1} d="M6 33A18 18 0 0 1 42 33" />
        <circle className="ponto" cx="24" cy="33" r="5" />
      </svg>
      <span>
        aurora
        {!curto && <small>estratégia na prática</small>}
      </span>
    </span>
  );
}
