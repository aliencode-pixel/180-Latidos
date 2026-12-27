import React, { useEffect, useMemo, useState } from "react";
import "./NewYearSurprise.css";

// 🌸 Genera un ramo de tulipanes volumétrico en ASCII (estilo nube 3D de código)
function generarRamo3DAscii(frame = 0) {
  const filas = 22;
  const cols = 44;
  const colores = ["#ffd194", "#ffbe98", "#ff9aa2", "#f48c7f", "#98c9a3", "#f6d5b8"];
  const charsFlor = ["·", "•", "∘", "✦", "0", "o"];
  const charsTallo = ["│", "┃", "┆", "/"];

  // Centros aproximados de tulipanes (x, y, radio)
  const flores = [
    { cx: 14, cy: 7, r: 5.2, tint: 0 },
    { cx: 22, cy: 5.5, r: 5.8, tint: 1 },
    { cx: 30, cy: 7.5, r: 5.2, tint: 2 },
    { cx: 18, cy: 10.5, r: 4.8, tint: 3 },
    { cx: 26, cy: 10.5, r: 4.8, tint: 1 }
  ];

  const grid = [];
  for (let y = 0; y < filas; y++) {
    const fila = [];
    for (let x = 0; x < cols; x++) {
      let celda = null;

      // Envoltorio cónico inferior (estilo ramo)
      const progresoCono = (y - 12) / 9;
      if (y >= 12 && y <= 21) {
        const mitadAncho = 15 - progresoCono * 9.5;
        const distCentro = Math.abs(x - 21.5);
        if (Math.abs(distCentro - mitadAncho) < 0.85) {
          celda = {
            ch: distCentro > 0 ? (x < 21.5 ? "\\" : "/") : "|",
            color: "#f3d5c0"
          };
        } else if (y === 21 && distCentro <= mitadAncho) {
          celda = { ch: "_", color: "#d8a48f" };
        } else if (distCentro < mitadAncho - 0.8 && (x + y + frame) % 5 === 0) {
          celda = { ch: "·", color: "rgba(255,214,186,0.35)" };
        }
      }

      // Tallos hacia el centro del ramo
      if (y >= 9 && y <= 17) {
        const objetivoX = 21.5 + (x - 21.5) * 0.25;
        if (Math.abs(x - objetivoX) < 0.9 && (y + frame) % 2 === 0) {
          celda = {
            ch: charsTallo[(y + x) % charsTallo.length],
            color: colores[4]
          };
        }
      }

      // Tulipanes en volumen 3D
      for (let i = 0; i < flores.length; i++) {
        const f = flores[i];
        const dx = (x - f.cx) * 0.85;
        const dy = (y - f.cy) * 1.15;
        const dist = Math.hypot(dx, dy);
        if (dist <= f.r) {
          const pulso = Math.sin(dist * 1.4 - frame * 0.35 + i);
          const idxChar = Math.min(
            charsFlor.length - 1,
            Math.max(
              0,
              Math.floor(
                ((f.r - dist) / f.r) * charsFlor.length + (pulso > 0.4 ? 1 : 0)
              )
            )
          );
          const colorIdx = (f.tint + (dist < f.r * 0.45 ? 0 : 2)) % 4;
          celda = {
            ch: dist > f.r * 0.82 && y < f.cy ? "︵" : charsFlor[idxChar],
            color: colores[colorIdx]
          };
        }
      }

      fila.push(celda);
    }
    grid.push(fila);
  }
  return grid;
}

const ESCENAS_BASE = [
  {
    tipo: "ramo-pooh",
    arriba: "Antes de cambiar de año...",
    abajo: "Toca la etiqueta del lazo para leer el secreto.",
    duracionMs: null
  },
  {
    tipo: "hilo",
    arriba: "Historia del hilo rojo (borrador temporal).",
    abajo: "Dos manos buscando el mismo pulso.",
    duracionMs: 5200
  },
  {
    tipo: "realidad",
    centro: "Aquí irá tu primera línea de realidad sobre negro.",
    duracionMs: 4500
  },
  {
    tipo: "carta",
    titulo: "1 de enero",
    cuerpo: "Pega aquí tu carta cuando la tengas lista.",
    duracionMs: null
  }
];

