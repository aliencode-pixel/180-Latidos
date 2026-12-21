import React, { useState } from "react";
import "./PuzzleSemanas.css";

/* ============================================================
   PÁGINAS DEL DOSSIER (EXPORTS DE CANVA)
============================================================ */
const PAGINAS_CANVA = [
  "/puzzle/pag1.jpg",
  "/puzzle/pag2.jpg",
  "/puzzle/pag3.jpg"
];

export default function PuzzleSemanas({
  piezasDesbloqueadas = [],
  totalPiezas = 7,
  imagenFinal = "/puzzle/mural-completo.jpg"
}) {
  const [mostrarPuzzle, setMostrarPuzzle] = useState(false);
  const [dossierAbierto, setDossierAbierto] = useState(false);
  const [paginaActual, setPaginaActual] = useState(0);
  const [pausado, setPausado] = useState(false);

  const imagenMural = imagenFinal || "/puzzle/mural-completo.jpg";

  // 📊 Cálculo del progreso según la cantidad de piezas desbloqueadas
  const cantidadDesbloqueadas = piezasDesbloqueadas.length;
  const puzzleCompleto = cantidadDesbloqueadas >= totalPiezas;
  const porcentajeProgreso = Math.min(
    100,
    Math.max(0, (cantidadDesbloqueadas / totalPiezas) * 100)
  );

  const togglePausa = () => setPausado((p) => !p);

  const irPaginaAnterior = () => {
    setPausado(false);
    setPaginaActual((p) => (p === 0 ? PAGINAS_CANVA.length - 1 : p - 1));
  };

  const irPaginaSiguiente = () => {
    setPausado(false);
    setPaginaActual((p) => (p === PAGINAS_CANVA.length - 1 ? 0 : p + 1));
  };

  return (
    <div className="puzzle-piezas-wrapper w-full">
      {/* CAJA DEL ZOMBIE + BARRA DE PROGRESO */}
      <div className="zombie-panel bg-surface-container/70 backdrop-blur-md border border-outline-variant/30 rounded-2xl p-4">
        <div className="zombie-stage relative w-full h-12 mb-3">
          <div
            className="zombie-walker-progreso absolute top-0 transition-all duration-500 ease-out z-10"
            style={{ left: `calc(${porcentajeProgreso}% - 22px)` }}
          >
            <img
              src="/zombie-pollo.png"
              alt="Zombie constructor sobre la gallina"
              className="zombie-animado w-11 h-11 object-contain"
            />
          </div>

          <div className="zombie-barra-track absolute bottom-2 left-0 right-0 h-3 bg-white/10 rounded-full overflow-hidden border border-white/10">
            <div
              className="zombie-barra-fill h-full bg-gradient-to-r from-primary/60 to-primary transition-all duration-500 ease-out rounded-full"
              style={{ width: `${porcentajeProgreso}%` }}
            />
          </div>
        </div>

        <div className="zombie-info flex flex-col items-center text-center gap-2">
          {/* 🔢 Indicador numérico de piezas */}
          <span className="zombie-pieza-texto font-label-md text-primary font-semibold tracking-wider">
            PIEZA {cantidadDesbloqueadas} DE {totalPiezas}
          </span>
          <p className="zombie-mensaje font-body-md text-on-surface/80 text-sm">
            🏕️ Hay luces cálidas apareciendo en esta foto...
          </p>

          {puzzleCompleto && (
            <button
              className="zombie-btn-dossier mt-2 px-4 py-2 bg-primary text-on-primary rounded-xl font-label-md shadow-lg hover:brightness-110 active:scale-95 transition-all flex items-center gap-2"
              onClick={() => setDossierAbierto(true)}
            >
              Ver Archivos Vol. II 📜
            </button>
          )}

          <button
            className="zombie-btn-toggle font-label-md text-primary/90 hover:text-primary underline text-xs mt-1 transition-colors"
            data-tour="puzzle-boton"
            onClick={() => setMostrarPuzzle(!mostrarPuzzle)}
          >
            {mostrarPuzzle ? "Ocultar progreso ▲" : "Ver progreso del puzzle 🧩"}
          </button>
        </div>
      </div>

      {/* GRILLA DEL PUZZLE (7 PIEZAS CON CANDADO) */}
      {mostrarPuzzle && (
        <div className="puzzle-grid-card bg-surface-container/70 backdrop-blur-md border border-outline-variant/30 rounded-2xl p-4 mt-3">
          <div className="puzzle-icon-top text-center text-2xl mb-3">🧩</div>

          <div className="puzzle-grid grid grid-cols-3 gap-2">
            {Array.from({ length: totalPiezas }).map((_, i) => {
              const numPieza = i + 1;
              const desbloqueado = piezasDesbloqueadas.includes(numPieza);

              // 🎯 Coordenadas adaptadas para grilla de 3 columnas
              const col = i % 3;
              const row = Math.floor(i / 3);
              const posX = col * 50;
              const posY = row * 50;

              return (
                <div
                  key={numPieza}
                  className={`puzzle-piece aspect-square rounded-xl overflow-hidden relative border transition-all ${
                    desbloqueado
                      ? "unlocked border-primary/50 shadow-md"
                      : "locked bg-white/5 backdrop-blur-md border-[#aa8982]/20 flex flex-col items-center justify-center gap-1"
                  }`}
                >
                  {desbloqueado ? (
                    <div
                      className="piece-image w-full h-full bg-no-repeat"
                      style={{
                        backgroundImage: `url(${imagenMural})`,
                        backgroundSize: "300% 300%",
                        backgroundPosition: `${posX}% ${posY}%`
                      }}
                    />
                  ) : (
                    /* 🔒 Candado e indicador numérico por pieza */
                    <div className="piece-locked-content flex flex-col items-center justify-center text-on-surface/40 select-none">
                      <span className="material-symbols-outlined text-lg opacity-60">lock</span>
                      <span className="font-headline-sm font-bold text-xs">{numPieza}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* LECTOR DE DOSSIER — ARCHIVOS VOL. II */}
      {dossierAbierto && (
        <div
          className="dossier-overlay fixed inset-0 bg-background/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
          onClick={() => setDossierAbierto(false)}
        >
          <div
            className="dossier-frame bg-surface-container border border-outline-variant/40 rounded-3xl p-5 max-w-sm w-full relative shadow-2xl flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="dossier-btn-cerrar absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 text-on-surface hover:bg-white/20 flex items-center justify-center transition-colors"
              onClick={() => setDossierAbierto(false)}
              aria-label="Cerrar dossier"
            >
              ✕
            </button>

            <h3 className="dossier-titulo font-headline-md text-primary text-xl mb-4 text-center">
              Archivos Vol. II
            </h3>

            <div
              className="dossier-visor w-full aspect-[3/4] bg-black/40 rounded-2xl overflow-hidden relative cursor-pointer flex items-center justify-center border border-white/10"
              onClick={togglePausa}
              key={paginaActual}
            >
              <img
                src={PAGINAS_CANVA[paginaActual]}
                alt={`Página ${paginaActual + 1} del dossier`}
                className={`dossier-pagina w-full h-full object-contain transition-opacity duration-300 ${
                  pausado ? "opacity-75 scale-98" : "opacity-100"
                }`}
              />
            </div>

            <div className="dossier-controles flex items-center justify-between w-full mt-4 px-2">
              <button
                className="dossier-nav w-10 h-10 rounded-full bg-surface-container-high text-primary hover:bg-primary hover:text-on-primary transition-all flex items-center justify-center text-lg font-bold"
                onClick={irPaginaAnterior}
                aria-label="Página anterior"
              >
                ←
              </button>
              <span className="dossier-contador font-label-md text-on-surface/80 text-sm">
                Página {paginaActual + 1} de {PAGINAS_CANVA.length}
              </span>
              <button
                className="dossier-nav w-10 h-10 rounded-full bg-surface-container-high text-primary hover:bg-primary hover:text-on-primary transition-all flex items-center justify-center text-lg font-bold"
                onClick={irPaginaSiguiente}
                aria-label="Página siguiente"
              >
                →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}