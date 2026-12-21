import React, { useEffect, useMemo, useRef, useState } from "react";
import "./MultiverseTransition.css";

/* ============================================================
   TRANSICIÓN CINEMÁTICA LENTA & TENSIONAL
   "180 latidos" → "180 latidos: Vol. II"
============================================================ */

const TARGET_DIAGNOSTICO = 14000605;

// DURACIONES EXTENDIDAS (ms)
const DURACION_GLITCH = 5500;           // Step 2: Ruptura y error
const DURACION_CONTADOR = 6000;         // Step 3: Conteo lento de realidades
const RETRASO_BOTON_DIAGNOSTICO = 6500; // Step 3: Revelado del botón
const DURACION_WARP = 4200;             // Step 7: Salto dimensional épico

export default function MultiverseTransition({ onFinalizar }) {
  const [step, setStep] = useState(1);
  const [diagCount, setDiagCount] = useState(0);
  const [loadProgress, setLoadProgress] = useState(0);
  const [botonDiagnosticoListo, setBotonDiagnosticoListo] = useState(false);

  const audioCtxRef = useRef(null);
  const droneRef = useRef({ osc: null, filtro: null, gain: null, lfo: null });
  const latidoIntervalRef = useRef(null);

  /* ---------- HÁPTICA ---------- */
  const vibrar = (patron) => {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate(patron);
      } catch (e) {
        console.warn("Vibración bloqueada o no soportada:", e);
      }
    }
  };

  /* ---------- MOTOR DE AUDIO (Web Audio API) ---------- */
  const obtenerAudioCtx = () => {
    if (typeof window === "undefined") return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AC();
    }
    return audioCtxRef.current;
  };

  const desbloquearAudio = () => {
    const ctx = obtenerAudioCtx();
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
  };

  useEffect(() => {
    return () => {
      detenerDrone(0.1);
      detenerLatidos();
      
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* SYNTH DE LATIDO PROFUNDO */
  const reproducirGolpeLatido = (freqBase = 65, volumen = 0.25) => {
    const ctx = obtenerAudioCtx();
    if (!ctx) return;

    try {
      if (ctx.state === "suspended") ctx.resume();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freqBase, now);
      osc.frequency.exponentialRampToValueAtTime(25, now + 0.18);

      gain.gain.setValueAtTime(volumen, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.25);
    } catch (e) {}
  };

  const reproducirLatidoDoble = () => {
    reproducirGolpeLatido(70, 0.3);
    setTimeout(() => {
      reproducirGolpeLatido(55, 0.2);
      vibrar([30, 20, 20]);
    }, 220);
  };

  const iniciarLatidos = (intervaloMs = 1400) => {
    detenerLatidos();
    reproducirLatidoDoble();
    latidoIntervalRef.current = setInterval(() => {
      reproducirLatidoDoble();
    }, intervaloMs);
  };

  const detenerLatidos = () => {
    if (latidoIntervalRef.current) {
      clearInterval(latidoIntervalRef.current);
      latidoIntervalRef.current = null;
    }
  };

  /* EFECTOS DE SONIDO ESPECÍFICOS */
  const reproducirSfx = (tipo) => {
    desbloquearAudio();
    const ctx = obtenerAudioCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;

      if (tipo === "click") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = "sine";
        osc.frequency.setValueAtTime(580, now);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.16);
      } else if (tipo === "warp") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = "sine";
        osc.frequency.setValueAtTime(90, now);
        osc.frequency.exponentialRampToValueAtTime(1800, now + 2.5);
        gain.gain.setValueAtTime(0.01, now);
        gain.gain.linearRampToValueAtTime(0.22, now + 0.8);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 2.8);
        osc.start(now);
        osc.stop(now + 2.9);
      } else if (tipo === "success") {
        [440, 554.37, 659.25, 880].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.type = "sine";
          const t0 = now + i * 0.14;
          osc.frequency.setValueAtTime(freq, t0);
          gain.gain.setValueAtTime(0.001, t0);
          gain.gain.linearRampToValueAtTime(0.15, t0 + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.6);
          osc.start(t0);
          osc.stop(t0 + 0.65);
        });
      }
    } catch (e) {}
  };

  /* AMBIENTE / DRONE DE TENSIÓN */
  const iniciarDrone = () => {
    desbloquearAudio();
    const ctx = obtenerAudioCtx();
    if (!ctx || droneRef.current.osc) return;

    try {
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(45, ctx.currentTime);

      const filtro = ctx.createBiquadFilter();
      filtro.type = "lowpass";
      filtro.frequency.setValueAtTime(180, ctx.currentTime);
      filtro.Q.setValueAtTime(6, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 3.0);

      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.setValueAtTime(0.1, ctx.currentTime);
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(80, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(filtro.frequency);

      osc.connect(filtro);
      filtro.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      lfo.start();

      droneRef.current = { osc, filtro, gain, lfo };
    } catch (e) {}
  };

  const detenerDrone = (fadeOutSeg = 1.5) => {
    const d = droneRef.current;
    if (!d.osc) return;
    const ctx = audioCtxRef.current;
    try {
      if (ctx && ctx.state !== "closed") {
        const now = ctx.currentTime;
        d.gain.gain.cancelScheduledValues(now);
        d.gain.gain.setValueAtTime(d.gain.gain.value, now);
        d.gain.gain.linearRampToValueAtTime(0.0001, now + fadeOutSeg);
      }
      const oscAnterior = d.osc;
      const lfoAnterior = d.lfo;
      setTimeout(() => {
        try {
          oscAnterior.stop();
          lfoAnterior.stop();
        } catch (e) {}
      }, fadeOutSeg * 1000 + 100);
    } catch (e) {}
    droneRef.current = { osc: null, filtro: null, gain: null, lfo: null };
  };

  /* ---------- ACTIVADOR DEL ERROR Y AUDIO ---------- */
  const desencadenarError = () => {
    desbloquearAudio();
    
    // 🎵 EL AUDIO Y LA TENSIÓN COMIENZAN AQUÍ AHORA
    iniciarDrone();
    iniciarLatidos(1500);

    // 📳 PATRÓN DE VIBRACIÓN FUERTE Y LARGO (~5.5 segundos)
    // Pulsos largos (400ms-600ms) intercalados con pausas cortas (50ms)
    const patronGlitch = [
      400, 50, 500, 50, 600, 50, 400, 50,
      500, 50, 600, 50, 400, 50, 500, 50,
      600, 50, 400, 50, 500, 50, 200
    ];
    vibrar(patronGlitch);
    
    setStep(2);
  };

  /* ---------- SECUENCIA DE ESTADOS ---------- */
  useEffect(() => {
    let temporizador;

    if (step === 2) {
      // Avanzar al Step 3 tras mostrar la pantalla de glitch
      temporizador = setTimeout(() => setStep(3), DURACION_GLITCH);
    } else if (step === 7) {
      detenerLatidos();
      vibrar([50, 30, 50, 30, 400]);
      reproducirSfx("warp");
      temporizador = setTimeout(() => setStep(8), DURACION_WARP);
    } else if (step === 8) {
      detenerDrone(2.0);
    } else if (step === 10) {
      localStorage.setItem("vol2_transicion_completada", "true");
      temporizador = setTimeout(() => {
        if (onFinalizar) onFinalizar();
      }, 1200);
    }

    return () => temporizador && clearTimeout(temporizador);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  /* STEP 3: CONTADOR DE DIAGNÓSTICO */
  useEffect(() => {
    if (step !== 3) return;
    setDiagCount(0);
    setBotonDiagnosticoListo(false);
    const inicio = performance.now();
    let raf;

    const tick = (ahora) => {
      const progreso = Math.min(1, (ahora - inicio) / DURACION_CONTADOR);
      const suavizado = 1 - Math.pow(1 - progreso, 4);
      setDiagCount(Math.floor(suavizado * TARGET_DIAGNOSTICO));
      if (progreso < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const temporizadorBoton = setTimeout(
      () => setBotonDiagnosticoListo(true),
      RETRASO_BOTON_DIAGNOSTICO
    );

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(temporizadorBoton);
    };
  }, [step]);

  /* STEP 5: BARRA DE CARGA LENTA */
  useEffect(() => {
    if (step !== 5) return;
    setLoadProgress(0);
    const duracion = 4500;
    const inicio = performance.now();
    let raf;
    let finalizado = false;

    const tick = (ahora) => {
      const progreso = Math.min(1, (ahora - inicio) / duracion);
      setLoadProgress(Math.floor(progreso * 100));
      if (progreso < 1) {
        raf = requestAnimationFrame(tick);
      } else if (!finalizado) {
        finalizado = true;
        setTimeout(() => setStep(6), 800);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [step]);

  /* ELEMENTOS VISUALES COSMOS */
  const estrellas = useMemo(
    () =>
      Array.from({ length: 90 }).map((_, i) => ({
        id: i,
        top: Math.random() * 100,
        left: Math.random() * 100,
        size: Math.random() * 2 + 0.6,
        delay: Math.random() * 4,
        duracion: 3 + Math.random() * 3
      })),
    []
  );

  const lineasWarp = useMemo(
    () =>
      Array.from({ length: 46 }).map((_, i) => ({
        id: i,
        angulo: (360 / 46) * i + (Math.random() * 4 - 2),
        delay: Math.random() * 0.3,
        largo: 45 + Math.random() * 35
      })),
    []
  );

  /* ACCIÓN DEL BOTÓN 3 */
  const irADiagnostico = () => {
    if (!botonDiagnosticoListo) return;
    reproducirSfx("click");
    vibrar(20);
    setStep(4);
  };

  const recalibrarSenal = () => {
    reproducirSfx("click");
    vibrar(20);
    iniciarLatidos(1100); // Acelera los latidos
    setStep(5);
  };

  const navegarNuevaDimension = () => {
    reproducirSfx("click");
    vibrar([30, 20, 80]);
    setStep(7);
  };

  const revelarCoordenadas = () => {
    reproducirSfx("click");
    vibrar(20);
    setStep(9);
  };

  const entrarAlTablero = () => {
    reproducirSfx("success");
    vibrar([20, 15, 20]);
    setStep(10);
  };

  const formatearContador = (n) => n.toLocaleString("es-ES");

  return (
    <div className="mv-root">
      {/* ================= FASE 1: FALSO CIERRE CON BOTÓN ================= */}
      {step === 1 && (
        <div 
          className="mv-step mv-step-negro" 
          style={{ 
            display: "flex", 
            flexDirection: "column", 
            alignItems: "center", 
            justifyContent: "center",
            textAlign: "center"
          }}
        >
          <p className="mv-texto-tenue mv-fade-in-muy-lento">
            Gracias por acompañarme en estos 180 días. El registro ha
            concluido...
          </p>
          <button
            className="mv-boton mv-boton-neon mv-fade-in"
            style={{ marginTop: "3.5rem" }}
            onClick={desencadenarError}
          >
            CONTINUAR →
          </button>
        </div>
      )}

      {/* ================= FASE 2: GLITCH DE RUPTURA ================= */}
      {step === 2 && (
        <div className="mv-step mv-step-negro mv-glitch-activo">
          <div className="mv-crt-noise" />
          <div className="mv-vignette-tenso" />
          <div className="mv-glitch-barra mv-glitch-barra-1" />
          <div className="mv-glitch-barra mv-glitch-barra-2" />
          <p
            className="mv-error-texto"
            data-text="[ ERROR: SOBRECARGA TEMPORAL EN LA LÍNEA SAGRADA ]"
          >
            [ ERROR: SOBRECARGA TEMPORAL ]
          </p>
        </div>
      )}

      {/* ================= FASES 3–9: MULTIVERSO ================= */}
      {step >= 3 && step <= 9 && (
        <div className="mv-espacio">
          <div className="mv-vignette-tenso" />
          <div className="mv-estrellas">
            {estrellas.map((e) => (
              <span
                key={e.id}
                className="mv-estrella"
                style={{
                  top: `${e.top}%`,
                  left: `${e.left}%`,
                  width: `${e.size}px`,
                  height: `${e.size}px`,
                  animationDelay: `${e.delay}s`,
                  animationDuration: `${e.duracion}s`
                }}
              />
            ))}
          </div>
          <div className="mv-polvo-cosmico" />

          {step >= 6 && (
            <div
              className={`mv-nebulosa ${
                step === 7 ? "mv-nebulosa-warp" : ""
              } ${step >= 8 ? "mv-nebulosa-lejana" : ""}`}
            />
          )}

          {step === 7 && (
            <div className="mv-lineas-warp">
              {lineasWarp.map((l) => (
                <span
                  key={l.id}
                  className="mv-linea-warp"
                  style={{
                    "--r": `${l.angulo}deg`,
                    animationDelay: `${l.delay}s`,
                    width: `${l.largo}%`
                  }}
                />
              ))}
            </div>
          )}

          {step === 7 && <div className="mv-flash-blanco" />}

          <div className="mv-contenido">
            {/* STEP 3: Diagnóstico */}
            {step === 3 && (
              <div className="mv-hud mv-fade-in-lento">
                <p className="mv-hud-linea">Escaneando anomalía ...</p>
                <p className="mv-hud-linea mv-hud-linea-b">
                  Analizando realidades alternativas...
                </p>
                <p className="mv-hud-contador">
                  {formatearContador(diagCount)}
                </p>
                <button
                  className={`mv-boton mv-boton-neon ${
                    botonDiagnosticoListo ? "mv-boton-revelado" : "mv-boton-oculto"
                  }`}
                  onClick={irADiagnostico}
                  disabled={!botonDiagnosticoListo}
                >
                   INICIAR DIAGNÓSTICO
                </button>
              </div>
            )}

            {/* STEP 4: Desviación */}
            {step === 4 && (
              <div className="mv-fade-in mv-centro">
                <div className="mv-alerta-neon">
                  Detectada una desviación en el viaje.
                </div>
                <button
                  className="mv-boton mv-boton-neon"
                  onClick={recalibrarSenal}
                >
                   RECALIBRAR SEÑAL
                </button>
              </div>
            )}

            {/* STEP 5: Recalibración y carga */}
            {step === 5 && (
              <div className="mv-fade-in mv-centro">
                <p className="mv-texto-bodoni">
                  Creíste que 180 latidos eran la meta, pero en cada una de
                  las realidades analizadas en nuestro multiverso no existe
                  ninguna donde esto termine aquí.
                </p>
                <p className="mv-subtitulo-sistema">
                  Reprogramando interfaz para la siguiente dimensión...
                </p>
                <div className="mv-barra-carga">
                  <div
                    className="mv-barra-carga-fill"
                    style={{ width: `${loadProgress}%` }}
                  />
                </div>
                <p className="mv-barra-carga-pct">{loadProgress}%</p>
              </div>
            )}

            {/* STEP 6: Nebulosa */}
            {step === 6 && (
              <div className="mv-fade-in mv-centro mv-centro-abajo">
                <p className="mv-subtitulo-sistema">
                  Estructura cósmica detectada.
                </p>
                <button
                  className="mv-boton mv-boton-neon"
                  onClick={navegarNuevaDimension}
                >
                  🌌 NAVEGAR A LA NUEVA DIMENSIÓN
                </button>
              </div>
            )}

            {/* STEP 8: Revelado */}
            {step === 8 && (
              <div className="mv-fade-in mv-centro">
                <p className="mv-texto-revelado">
                  Bienvenida.
                </p>
                <button
                  className="mv-boton mv-boton-neon"
                  onClick={revelarCoordenadas}
                >
                  🪐 REVELAR COORDENADAS
                </button>
              </div>
            )}

            {/* STEP 9: Bienvenida Vol. II */}
            {step === 9 && (
              <div className="mv-fade-in mv-centro">
                <h1 className="mv-titulo-final">180 latidos: Vol. II</h1>
                <p className="mv-subtitulo-sistema">
                  Sincronización completada. Iniciando nuevos archivos.
                </p>
                <button
                  className="mv-boton mv-boton-final"
                  onClick={entrarAlTablero}
                >
                  ENTRAR AL TABLERO PRINCIPAL
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= STEP 10: CIERRE Y TRANSICIÓN ================= */}
      {step === 10 && (
        <div className="mv-step mv-step-negro">
          <p className="mv-texto-tenue mv-fade-in">Sincronizando...</p>
        </div>
      )}
    </div>
  );
}