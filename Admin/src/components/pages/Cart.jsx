import React from 'react';

export default function Cart() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-6 text-center font-sans">
      <div className="w-full max-w-xl bg-white border border-slate-200 rounded-3xl p-8 md:p-12 shadow-sm">
        <h1 className="text-3xl font-extrabold text-orange-600 tracking-tight mb-4">Your Cart</h1>
        <p className="text-slate-600 mb-8 leading-relaxed">
          Items you want to blast your party with will appear here.
        </p>
        <a 
          href="/" 
          className="text-orange-600 hover:text-orange-700 font-bold transition-colors"
        >
          &larr; Back to Home
        </a>
      </div>
    </div>
  );
}
