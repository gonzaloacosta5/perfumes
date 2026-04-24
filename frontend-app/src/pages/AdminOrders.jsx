import React, { useState, useEffect } from 'react';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAdminOrders = async () => {
      try {
        const response = await fetch('http://localhost:8084/api/v1/purchases/admin/orders');
        if (!response.ok) throw new Error('Error al obtener los pedidos generales');
        
        const data = await response.json();
        setOrders(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminOrders();
  }, []);

  if (loading) return <div className="text-center mt-10 text-yellow-500">Cargando panel de administración...</div>;
  if (error) return <div className="text-center mt-10 text-red-500">Error: {error}</div>;

  return (
    <div className="max-w-6xl mx-auto p-6 mt-10 bg-gray-900 text-white rounded-lg shadow-2xl border border-gray-800">
      <h2 className="text-3xl font-light mb-8 text-yellow-500 tracking-wide">
        Panel de Administración: Todos los Pedidos
      </h2>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-700 bg-gray-800">
              <th className="p-4 font-semibold text-gray-300">ID Pedido</th>
              <th className="p-4 font-semibold text-gray-300">ID Cliente</th>
              <th className="p-4 font-semibold text-gray-300">Nombre Cliente</th>
              <th className="p-4 font-semibold text-gray-300">Estado</th>
              <th className="p-4 font-semibold text-gray-300">Total Abonado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            {orders.map(order => (
              <tr key={order.id} className="hover:bg-gray-800/50 transition-colors">
                <td className="p-4">{order.id}</td>
                <td className="p-4">{order.userId}</td>
                <td className="p-4 font-medium text-gray-200">{order.userName}</td>
                <td className="p-4">
                  <span style={{ 
                    background: order.status === 'COMPLETADO' ? '#2e7d32' : '#f39c12', 
                    padding: '0.2rem 0.8rem', 
                    borderRadius: '20px', 
                    fontSize: '0.75rem', 
                    color: order.status === 'COMPLETADO' ? '#fff' : '#000',
                    fontWeight: 'bold'
                  }}>
                    {order.status}
                  </span>
                </td>
                <td className="p-4 font-medium text-yellow-500">${order.totalPrice?.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminOrders;