import React from 'react';

const Success = () => {
  const searchParams = new URLSearchParams(window.location.search);
  const paymentId = searchParams.get('payment_id');

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="bg-[#0a0a0a] border border-[#222] p-10 rounded-2xl max-w-md w-full text-center shadow-2xl">
        <div className="w-24 h-24 bg-[#2ecc71]/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-[#2ecc71]/20">
          <svg className="w-12 h-12 text-[#2ecc71]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
          </svg>
        </div>
        <h2 className="text-3xl font-light text-white mb-4 tracking-wide">¡Adquisición Exitosa!</h2>
        <p className="text-gray-400 mb-6 font-light leading-relaxed">Tu pago ha sido procesado con la distinción que mereces. Gracias por confiar en Perfumes de Lujo.</p>
        {paymentId && <p className="text-sm text-[#d4af37] mb-8 font-medium tracking-widest">OP: {paymentId}</p>}
        <button 
          onClick={() => window.location.href = '/'}
          className="w-full bg-white text-black font-semibold py-3 rounded-xl hover:bg-gray-200 transition-colors"
        >
          Volver a la colección
        </button>
      </div>
    </div>
  );
};

export default Success;