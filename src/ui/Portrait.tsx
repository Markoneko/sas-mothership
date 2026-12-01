import './theme.css';

/** Portrait comlink 128×197 dans son cadre. Sans source : emplacement vide. */
export function Portrait({ src, alt }: { src?: string; alt: string }) {
  return (
    <div className="comlink">
      {src ? <img src={src} alt={alt} /> : <div className="vide">SIGNAL<br />ABSENT</div>}
    </div>
  );
}
