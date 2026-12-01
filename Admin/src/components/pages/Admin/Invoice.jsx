import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Printer, ArrowLeft, Sparkles, X, Mail, Calendar, CreditCard, User } from 'lucide-react';

export default function Invoice() {
  const { orderId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // 1. Check if invoice details were passed in React Router state
    if (location.state?.invoiceData) {
      setInvoice(location.state.invoiceData);
      setLoading(false);
      return;
    }

    // 2. Fetch invoice details from the backend using the orderId
    const fetchInvoice = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`http://localhost:5000/api/orders/${orderId}`);
        setInvoice(response.data);
        setError(null);
      } catch (err) {
        console.error("Error fetching invoice:", err);
        setError("Invoice data not found");
      } finally {
        setLoading(false);
      }
    };

    if (orderId) {
      fetchInvoice();
    } else {
      setError("Invoice data not found");
      setLoading(false);
    }
  }, [orderId, location.state]);

  const handlePrint = () => {
    window.print();
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return dateStr;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-orange-500/30 border-t-orange-500 rounded-full animate-spin"></div>
          <p className="text-slate-400 font-semibold text-sm">Generating FestiBlast Invoice...</p>
        </div>
      </div>
    );
  }

  if (error || !invoice) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4">
        <div className="bg-slate-800 border border-slate-700/60 p-8 rounded-3xl max-w-md w-full text-center space-y-6 shadow-2xl">
          <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 text-red-500 rounded-full flex items-center justify-center mx-auto">
            <X className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-white">Error</h2>
          <p className="text-slate-300 text-sm font-semibold">Invoice data not found</p>
          <button
            onClick={() => navigate('/admin/dashboard?tab=pos')}
            className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white font-extrabold rounded-2xl transition-all shadow-lg shadow-orange-500/15"
          >
            Back to POS
          </button>
        </div>
      </div>
    );
  }

  // Calculate subtotals
  const subtotal = invoice.items?.reduce((sum, item) => sum + (item.quantity * item.price), 0) || 0;
  const grandTotal = invoice.total_amount || invoice.grandTotal || subtotal;

  return (
    <div className="min-h-screen bg-slate-900 py-10 px-4 md:py-16 md:px-8 flex flex-col items-center select-none print:bg-white print:py-0 print:px-0">
      
      {/* Custom print styling */}
      <style>{`
        @media print {
          body {
            background-color: white !important;
            color: #1e293b !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .no-print {
            display: none !important;
          }
          .print-card {
            box-shadow: none !important;
            border: none !important;
            padding: 0 !important;
            margin: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            background: white !important;
            color: #1e293b !important;
          }
        }
      `}</style>

      {/* Buttons toolbar */}
      <div className="no-print w-full max-w-3xl flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
        <button
          onClick={() => navigate('/admin/dashboard?tab=pos')}
          className="flex items-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-bold rounded-2xl text-xs transition-colors border border-slate-700/50 w-full sm:w-auto justify-center"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to POS
        </button>
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 px-6 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-2xl text-xs transition-all shadow-md shadow-orange-500/10 hover:-translate-y-0.5 w-full sm:w-auto justify-center"
        >
          <Printer className="w-4 h-4" />
          Print Receipt
        </button>
      </div>

      {/* Invoice Card Container */}
      <div className="print-card bg-white text-slate-800 max-w-3xl w-full rounded-3xl shadow-2xl overflow-hidden border border-slate-100 p-8 md:p-12 space-y-8 print:border-none print:shadow-none">
        
        {/* Header (Company Logo and Title) */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-6 border-b border-slate-100 pb-8">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-orange-600 flex items-center justify-center text-white shadow-lg shadow-orange-500/20">
                <Sparkles className="w-5 h-5 animate-pulse" />
              </div>
              <span className="text-2xl font-black tracking-tight text-slate-900">FestiBlast</span>
            </div>
            <p className="text-slate-400 text-xs font-semibold">
              Sivakasi Premium Crackers & Fireworks Store
            </p>
          </div>
          <div className="text-left sm:text-right space-y-1">
            <h1 className="text-3xl font-black tracking-tight text-orange-600">INVOICE</h1>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">
              Retail Store Receipt
            </p>
          </div>
        </div>

        {/* Info Grid (Invoice and Customer details) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs leading-relaxed border-b border-slate-100 pb-8">
          {/* Invoice Details */}
          <div className="space-y-2.5">
            <h3 className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Invoice Details</h3>
            <div className="space-y-1.5 font-semibold text-slate-700">
              <div className="flex">
                <span className="w-24 text-slate-400">Invoice No:</span>
                <span className="text-slate-900 font-bold">{invoice.invoiceNumber || `INV-${invoice.order_id}`}</span>
              </div>
              <div className="flex">
                <span className="w-24 text-slate-400">Order ID:</span>
                <span className="text-slate-900 font-bold">#{invoice.order_id}</span>
              </div>
              <div className="flex">
                <span className="w-24 text-slate-400">Order Date:</span>
                <span className="text-slate-900 font-bold flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {formatDate(invoice.order_date)}
                </span>
              </div>
              <div className="flex">
                <span className="w-24 text-slate-400">Payment Method:</span>
                <span className="text-slate-900 font-bold flex items-center gap-1">
                  <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                  {invoice.payment_method || 'Cash'}
                </span>
              </div>
            </div>
          </div>

          {/* Customer Details */}
          <div className="space-y-2.5">
            <h3 className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Billed To</h3>
            <div className="space-y-1.5 font-semibold text-slate-700">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="text-slate-900 font-extrabold text-sm">{invoice.customer_name}</span>
              </div>
              {invoice.customer_email && (
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="text-slate-600">{invoice.customer_email}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Products Table */}
        <div className="space-y-3">
          <h3 className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Purchased Products</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-semibold text-slate-700">
              <thead>
                <tr className="border-b-2 border-slate-100 text-slate-400 font-bold text-[10px] uppercase tracking-wider">
                  <th className="py-3 pr-4">Product Image</th>
                  <th className="py-3 px-4">Product Name</th>
                  <th className="py-3 px-4 text-center">Quantity</th>
                  <th className="py-3 px-4 text-right">Price</th>
                  <th className="py-3 pl-4 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {invoice.items && invoice.items.map((item, index) => {
                  const itemPrice = Number(item.price) || 0;
                  const itemQuantity = Number(item.quantity) || 0;
                  const itemSubtotal = itemPrice * itemQuantity;
                  
                  // Prepend backend URL if it's a relative path
                  const imgSrc = item.image_url 
                    ? (item.image_url.startsWith('http') ? item.image_url : `http://localhost:5000${item.image_url}`)
                    : '/images/rocket.png';

                  return (
                    <tr key={index} className="align-middle">
                      <td className="py-3.5 pr-4">
                        <img 
                          src={imgSrc} 
                          alt={item.product_name} 
                          className="w-10 h-10 object-contain rounded-lg bg-slate-50 border border-slate-100 shrink-0" 
                          onError={(e) => { e.target.src = '/images/rocket.png'; }}
                        />
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-900">{item.product_name}</td>
                      <td className="py-3.5 px-4 text-center font-bold text-slate-900">{itemQuantity}</td>
                      <td className="py-3.5 px-4 text-right text-slate-600">₹{itemPrice.toFixed(2)}</td>
                      <td className="py-3.5 pl-4 text-right font-bold text-slate-900">₹{itemSubtotal.toFixed(2)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Order Summary & Grand Total */}
        <div className="border-t border-slate-100 pt-6 flex justify-end">
          <div className="w-full sm:w-64 space-y-3 text-xs font-semibold text-slate-700">
            <div className="flex justify-between">
              <span className="text-slate-400">Subtotal</span>
              <span className="text-slate-900">₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-3 text-sm font-bold">
              <span className="text-slate-900">Grand Total</span>
              <span className="text-orange-600 text-base font-black">₹{Number(grandTotal).toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Footer message */}
        <div className="border-t border-slate-100 pt-8 text-center space-y-1.5">
          <p className="text-slate-800 font-extrabold text-sm tracking-wide">
            Thank you for shopping with FestiBlast!
          </p>
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">
            Have a safe, colorful and happy Diwali celebration!
          </p>
        </div>

      </div>
    </div>
  );
}
