import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { tramos } from '../lib/griego.ts';

/** Texto libre con el griego marcado con lang="el". */
function Texto({ texto }: { texto: string }) {
  return (
    <>
      {tramos(texto).map((t, i) =>
        t.griego ? (
          <span key={i} lang="el">
            {t.texto}
          </span>
        ) : (
          t.texto
        ),
      )}
    </>
  );
}

export type Punto = {
  /** Número de la prenda en la lista de la ficha (empieza en 1). */
  n: number;
  /** id de la prenda: el punto enlaza a `#prenda-<id>`. */
  id: string;
  el: string;
  translit: string;
  es: string;
  descripcion: string;
  x: number;
  y: number;
};

type Props = {
  puntos: Punto[];
  /** La imagen, ya optimizada por Astro (llega como HTML estático). */
  children: ReactNode;
};

/**
 * Puntos interactivos sobre la foto de un traje.
 *
 * Sin JavaScript cada punto es un enlace a la prenda en la lista de abajo.
 * Con JavaScript, tocar un punto muestra la ficha de esa prenda debajo de la
 * imagen: nombre en griego, transliteración, nombre en español y para qué sirve.
 */
export default function HotspotsIsla({ puntos, children }: Props) {
  const [activo, setActivo] = useState<number | null>(null);
  const panelId = useId();
  const refs = useRef<(HTMLAnchorElement | null)[]>([]);
  const actual = activo === null ? null : puntos[activo];

  const elegir = useCallback(
    (i: number | null, enfocar = false) => {
      setActivo(i);
      if (enfocar && i !== null) refs.current[i]?.focus();
    },
    [setActivo],
  );

  useEffect(() => {
    if (activo === null) return;
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const i = activo;
        setActivo(null);
        refs.current[i]?.focus();
      }
    };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [activo]);

  const mover = (delta: number) => {
    if (activo === null) return;
    elegir((activo + delta + puntos.length) % puntos.length, true);
  };

  return (
    <div className="hs">
      <div className="hs-lamina">
        {children}
        {puntos.map((p, i) => (
          <a
            key={p.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            className={`hs-punto${activo === i ? ' hs-punto--activo' : ''}`}
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
            href={`#prenda-${p.id}`}
            role="button"
            aria-label={`${p.n}. ${p.es}`}
            aria-expanded={activo === i}
            aria-controls={panelId}
            onClick={(e) => {
              e.preventDefault();
              elegir(activo === i ? null : i);
            }}
            onKeyDown={(e) => {
              if (e.key === ' ') {
                e.preventDefault();
                elegir(activo === i ? null : i);
              }
            }}
          >
            <span aria-hidden="true">{p.n}</span>
          </a>
        ))}
      </div>

      <div id={panelId} className="hs-panel" aria-live="polite">
        {actual ? (
          <div className="hs-ficha">
            <p className="hs-nombre">
              <span className="hs-n" aria-hidden="true">
                {actual.n}
              </span>
              <span lang="el" className="hs-el">
                {actual.el}
              </span>
              <span className="hs-translit">{actual.translit}</span>
              <span className="hs-es">
                <Texto texto={actual.es} />
              </span>
            </p>
            <p className="hs-desc">
              <Texto texto={actual.descripcion} />
            </p>
            <div className="hs-acciones">
              <button type="button" onClick={() => mover(-1)} aria-label="Prenda anterior">
                ←
              </button>
              <button type="button" onClick={() => mover(1)} aria-label="Prenda siguiente">
                →
              </button>
              <button type="button" className="hs-cerrar" onClick={() => elegir(null)}>
                Cerrar
              </button>
            </div>
          </div>
        ) : (
          <p className="hs-ayuda">
            Tocá un número sobre la foto para ver cada prenda · <span lang="el">Πάτησε έναν αριθμό</span>
          </p>
        )}
      </div>
    </div>
  );
}
