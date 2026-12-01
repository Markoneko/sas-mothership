import './theme.css';

/** Portrait comlink 128×197 dans son cadre. Sans source : emplacement vide. */
export function Portrait({ src, alt }: { src?: string; alt: string }) {
  return (
    <div className="comlink">
      {src ? <img src={src} alt={alt} width={128} height={197} /> : <div className="vide">SIGNAL<br />ABSENT</div>}
    </div>
  );
}
