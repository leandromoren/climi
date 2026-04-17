"use client";

import React, { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { useUser } from "@clerk/nextjs";

mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN || "";

export default function MapPage() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const { user, isLoaded } = useUser();
  const isPro = user?.publicMetadata?.plan === "pro";

  // --- 1. LÓGICA DE TIEMPO ESTILO QGIS ---
  // Calculamos el TS exacto que el servidor ya tiene listo
  const getQGISTimestamp = () => {
    const now = new Date();
    const minutes = now.getMinutes();
    const roundedMinutes = Math.floor(minutes / 10) * 10;
    now.setMinutes(roundedMinutes);
    now.setSeconds(0);
    now.setMilliseconds(0);
    // Restamos 10 minutos (como en el script de Python) para ir a lo seguro
    const finalDate = new Date(now.getTime() - 10 * 60 * 1000);
    return Math.floor(finalDate.getTime() / 1000);
  };

  // --- 2. FUNCIÓN DE CARGA DEL RADAR ---
  const loadRadar = async (m: mapboxgl.Map) => {
    try {
      const res = await fetch(
        `https://api.rainviewer.com/public/weather-maps.json?t=${Date.now()}`,
      );
      const data = await res.json();

      // Usamos los datos dinámicos que nos da la API
      const past = data.radar.past;
      const latest = past[past.length - 2]; // El segundo más nuevo es el más estable

      // La API nos dice exactamente qué servidor (host) y qué ruta (path) usar
      const host = data.host;
      const path = latest.path;

      if (m.getSource("rainviewer")) {
        m.removeLayer("radar-layer");
        m.removeSource("rainviewer");
      }

      m.addSource("rainviewer", {
        type: "raster",
        tiles: [
          // Armamos la URL oficial perfecta: host + path + opciones correctas (1_1)
          `${host}${path}/256/{z}/{x}/{y}/3/1_1.png`,
        ],
        tileSize: 256,
        maxzoom: 7
      });

      m.addLayer({
        id: "radar-layer",
        type: "raster",
        source: "rainviewer",
        paint: { 
          "raster-opacity": 0.65,
          "raster-fade-duration": 0 // Para que no haya parpadeo al actualizar
        },
      });

      console.log("Radar cargado. TS:", latest.time);
    } catch (err) {
      console.error("Error:", err);
    }
  };

  useEffect(() => {
    if (!mapContainer.current || !isLoaded) return;

    const m = new mapboxgl.Map({
      container: mapContainer.current,
      // Usamos un estilo un poco más claro para que los colores del radar resalten
      style: isPro
        ? "mapbox://styles/mapbox/satellite-streets-v12"
        : "mapbox://styles/mapbox/streets-v11",
      center: [-58.3816, -34.6037], // Buenos Aires
      zoom: 6,
    });

    m.on("load", () => {
      map.current = m;
      loadRadar(m);

      // Refrescar cada 10 minutos automáticamente
      const interval = setInterval(() => loadRadar(m), 10 * 60 * 1000);
      return () => clearInterval(interval);
    });

    return () => m.remove();
  }, [isLoaded, isPro]);

  return (
    <div className="relative w-full h-screen font-sans">
      <div ref={mapContainer} className="w-full h-full" />

      {/* HUD de FloodWatch */}
      <div className="absolute top-6 left-6 z-10 bg-white/95 p-5 rounded-[2rem] shadow-2xl border border-blue-100 w-64 backdrop-blur-md">
        <h1 className="font-black text-xl text-slate-900 tracking-tight flex items-center gap-2">
          <span className="text-blue-500">🌊</span> FloodWatch
        </h1>

        <div className="mt-4 flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              Radar Doppler en Vivo
            </span>
          </div>

          {/* Leyenda de Intensidad */}
          <div className="border-t pt-3">
            <div className="flex justify-between text-[8px] font-black text-slate-400 mb-1">
              <span>LLUVIA DÉBIL</span>
              <span>TORMENTA</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-gradient-to-r from-green-400 via-yellow-400 to-red-600" />
          </div>
        </div>
      </div>
    </div>
  );
}
