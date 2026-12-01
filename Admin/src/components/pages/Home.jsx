import React from 'react';

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-6 text-center font-sans">
      <div className="w-full max-w-xl bg-white border border-slate-200 rounded-3xl p-8 md:p-12 shadow-sm transition-all">
        <h1 className="text-4xl md:text-5xl font-extrabold text-orange-600 tracking-tight mb-4">
          FestiBlast
        </h1>
        <p className="text-base md:text-lg text-slate-600 mb-8 leading-relaxed max-w-md mx-auto">
          Welcome to FestiBlast! The ultimate platform for celebration planning and festive management.
        </p>
        <div className="flex justify-center gap-4">
          <a 
            href="/admin/login" 
            className="inline-block px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-2xl shadow-md shadow-orange-500/10 transition-all hover:-translate-y-0.5"
          >
            Admin Login
          </a>
        </div>
      </div>
    </div>
  );
}
