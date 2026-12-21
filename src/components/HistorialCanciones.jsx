import React, { useEffect, useMemo, useState } from "react";
import "./HistorialCanciones.css";

// 🎵 Importación de las listas de canciones
import { TRACKS as TRACKS_VOL1 } from "../data/tracks";
import { TRACKS2 as TRACKS_VOL2 } from "../data/tracks2";

const LIMITE_VOLUMEN_1 = 180;

export default function HistorialCanciones({ onVolver, diaActual = 181 }) {
  const [historial, setHistorial] = useState([]);
  
  // Abre automáticamente la pestaña del Volumen II si ya sobrepasó el día 180
  const [pestañaActiva, setPestañaActiva] = useState(() =>
    diaActual > LIMITE_VOLUMEN_1 ? "vol2" : "vol1"
  );

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("historial") || "[]");
    setHistorial(data);
  }, []);

  const { volumen1, volumen2 } = useMemo(() => {
    // -------------------------------------------------------------
    // 📁 VOLUMEN I: Lista de 180 canciones de tracks.js + localStorage
    // -------------------------------------------------------------
    const historialVol1Map = new Map();
    historial.forEach((item, indice) => {
      const diaCalculado =
        typeof item.dia === "number" && item.dia > 0
          ? item.dia
          : historial.length - indice;

      if (diaCalculado <= LIMITE_VOLUMEN_1 && item.cancion) {
        historialVol1Map.set(diaCalculado, item.cancion);
      }
    });

    const listaVol1 = (TRACKS_VOL1 || []).map((track, idx) => {
      const dia = idx + 1;
      const cancionGuardada = historialVol1Map.get(dia);

      return {
        __dia: dia,
        cancion: cancionGuardada || track
      };
    });

    // -------------------------------------------------------------
    // 📁 VOLUMEN II: Canciones de tracks2.js + localStorage (Desbloqueo día a día)
    // -------------------------------------------------------------
    const diaEnVol2 = Math.max(0, diaActual - LIMITE_VOLUMEN_1);

    // 1. Mapear latidos/canciones guardadas en localStorage para el Vol 2
    const historialVol2Map = new Map();
    historial.forEach((item, indice) => {
      const diaCalculado =
        typeof item.dia === "number" && item.dia > 0
          ? item.dia
          : historial.length - indice;

      if (diaCalculado > LIMITE_VOLUMEN_1 && item.cancion) {
        const diaRelativoVol2 = diaCalculado - LIMITE_VOLUMEN_1;
        historialVol2Map.set(diaRelativoVol2, item.cancion);
      }
    });

    // 2. Filtrar tracks2.js según los días transcurridos y fusionar con localStorage
    const listaVol2 = (TRACKS_VOL2 || [])
      .filter((track, idx) => {
        const diaTrack = track.dia || track.id || idx + 1;
        return diaTrack <= diaEnVol2;
      })
      .map((track, idx) => {
        const diaTrack = track.dia || track.id || idx + 1;
        const cancionGuardada = historialVol2Map.get(diaTrack);

        return {
          __dia: LIMITE_VOLUMEN_1 + diaTrack,
          cancion: cancionGuardada || track
        };
      });

    return {
      volumen1: listaVol1,
      volumen2: listaVol2
    };
  }, [historial, diaActual]);

  const listaActiva = pestañaActiva === "vol1" ? volumen1 : volumen2;

  return (
    <div className="hc-wrapper">
      <div className="hc-panel">
        <h2 className="hc-titulo">Historial de Canciones</h2>
        <p className="hc-subtitulo">Cada canción que marcó un día</p>

        {/* PESTAÑAS */}
        <div className="hc-tabs">
          <button
            className={`hc-tab ${pestañaActiva === "vol1" ? "hc-tab-activa" : ""}`}
            onClick={() => setPestañaActiva("vol1")}
          >
            📁 ARCHIVO I: VOLUMEN I
          </button>
          <button
            className={`hc-tab ${pestañaActiva === "vol2" ? "hc-tab-activa" : ""}`}
            onClick={() => setPestañaActiva("vol2")}
          >
            📁 ARCHIVO II: VOLUMEN II
          </button>
        </div>

        {/* LISTA DE CANCIONES */}
        <div className="hc-lista">
          {listaActiva.length === 0 && (
            <p className="hc-vacio">
              {pestañaActiva === "vol1"
                ? "Aún no hay canciones registradas en el Volumen I."
                : "El Archivo II se irá revelando día a día en el Volumen II."}
            </p>
          )}

          {listaActiva.map((item, index) => {
            const cancion = item.cancion || {};
            const titulo = cancion.nombre || cancion.titulo || "Canción sin título";
            const artista = cancion.artista || "Artista desconocido";
            const portada = cancion.portada || cancion.cover || cancion.imagen;

            return (
              <div key={item.__dia || index} className="hc-card">
                <div
                  className="hc-portada"
                  style={{
                    backgroundImage: portada ? `url(${portada})` : "none"
                  }}
                >
                  {!portada && (
                    <span className="material-symbols-outlined">music_note</span>
                  )}
                </div>
                <div className="hc-info">
                  <span className="hc-dia-tag">Día {item.__dia}</span>
                  <p className="hc-cancion-titulo">{titulo}</p>
                  <p className="hc-cancion-artista">{artista}</p>
                </div>
                {cancion.link && (
                  <a
                    href={cancion.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hc-abrir-link"
                    aria-label="Abrir canción"
                  >
                    <span className="material-symbols-outlined">open_in_new</span>
                  </a>
                )}
              </div>
            );
          })}
        </div>

        <button className="hc-volver-btn" onClick={onVolver}>
          Volver
        </button>
      </div>
    </div>
  );
}