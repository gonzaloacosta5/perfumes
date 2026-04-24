import React from 'react';

const Failure = () => {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="bg-[#0a0a0a] border border-[#222] p-10 rounded-2xl max-w-md w-full text-center shadow-2xl">
        <div className="w-24 h-24 bg-[#e74c3c]/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-[#e74c3c]/20">
          <svg className="w-12 h-12 text-[#e74c3c]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </div>
        <h2 className="text-3xl font-light text-white mb-4 tracking-wide">Pago Declinado</h2>
        <p className="text-gray-400 mb-8 font-light leading-relaxed">No pudimos procesar tu transacción en este momento. Por favor, intenta nuevamente con otro medio de pago.</p>
        <button 
          onClick={() => window.location.href = '/'}
          className="w-full border border-[#444] text-white font-semibold py-3 rounded-xl hover:bg-[#1a1a1a] transition-colors"
        >
          Volver a la tienda
        </button>
      </div>
    </div>
  );
};

export default Failure;