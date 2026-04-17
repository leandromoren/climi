"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import {
  SignIn,
  SignUpButton,
  SignOutButton,
  UserButton,
} from "@clerk/nextjs";
import UpgradeButton from "@/src/components/UpgradeButton";

export default function LandingPage() {
  const [timeLeft, setTimeLeft] = useState(60); 
  const isLocked = timeLeft === 0;

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setTimeout(() => setTimeLeft((current) => current - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft]);

  return (
    <main className="min-h-screen bg-slate-950 text-white font-sans">
      {/* 1. NAVBAR PROFESIONAL */}
      <nav className="flex justify-between items-center p-6 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
          FloodWatch America
        </div>
        
        <div className="flex items-center gap-4">
          <a href="#propuesta" className="hover:text-blue-400 transition text-sm">Propuesta</a>
          <a href="#precios" className="hover:text-blue-400 transition text-sm">Precios</a>

          {/* MUESTRA ESTO SI EL USUARIO NO ESTÁ LOGUEADO */}
            <SignIn />
            <SignUpButton mode="modal">
              <button className="text-sm bg-blue-600 hover:bg-blue-500 px-5 py-2 rounded-full font-semibold transition">
                Crear cuenta
              </button>
            </SignUpButton>

          {/* MUESTRA ESTO SI EL USUARIO YA ESTÁ LOGUEADO */}
            <Link href="/map" className="text-sm rounded-full border border-slate-700 px-5 py-2 font-semibold transition hover:border-blue-400">
              Ir al mapa
            </Link>
            <UpgradeButton />
            <UserButton />
        </div>
      </nav>

      {/* 2. HERO SECTION */}
      <section className="text-center py-20 px-4">
        <h1 className="text-5xl md:text-7xl font-extrabold mb-6 tracking-tight">
          Anticípate al agua. <br />
          <span className="text-blue-500">Protege lo que importa.</span>
        </h1>
        <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10">
          Inteligencia satelital SAR que atraviesa nubes y tormentas para
          avisarte del avance del agua antes que nadie.
        </p>
        
        <div className="flex justify-center gap-4 mt-10">
          <SignOutButton>
            <SignUpButton mode="modal">
              <button className="bg-white text-slate-950 px-8 py-4 rounded-2xl font-bold text-lg hover:bg-blue-400 transition transform hover:scale-105">
                Crear cuenta gratis
              </button>
            </SignUpButton>
          </SignOutButton>
          
            <Link href="/map" className="bg-white text-slate-950 px-8 py-4 rounded-2xl font-bold text-lg hover:bg-blue-400 transition transform hover:scale-105">
              Entrar al mapa
            </Link>

          <button className="bg-slate-900 border border-slate-800 px-8 py-4 rounded-2xl font-bold text-lg hover:bg-slate-800 transition">
            Hablar con un experto
          </button>
        </div>
      </section>

      {/* 3. CONTENEDOR DEL MAPA */}
      <section className="relative w-full h-[38rem] bg-slate-900 overflow-hidden border-y border-slate-800">
        {!isLocked && (
          <div className="absolute top-5 left-1/2 -translate-x-1/2 z-10 bg-black/60 backdrop-blur px-4 py-2 rounded-full border border-blue-500/50 text-sm">
            ⏳ Tiempo de prueba gratuita: <span className="font-mono text-blue-400">{timeLeft}s</span>
          </div>
        )}

        <div className={`w-full h-full transition-all duration-1000 ${isLocked ? "blur-xl grayscale" : ""}`}>
           {/* Aquí iría tu componente de Mapbox o un iframe preview */}
           <div className="flex items-center justify-center h-full text-slate-700">
             [ Vista previa del mapa interactivo ]
           </div>
        </div>

        {/* PAYWALL */}
        {isLocked && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/40 z-20 animate-in fade-in duration-700">
            <div className="bg-slate-900 p-8 rounded-3xl border border-slate-700 text-center shadow-2xl max-w-sm mx-4">
              <h2 className="text-2xl font-bold mb-4">¡Prueba concluida!</h2>
              <p className="text-slate-400 mb-6 text-sm">
                Regístrate para obtener monitoreo 24/7 y alertas personalizadas en tu zona.
              </p>
              
              <div className="flex flex-col gap-3">
                <SignOutButton>
                  <SignUpButton mode="modal">
                    <button className="w-full bg-blue-600 hover:bg-blue-500 py-3 rounded-xl font-bold transition">
                      Crear cuenta gratuita
                    </button>
                  </SignUpButton>
                </SignOutButton>
                
                  <Link href="/map" className="w-full bg-blue-600 hover:bg-blue-500 py-3 rounded-xl font-bold transition text-center">
                    Volver al mapa full
                  </Link>

                <button className="w-full bg-transparent border border-slate-700 py-3 rounded-xl font-bold hover:bg-slate-800 transition text-sm">
                  Ver planes premium
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}