export default function NewYearSurprise({
  onFinish,
  escenas = ESCENAS_BASE,
  cartaParrafos = null
}) {
  const [indice, setIndice] = useState(0);
  const [frameRamo, setFrameRamo] = useState(0);
  const [progresoHilo, setProgresoHilo] = useState(0);
  const [notaAbierta, setNotaAbierta] = useState(false);

  const escenasEfectivas = useMemo(() => {
    if (!cartaParrafos || cartaParrafos.length === 0) return escenas;
    return escenas.map((esc) =>
      esc.tipo === "carta" ? { ...esc, parrafos: cartaParrafos } : esc
    );
  }, [escenas, cartaParrafos]);

  const escena = escenasEfectivas[indice] || escenasEfectivas[0];
  const esUltima = indice === escenasEfectivas.length - 1;

  const gridRamo = useMemo(() => generarRamo3DAscii(frameRamo), [frameRamo]);

  useEffect(() => {
    setFrameRamo(0);
    setProgresoHilo(0);
    setNotaAbierta(false);

    let intervaloRamo;
    if (escena.tipo === "ramo-pooh") {
      intervaloRamo = setInterval(() => {
        setFrameRamo((f) => (f + 1) % 60);
      }, 160);
    }

    let rafId;
    if (escena.tipo === "hilo") {
      const inicio = performance.now();
      const animar = (ahora) => {
        const t = Math.min(1, (ahora - inicio) / 2600);
        setProgresoHilo(t);
        if (t < 1) rafId = requestAnimationFrame(animar);
      };
      rafId = requestAnimationFrame(animar);
    }

    let timer;
    if (typeof escena.duracionMs === "number" && !esUltima) {
      timer = setTimeout(() => {
        setIndice((i) => i + 1);
      }, escena.duracionMs);
    }

    return () => {
      clearInterval(intervaloRamo);
      cancelAnimationFrame(rafId);
      clearTimeout(timer);
    };
  }, [indice, escena.tipo, escena.duracionMs, esUltima]);

  const avanzar = () => {
    if (!esUltima) {
      setIndice((i) => i + 1);
    } else if (onFinish) {
      onFinish();
    }
  };

  return (
    <div className="ny-overlay">
      <div className="ny-topbar">
        <span>180 latidos · 1 de enero</span>
        <button
          type="button"
          onClick={() => onFinish && onFinish()}
          className="ny-skip"
        >
          Saltar
        </button>
      </div>

      <div className="ny-stage">
        {escena.arriba && (
          <p className="ny-texto-arriba ny-fade">{escena.arriba}</p>
        )}

        {escena.tipo === "ramo-pooh" && (
          <div className="ny-hibrido-box ny-fade">
            {/* Capa 1: Pooh bien proporcionado (detrás del ramo) */}
            <svg
              viewBox="0 0 340 360"
              className="ny-pooh-back"
              aria-hidden="true"
            >
              {/* Orejas bajas y pegadas */}
              <ellipse
                cx="92"
                cy="148"
                rx="22"
                ry="20"
                fill="#f2c45a"
                stroke="#4a2e1b"
                strokeWidth="3"
              />
              <ellipse
                cx="248"
                cy="148"
                rx="22"
                ry="20"
                fill="#f2c45a"
                stroke="#4a2e1b"
                strokeWidth="3"
              />

              {/* Cuerpo rechoncho (camisa roja corta) */}
              <path
                d="M106 360 C100 296, 122 252, 170 252 C218 252, 240 296, 234 360 Z"
                fill="#c93b3b"
                stroke="#4a2e1b"
                strokeWidth="3"
              />
              {/* Cuello de la camisa */}
              <path
                d="M132 254 Q170 274 208 254"
                fill="none"
                stroke="#4a2e1b"
                strokeWidth="3"
                strokeLinecap="round"
              />

              {/* Cabeza ancha de Pooh */}
              <path
                d="M170 112 C218 112, 246 142, 244 184 C242 224, 214 252, 170 252 C126 252, 98 224, 96 184 C94 142, 122 112, 170 112 Z"
                fill="#f6cf6b"
                stroke="#4a2e1b"
                strokeWidth="3"
              />

              {/* Cejas finas */}
              <path
                d="M126 156 Q137 150 147 155"
                fill="none"
                stroke="#4a2e1b"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <path
                d="M193 155 Q203 150 214 156"
                fill="none"
                stroke="#4a2e1b"
                strokeWidth="2.6"
                strokeLinecap="round"
              />

              {/* Ojos */}
              <ellipse cx="138" cy="171" rx="5.2" ry="6.8" fill="#2b1912" />
              <circle cx="136.5" cy="168.5" r="1.8" fill="#ffffff" />
              <ellipse cx="202" cy="171" rx="5.2" ry="6.8" fill="#2b1912" />
              <circle cx="200.5" cy="168.5" r="1.8" fill="#ffffff" />

              {/* Hocico característico */}
              <path
                d="M138 192 C138 178, 202 178, 202 192 C202 214, 192 232, 170 232 C148 232, 138 214, 138 192 Z"
                fill="#fbe39c"
                stroke="#4a2e1b"
                strokeWidth="2.6"
              />
              {/* Nariz */}
              <path
                d="M156 188 C156 181, 184 181, 184 188 C184 195, 176 200, 170 200 C164 200, 156 195, 156 188 Z"
                fill="#2b1912"
              />
              {/* Sonrisa */}
              <path
                d="M152 211 Q170 225 188 211"
                fill="none"
                stroke="#2b1912"
                strokeWidth="3"
                strokeLinecap="round"
              />

              {/* Hombros superiores */}
              <path
                d="M112 276 C92 284, 88 308, 104 320"
                fill="none"
                stroke="#f6cf6b"
                strokeWidth="24"
                strokeLinecap="round"
              />
              <path
                d="M228 276 C248 284, 252 308, 236 320"
                fill="none"
                stroke="#f6cf6b"
                strokeWidth="24"
                strokeLinecap="round"
              />
            </svg>

            {/* Capa 2: Ramo de tulipanes en ASCII 3D */}
            <pre className="ny-ramo-ascii" aria-label="Ramo de tulipanes ASCII 3D">
              {gridRamo.map((fila, y) => (
                <div key={y} className="ny-ascii-row">
                  {fila.map((celda, x) =>
                    celda ? (
                      <span key={x} style={{ color: celda.color }}>
                        {celda.ch}
                      </span>
                    ) : (
                      <span key={x}> </span>
                    )
                  )}
                </div>
              ))}
            </pre>

            {/* Capa 3: Brazos y patitas abrazando el ramo por delante */}
            <svg
              viewBox="0 0 340 360"
              className="ny-pooh-arms"
              aria-hidden="true"
            >
              {/* Brazo izquierdo */}
              <path
                d="M104 316 C112 274, 134 252, 154 252"
                fill="none"
                stroke="#4a2e1b"
                strokeWidth="30"
                strokeLinecap="round"
              />
              <path
                d="M104 316 C112 274, 134 252, 154 252"
                fill="none"
                stroke="#f6cf6b"
                strokeWidth="24"
                strokeLinecap="round"
              />

              {/* Brazo derecho */}
              <path
                d="M236 316 C228 274, 206 252, 186 252"
                fill="none"
                stroke="#4a2e1b"
                strokeWidth="30"
                strokeLinecap="round"
              />
              <path
                d="M236 316 C228 274, 206 252, 186 252"
                fill="none"
                stroke="#f6cf6b"
                strokeWidth="24"
                strokeLinecap="round"
              />
            </svg>

            {/* Capa 4: Etiqueta tocable en el lazo */}
            <button
              type="button"
              onClick={() => setNotaAbierta((prev) => !prev)}
              className="ny-tag-btn"
              aria-label="Abrir nota de la etiqueta"
            >
              ♡ Ti amo
            </button>

            {notaAbierta && (
              <div
                className="ny-nota-backdrop"
                onClick={() => setNotaAbierta(false)}
              >
                <div
                  className="ny-nota-card"
                  onClick={(e) => e.stopPropagation()}
                >
                  <p className="ny-nota-texto">Ti amo</p>
                  <button
                    type="button"
                    className="ny-nota-cerrar"
                    onClick={() => setNotaAbierta(false)}
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {escena.tipo === "hilo" && (
          <svg
            viewBox="0 0 360 120"
            className="ny-hilo-svg ny-fade"
            onClick={avanzar}
            aria-label="Manos unidas por el hilo rojo"
          >
            <path
              d="M15 72 Q45 55 78 66 L96 72 Q84 92 56 90 L15 86 Z"
              className="ny-mano"
            />
            <path
              d="M345 72 Q315 55 282 66 L264 72 Q276 92 304 90 L345 86 Z"
              className="ny-mano"
            />
            <path
              d="M86 76 Q180 18 274 76"
              className="ny-hilo-rojo"
              pathLength="100"
              strokeDasharray="100"
              strokeDashoffset={100 - progresoHilo * 100}
            />
          </svg>
        )}

        {escena.tipo === "realidad" && (
          <h2 className="ny-realidad ny-fade" onClick={avanzar}>
            {escena.centro}
          </h2>
        )}

        {escena.tipo === "carta" && (
          <div className="ny-carta ny-fade">
            {escena.titulo && (
              <h3 className="ny-carta-titulo">{escena.titulo}</h3>
            )}
            {Array.isArray(escena.parrafos) ? (
              escena.parrafos.map((p, idx) => <p key={idx}>{p}</p>)
            ) : (
              <p>{escena.cuerpo}</p>
            )}
          </div>
        )}

        {escena.abajo && (
          <p className="ny-texto-abajo ny-fade">{escena.abajo}</p>
        )}
      </div>

      <div className="ny-footer">
        <div className="ny-dots">
          {escenasEfectivas.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Ir a escena ${i + 1}`}
              onClick={() => setIndice(i)}
              className={`ny-dot ${i === indice ? "is-active" : ""}`}
            />
          ))}
        </div>

        <button type="button" onClick={avanzar} className="ny-btn">
          {esUltima ? "Continuar a mi día" : "Siguiente"}
        </button>
      </div>
    </div>
  );
}