import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { 
  Package, 
  ShoppingCart, 
  Users, 
  IndianRupee, 
  Plus, 
  Edit, 
  Trash2, 
  FileText, 
  Check, 
  X, 
  TrendingUp, 
  Clock, 
  MessageSquare,
  AlertCircle,
  FolderOpen
} from 'lucide-react';

import AdminLayout from '../../Layout/AdminLayout';
import Statscard from '../../../sidecomponents/Admin/Statscard';

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('tab') || 'dashboard';
  });

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get('tab');
    if (tab) {
      setActiveTab(tab);
    }
  }, [location.search]);

  // ==========================================
  // Mock State Management
  // ==========================================
  
  // 1. Products State
  const [products, setProducts] = useState([]);

  // 2. Orders State
  const [orders, setOrders] = useState([]);

  // Customers State
  const [customers, setCustomers] = useState([]);

  // Dashboard Stats State
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalCustomers: 0,
    totalOrders: 0,
    todaysRevenue: 0,
    monthlyRevenue: 0,
    lowStockCount: 0,
    recentSales: []
  });

  // POS States
  const [posCart, setPosCart] = useState([]);
  const [posSearch, setPosSearch] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [posPaymentMethod, setPosPaymentMethod] = useState('Cash');
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [latestInvoice, setLatestInvoice] = useState(null);

  // 3. Categories State
  const [categories, setCategories] = useState([
    { id: 1, name: 'Rockets', count: 12 },
    { id: 2, name: 'Fountains', count: 8 },
    { id: 3, name: 'Handheld', count: 15 },
    { id: 4, name: 'Spinners', count: 6 },
    { id: 5, name: 'Sparklers', count: 10 }
  ]);

  // 4. Activity Logs State
  const [activities, setActivities] = useState([
    { id: 1, text: 'New order ORD-9487 received', time: '10 min ago', icon: ShoppingCart, color: 'text-orange-500 bg-orange-50' },
    { id: 2, text: "Product 'Ground Chakkars' updated (stock: 8)", time: '1 hr ago', icon: Package, color: 'text-amber-500 bg-amber-50' },
    { id: 3, text: 'Customer registered: Sarah Connor', time: '5 hrs ago', icon: Users, color: 'text-orange-500 bg-orange-50' },
    { id: 4, text: 'Review submitted by Amit S. for Rocket Bomb', time: '1 day ago', icon: MessageSquare, color: 'text-emerald-500 bg-emerald-50' },
  ]);

  // 5. Reviews State
  const [reviews, setReviews] = useState([
    { id: 1, customer: 'Amit S.', product: 'Rocket Bomb', rating: 5, comment: 'Outstanding height and sound! Truly spectacular.', date: '1 day ago' },
    { id: 2, customer: 'Rakesh G.', product: 'Flower Pots', rating: 4, comment: 'Very bright colors, lasted about 30 seconds.', date: '2 days ago' },
    { id: 3, customer: 'Divya K.', product: 'Sparklers', rating: 5, comment: 'Very safe for kids, low smoke. Recommend!', date: '3 days ago' },
  ]);

  // ==========================================
  // Modal & Dialog Trigger States
  // ==========================================
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({ name: '', category: 'Rockets', price: '', stock: '', image: '/images/rocket.png', supplier: 'Standard' });

  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [categoryForm, setCategoryForm] = useState({ name: '' });

  const [toast, setToast] = useState(null);
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, title: '', message: '', onConfirm: null });

  // Trigger brief alert toasts
  const triggerToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const getProductImageSrc = (imagePath) => {
    if (!imagePath) return '';
    
    // Extract filename from URL or path
    const parts = imagePath.split('/');
    const filename = parts[parts.length - 1].toLowerCase();
    
    if (filename.includes('flowerpot')) {
      return '/images/flowerpot.png';
    }
    if (filename.includes('sparkler')) {
      return '/images/sparklers.png';
    }
    if (filename.includes('chakkar') || filename.includes('chakra')) {
      return '/images/chakra.png';
    }
    if (filename.includes('rocket')) {
      return '/images/rocket.png';
    }
    
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://') || imagePath.startsWith('/')) {
      return imagePath;
    }
    return `/images/${imagePath}`;
  };

  // Fetch products from backend
  const fetchProducts = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/products');
      const categoryMap = {
        1: 'Rockets',
        2: 'Fountains',
        3: 'Handheld',
        4: 'Spinners',
        5: 'Sparklers'
      };
      const formattedProducts = response.data.map(item => {
        let status = 'In Stock';
        if (item.stock === 0) status = 'Out of Stock';
        else if (item.stock <= 10) status = 'Low Stock';
        
        return {
          id: item.product_id,
          name: item.product_name,
          category: categoryMap[item.category_id] || 'Rockets',
          price: item.price,
          stock: item.stock,
          status: status,
          image: item.image_url,
          supplier: item.supplier || 'Standard'
        };
      });
      setProducts(formattedProducts);
    } catch (error) {
      console.error("Error fetching products:", error);
      triggerToast('Failed to fetch products from database', 'error');
    }
  };

  // Fetch orders from backend
  const fetchOrders = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/orders');
      const formattedOrders = response.data.map(item => {
        const dateObj = new Date(item.order_date);
        const formattedDate = dateObj.toISOString().split('T')[0];
        
        return {
          id: `ORD-${item.order_id}`,
          customer: item.customer_name,
          product: item.product_name || 'No products',
          amount: parseFloat(item.total_amount),
          status: item.order_status,
          date: formattedDate
        };
      });
      setOrders(formattedOrders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      triggerToast('Failed to fetch orders from database', 'error');
    }
  };

  // Fetch customers from backend
  const fetchCustomers = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/customers');
      setCustomers(response.data);
    } catch (error) {
      console.error("Error fetching customers:", error);
      triggerToast('Failed to fetch customers from database', 'error');
    }
  };

  // Fetch dashboard stats from backend
  const fetchDashboardStats = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/stats');
      setStats(response.data);
    } catch (error) {
      console.error("Error fetching dashboard statistics:", error);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts();
      fetchOrders();
      fetchCustomers();
      fetchDashboardStats();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // Initialize selected customer id for POS
  useEffect(() => {
    if (customers.length > 0 && !selectedCustomerId) {
      setSelectedCustomerId(customers[0].customer_id.toString());
    }
  }, [customers, selectedCustomerId]);

  // ==========================================
  // Action Handlers
  // ==========================================

  // POS Action Handlers
  const addToPosCart = (product) => {
    if (product.stock <= 0) {
      triggerToast(`Product '${product.name}' is out of stock!`, 'error');
      return;
    }

    setPosCart(prevCart => {
      const existing = prevCart.find(item => item.id === product.id);
      if (existing) {
        if (existing.quantity + 1 > product.stock) {
          triggerToast(`Insufficient Stock: Only ${product.stock} units available`, 'error');
          return prevCart;
        }
        return prevCart.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prevCart, { id: product.id, name: product.name, price: product.price, stock: product.stock, quantity: 1, image: product.image }];
    });
    triggerToast(`Added '${product.name}' to bill`);
  };

  const updatePosCartQuantity = (productId, delta) => {
    setPosCart(prevCart => {
      const item = prevCart.find(i => i.id === productId);
      if (!item) return prevCart;

      const newQty = item.quantity + delta;
      if (newQty <= 0) {
        return prevCart.filter(i => i.id !== productId);
      }

      if (newQty > item.stock) {
        triggerToast(`Insufficient Stock: Only ${item.stock} units available`, 'error');
        return prevCart;
      }

      return prevCart.map(i => i.id === productId ? { ...i, quantity: newQty } : i);
    });
  };

  const cancelPosBill = () => {
    setPosCart([]);
    setPosSearch('');
    if (customers.length > 0) {
      setSelectedCustomerId(customers[0].customer_id.toString());
    }
    setPosPaymentMethod('Cash');
    triggerToast('POS billing cart cleared');
  };

  const completePosSale = async () => {
    if (posCart.length === 0) {
      triggerToast('No items in the billing cart', 'error');
      return;
    }
    if (!selectedCustomerId) {
      triggerToast('Please select a customer', 'error');
      return;
    }

    const items = posCart.map(item => ({
      productId: item.id,
      quantity: item.quantity,
      price: item.price
    }));
    const totalAmount = posCart.reduce((sum, item) => sum + (item.quantity * item.price), 0);

    try {
      const response = await axios.post('http://localhost:5000/api/orders/pos', {
        customerId: parseInt(selectedCustomerId),
        items,
        totalAmount,
        paymentMethod: posPaymentMethod
      });

      if (response.status === 201) {
        triggerToast('Sale Completed Successfully', 'success');
        
        // Log activity
        const log = {
          id: Date.now(),
          text: `POS Sale completed: Invoice ${response.data.invoiceNumber} (₹${totalAmount})`,
          time: 'Just now',
          icon: ShoppingCart,
          color: 'text-orange-500 bg-orange-50'
        };
        setActivities(prevActivities => [log, ...prevActivities]);

        const customer = customers.find(c => c.customer_id.toString() === selectedCustomerId);
        const invoiceData = {
          order_id: response.data.orderId,
          invoiceNumber: response.data.invoiceNumber,
          order_date: response.data.date,
          total_amount: totalAmount,
          payment_status: 'Paid',
          order_status: 'Delivered',
          payment_method: posPaymentMethod,
          customer_name: customer ? customer.full_name : 'Unknown Customer',
          customer_email: customer ? customer.email : '',
          items: posCart.map(item => ({
            product_id: item.id,
            product_name: item.name,
            quantity: item.quantity,
            price: Number(item.price),
            image_url: item.image
          }))
        };
        
        // Reset states
        setPosCart([]);
        setPosSearch('');

        // Refresh stats & inventories
        await fetchProducts();
        await fetchDashboardStats();
        await fetchOrders();

        // Navigate to dedicated invoice page
        navigate(`/invoice/${response.data.orderId}`, { state: { invoiceData } });
      }
    } catch (err) {
      console.error("POS completed sale error:", err);
      triggerToast(err.response?.data?.message || 'Failed to complete POS sale', 'error');
    }
  };

  const handlePrint = (invoice) => {
    const printWindow = window.open('', '_blank', 'width=600,height=800');
    printWindow.document.write(`
      <html>
        <head>
          <title>Invoice ${invoice.invoiceNumber}</title>
          <style>
            body { font-family: 'Poppins', sans-serif; padding: 20px; color: #1d1e2c; }
            .header { text-align: center; margin-bottom: 25px; }
            .header h1 { margin: 0; color: #ea580c; font-size: 1.8rem; }
            .header p { margin: 5px 0 0 0; color: #64748b; font-size: 0.9rem; }
            .details { margin-bottom: 20px; font-size: 0.85rem; line-height: 1.5; border-bottom: 1px dashed #cbd5e1; padding-bottom: 15px; }
            .details p { margin: 3px 0; }
            .table { border-collapse: collapse; margin-bottom: 25px; width: 100%; font-size: 0.85rem; }
            .table th, .table td { padding: 8px 10px; text-align: left; }
            .table th { border-bottom: 2px solid #e2e8f0; font-weight: 700; color: #475569; }
            .table td { border-bottom: 1px solid #f1f5f9; color: #334155; }
            .total { text-align: right; font-size: 1.05rem; font-weight: bold; margin-top: 15px; border-top: 1px dashed #cbd5e1; padding-top: 15px; color: #ea580c; }
            .footer { text-align: center; margin-top: 40px; font-size: 0.75rem; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 15px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>FestiBlast</h1>
            <p>Sivakasi Cracker Store Receipt</p>
          </div>
          <div class="details">
            <p><strong>Invoice Number:</strong> ${invoice.invoiceNumber}</p>
            <p><strong>Date:</strong> ${new Date(invoice.date).toLocaleString()}</p>
            <p><strong>Customer:</strong> ${invoice.customerName}</p>
            <p><strong>Payment Choice:</strong> ${invoice.paymentMethod}</p>
          </div>
          <table class="table">
            <thead>
              <tr>
                <th>Cracker Name</th>
                <th style="text-align: center;">Qty</th>
                <th style="text-align: right;">Unit Price</th>
                <th style="text-align: right;">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${invoice.items.map(item => `
                <tr>
                  <td>${item.name}</td>
                  <td style="text-align: center;">${item.quantity}</td>
                  <td style="text-align: right;">₹${item.price.toFixed(2)}</td>
                  <td style="text-align: right;">₹${(item.quantity * item.price).toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="total">
            Grand Total: ₹${invoice.grandTotal.toFixed(2)}
          </div>
          <div class="footer">
            Thank you for purchasing with FestiBlast!<br/>Have a safe, colorful and happy Diwali celebration!
          </div>
          <script>
            window.onload = function() {
              window.print();
              window.close();
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };
  
  // Logout handler
  const handleLogout = () => {
    setConfirmModal({
      isOpen: true,
      title: 'Confirm Logout',
      message: 'Are you sure you want to log out from FestiBlast Admin? You will need to log in again to access the control center.',
      onConfirm: () => {
        navigate('/admin/login');
      }
    });
  };

  // Product CRUD
  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    setProductForm({ name: '', category: 'Rockets', price: '', stock: '', image: '/images/rocket.png', supplier: 'Standard' });
    setShowProductModal(true);
  };

  const handleOpenEditProduct = (product) => {
    setEditingProduct(product);
    setProductForm({ 
      name: product.name, 
      category: product.category, 
      price: product.price, 
      stock: product.stock,
      image: product.image || '/images/rocket.png',
      supplier: product.supplier || 'Standard'
    });
    setShowProductModal(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!productForm.name || !productForm.price || productForm.stock === '') {
      triggerToast('Please fill all required fields', 'error');
      return;
    }

    const price = parseFloat(productForm.price);
    const stock = parseInt(productForm.stock);
    let status = 'In Stock';
    if (stock === 0) status = 'Out of Stock';
    else if (stock <= 10) status = 'Low Stock';

    const categoryNameToId = {
      'Rockets': 1,
      'Fountains': 2,
      'Handheld': 3,
      'Spinners': 4,
      'Sparklers': 5
    };

    const backendData = {
      productName: productForm.name,
      description: '',
      categoryId: categoryNameToId[productForm.category] || 1,
      price,
      stock,
      imageUrl: productForm.image,
      status,
      supplier: productForm.supplier || 'Standard'
    };

    try {
      if (editingProduct) {
        // Edit mode
        await axios.put(`http://localhost:5000/api/products/${editingProduct.id}`, backendData);
        
        // Log activity
        const log = {
          id: Date.now(),
          text: `Product '${productForm.name}' updated by Admin`,
          time: 'Just now',
          icon: Package,
          color: 'text-amber-500 bg-amber-50'
        };
        setActivities([log, ...activities]);
        triggerToast(`Product '${productForm.name}' successfully updated!`);
      } else {
        // Add mode
        await axios.post('http://localhost:5000/api/products', backendData);
        
        // Log activity
        const log = {
          id: Date.now(),
          text: `New product '${productForm.name}' added to inventory`,
          time: 'Just now',
          icon: Plus,
          color: 'text-orange-500 bg-orange-50'
        };
        setActivities([log, ...activities]);
        triggerToast(`Product '${productForm.name}' created successfully!`);
      }

      await fetchProducts();
      setShowProductModal(false);
    } catch (error) {
      console.error("Error saving product:", error);
      triggerToast('Failed to save product to database', 'error');
    }
  };

  /* eslint-disable-next-line no-unused-vars */
  const handleDeleteProduct = (id, name) => {
    setConfirmModal({
      isOpen: true,
      title: 'Delete Product',
      message: `Are you sure you want to permanently delete '${name}' from your inventory? This action cannot be undone.`,
      onConfirm: async () => {
        try {
          await axios.delete(`http://localhost:5000/api/products/${id}`);
          
          // Log activity
          // eslint-disable-next-line react-hooks/purity
          const log = {
            id: Date.now(),
            text: `Product '${name}' removed from inventory`,
            time: 'Just now',
            icon: Trash2,
            color: 'text-rose-500 bg-rose-50'
          };
          setActivities(prevActivities => [log, ...prevActivities]);
          triggerToast(`Product '${name}' deleted successfully`, 'success');

          await fetchProducts();
        } catch (error) {
          console.error("Error deleting product:", error);
          triggerToast('Failed to delete product from database', 'error');
        }
      }
    });
  };

  // Order status transitions
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const dbId = typeof orderId === 'string' ? orderId.replace('ORD-', '') : orderId;
      await axios.put(`http://localhost:5000/api/orders/${dbId}`, { status: newStatus });
      setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      
      // eslint-disable-next-line react-hooks/purity
      const log = {
        id: Date.now(),
        text: `Order ${orderId} status set to: ${newStatus}`,
        time: 'Just now',
        icon: ShoppingCart,
        color: 'text-orange-500 bg-orange-50'
      };
      setActivities([log, ...activities]);
      triggerToast(`Order ${orderId} updated to ${newStatus}`);
    } catch (error) {
      console.error("Error updating order status:", error);
      triggerToast('Failed to update order status in database', 'error');
    }
  };

  // Category additions
  const handleSaveCategory = (e) => {
    e.preventDefault();
    if (!categoryForm.name.trim()) return;

    const newCat = {
      id: Date.now(),
      name: categoryForm.name.trim(),
      count: 0
    };
    setCategories([...categories, newCat]);
    
    const log = {
      id: Date.now(),
      text: `New category '${categoryForm.name}' created`,
      time: 'Just now',
      icon: FolderOpen,
      color: 'text-orange-500 bg-orange-50'
    };
    setActivities([log, ...activities]);
    triggerToast(`Category '${categoryForm.name}' created!`);
    setShowCategoryModal(false);
    setCategoryForm({ name: '' });
  };

  const handleGenerateReport = () => {
    triggerToast('Generating sales and operations report...');
    setTimeout(() => {
      triggerToast('Report downloaded successfully as FestiBlast_Q2_Report.pdf', 'success');
    }, 1500);
  };



  // Get color badges for status
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Delivered':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'Processing':
        return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'Pending':
        return 'bg-amber-50 text-amber-700 border-amber-100';
      case 'Cancelled':
        return 'bg-rose-50 text-rose-700 border-rose-100';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-100';
    }
  };

  const getProductStatusBadge = (status) => {
    switch (status) {
      case 'In Stock':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'Low Stock':
        return 'bg-amber-50 text-amber-700 border-amber-100';
      case 'Out of Stock':
        return 'bg-rose-50 text-rose-700 border-rose-100';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-100';
    }
  };

  return (
    <AdminLayout activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout}>
      
      {/* Toast Notification Popup */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl border animate-in slide-in-from-top-3 duration-300 ${
          toast.type === 'error' 
            ? 'bg-rose-50 text-rose-800 border-rose-150' 
            : 'bg-emerald-50 text-emerald-800 border-emerald-150'
        }`}>
          {toast.type === 'error' ? <AlertCircle className="w-5 h-5" /> : <Check className="w-5 h-5" />}
          <span className="text-sm font-semibold">{toast.message}</span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 1: DASHBOARD OVERVIEW */}
      {/* ========================================================================= */}
      {activeTab === 'dashboard' && (
        <>
          {/* Dashboard Header greeting section - Warm strictly light-themed layout with flat orange borders */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-orange-50/70 border border-orange-100 p-6 md:p-8 rounded-3xl text-slate-800 shadow-sm">
            <div className="space-y-1.5">
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">Welcome back, Admin! 👋</h2>
              <p className="text-slate-600 text-sm md:text-base max-w-xl font-medium">
                The FestiBlast dashboard is loaded and live. Here is the operational summary of your cracker shop for today.
              </p>
            </div>
            <div className="flex items-center gap-3 bg-white px-4 py-2.5 border border-orange-100 rounded-2xl text-slate-700 text-sm font-semibold shrink-0 shadow-sm">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              System Status Live
            </div>
          </div>

          {/* Stats Metrics Cards - orange & complimentary shades */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 md:gap-6">
            <Statscard 
              title="Total Products" 
              value={stats.totalProducts} 
              subtitle="All catalog items" 
              icon={Package} 
              accentClass="text-orange-600" 
              iconBgClass="bg-orange-50 text-orange-500" 
            />
            <Statscard 
              title="Total Customers" 
              value={stats.totalCustomers} 
              subtitle="Registered shoppers" 
              icon={Users} 
              accentClass="text-orange-600" 
              iconBgClass="bg-orange-50 text-orange-500" 
            />
            <Statscard 
              title="Total Orders" 
              value={stats.totalOrders} 
              subtitle="Orders processed" 
              icon={ShoppingCart} 
              accentClass="text-amber-600" 
              iconBgClass="bg-amber-50 text-amber-500" 
            />
            <Statscard 
              title="Today's Revenue" 
              value={`₹${stats.todaysRevenue.toLocaleString()}`} 
              subtitle="Real-time sales today" 
              icon={IndianRupee} 
              accentClass="text-emerald-600" 
              iconBgClass="bg-emerald-50 text-emerald-500" 
            />
            <Statscard 
              title="Monthly Revenue" 
              value={`₹${stats.monthlyRevenue.toLocaleString()}`} 
              subtitle="This month sales" 
              icon={IndianRupee} 
              accentClass="text-emerald-600" 
              iconBgClass="bg-emerald-50 text-emerald-500" 
            />
            <Statscard 
              title="Low Stock Products" 
              value={stats.lowStockCount} 
              subtitle="Items <= 10 units" 
              icon={AlertCircle} 
              accentClass="text-rose-600" 
              iconBgClass="bg-rose-50 text-rose-500" 
            />
          </div>

          {/* Dashboard Two-Column Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left 2/3 Column: Tables, Charts & Actions */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Quick Actions Card */}
              <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
                <h3 className="text-base font-bold text-slate-800 tracking-tight">Quick Operations</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <button 
                    onClick={handleOpenAddProduct}
                    className="flex flex-col items-center justify-center gap-2 p-4 bg-slate-50 hover:bg-orange-50 border border-slate-100 hover:border-orange-200 rounded-2xl text-slate-700 hover:text-orange-700 font-semibold text-xs transition-all hover:-translate-y-0.5"
                  >
                    <div className="p-2.5 bg-white shadow-sm rounded-xl text-orange-600">
                      <Plus className="w-4 h-4" />
                    </div>
                    Add Product
                  </button>
                  <button 
                    onClick={() => setShowCategoryModal(true)}
                    className="flex flex-col items-center justify-center gap-2 p-4 bg-slate-50 hover:bg-orange-50 border border-slate-100 hover:border-orange-200 rounded-2xl text-slate-700 hover:text-orange-700 font-semibold text-xs transition-all hover:-translate-y-0.5"
                  >
                    <div className="p-2.5 bg-white shadow-sm rounded-xl text-orange-600">
                      <FolderOpen className="w-4 h-4" />
                    </div>
                    Add Category
                  </button>
                  <button 
                    onClick={() => setActiveTab('orders')}
                    className="flex flex-col items-center justify-center gap-2 p-4 bg-slate-50 hover:bg-orange-50 border border-slate-100 hover:border-orange-200 rounded-2xl text-slate-700 hover:text-orange-700 font-semibold text-xs transition-all hover:-translate-y-0.5"
                  >
                    <div className="p-2.5 bg-white shadow-sm rounded-xl text-orange-600">
                      <ShoppingCart className="w-4 h-4" />
                    </div>
                    View Orders
                  </button>
                  <button 
                    onClick={handleGenerateReport}
                    className="flex flex-col items-center justify-center gap-2 p-4 bg-slate-50 hover:bg-orange-50 border border-slate-100 hover:border-orange-200 rounded-2xl text-slate-700 hover:text-orange-700 font-semibold text-xs transition-all hover:-translate-y-0.5"
                  >
                    <div className="p-2.5 bg-white shadow-sm rounded-xl text-orange-600">
                      <FileText className="w-4 h-4" />
                    </div>
                    Generate Report
                  </button>
                </div>
              </div>

              {/* Reports Preview Card - solid charts */}
              <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-800 tracking-tight">Reports & Business Analytics</h3>
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-xl">
                    <TrendingUp className="w-3.5 h-3.5" />
                    +18.4% MoM
                  </span>
                </div>
                
                {/* Visual Progress Metrics representing charts with flat solid colors */}
                <div className="space-y-4">
                  {/* Metric 1 */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs font-semibold text-slate-700">
                      <span>Monthly Sales (Target: ₹1,20,000)</span>
                      <span className="text-slate-500">₹95,000 / 79% achieved</span>
                    </div>
                    <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-orange-500 rounded-full" style={{ width: '79%' }}></div>
                    </div>
                  </div>

                  {/* Metric 2 */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs font-semibold text-slate-700">
                      <span>Top Selling Product Sales (Rocket Bomb)</span>
                      <span className="text-slate-500">55% of all category sales</span>
                    </div>
                    <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-500 rounded-full" style={{ width: '55%' }}></div>
                    </div>
                  </div>

                  {/* Metric 3 */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs font-semibold text-slate-700">
                      <span>Customer Growth Rate</span>
                      <span className="text-slate-500">+48 new signups / 85% score</span>
                    </div>
                    <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: '85%' }}></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Sales Section */}
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-800 tracking-tight">Recent Sales</h3>
                  <button 
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-bold text-orange-600 hover:text-orange-700 transition-colors"
                  >
                    View all orders
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-55 border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                        <th className="px-6 py-4">Invoice Number</th>
                        <th className="px-6 py-4">Customer</th>
                        <th className="px-6 py-4">Amount</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 text-sm text-slate-600">
                      {stats.recentSales.map((sale) => (
                        <tr key={sale.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-3.5 font-bold text-slate-800">INV-{sale.id.replace('ORD-', '')}</td>
                          <td className="px-6 py-3.5 font-semibold text-slate-800">{sale.customer}</td>
                          <td className="px-6 py-3.5 font-extrabold text-slate-800">₹{sale.amount}</td>
                          <td className="px-6 py-3.5">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusBadge(sale.status)}`}>
                              {sale.status}
                            </span>
                          </td>
                          <td className="px-6 py-3.5 text-xs text-slate-400 font-semibold">{sale.date}</td>
                        </tr>
                      ))}
                      {stats.recentSales.length === 0 && (
                        <tr>
                          <td colSpan="5" className="px-6 py-10 text-center text-slate-400">
                            No recent sales found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Recent Products Section - rendering real product images */}
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-800 tracking-tight">Recent Products</h3>
                  <button 
                    onClick={() => setActiveTab('products')}
                    className="text-xs font-bold text-orange-600 hover:text-orange-700 transition-colors"
                  >
                    Manage inventory
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-55 border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                        <th className="px-6 py-4">Product</th>
                        <th className="px-6 py-4">Category</th>
                        <th className="px-6 py-4">Price</th>
                        <th className="px-6 py-4">Stock</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 text-sm text-slate-600">
                      {products.slice(0, 4).map((product) => (
                        <tr key={product.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-3.5">
                            <div className="flex items-center gap-3">
                              {product.image ? (
                                <img 
                                  src={getProductImageSrc(product.image)} 
                                  alt={product.name} 
                                  className="w-10 h-10 rounded-xl object-cover shadow-sm bg-slate-50 border border-slate-100 shrink-0" 
                                  onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = "https://placehold.co/100?text=Cracker";
                                  }}
                                />
                              ) : (
                                <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center font-bold text-xs shrink-0 border border-orange-100 shadow-sm">
                                  {product.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                </div>
                              )}
                              <span className="font-bold text-slate-800">{product.name}</span>
                            </div>
                          </td>
                          <td className="px-6 py-3.5 font-medium text-slate-500">{product.category}</td>
                          <td className="px-6 py-3.5 font-bold text-slate-800">₹{product.price}</td>
                          <td className="px-6 py-3.5 font-semibold text-slate-600">{product.stock} units</td>
                          <td className="px-6 py-3.5">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getProductStatusBadge(product.status)}`}>
                              {product.status}
                            </span>
                          </td>
                          <td className="px-6 py-3.5">
                            <div className="flex items-center gap-2">
                              <button 
                                onClick={() => handleOpenEditProduct(product)}
                                className="p-1 rounded-lg text-slate-400 hover:text-orange-600 hover:bg-slate-50 transition-colors"
                                aria-label="Edit"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>

            {/* Right 1/3 Column: Activity Feed & Alerts */}
            <div className="space-y-6">
              
              {/* Low Stock Alert Card */}
              {products.filter(p => p.stock <= 10).length > 0 && (
                <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-50 pb-3">
                    <h3 className="text-base font-bold text-slate-800 tracking-tight flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-rose-500" />
                      Low Stock Alert
                    </h3>
                    <span className="text-xs font-bold bg-rose-50 text-rose-650 px-2.5 py-1 rounded-xl">
                      {products.filter(p => p.stock <= 10).length} Items
                    </span>
                  </div>
                  <div className="space-y-3 max-h-[220px] overflow-y-auto custom-scrollbar pr-1">
                    {products.filter(p => p.stock <= 10).map((prod) => (
                      <div key={prod.id} className="flex justify-between items-center text-xs font-semibold text-slate-700 py-2 border-b border-slate-50 last:border-b-0">
                        <span className="text-slate-800">{prod.name}</span>
                        <span className="text-rose-600 font-bold bg-rose-50 px-2 py-0.5 rounded-lg">
                          {prod.stock} units left
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Activity Feed Card */}
              <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-slate-50 pb-4">
                  <h3 className="text-base font-bold text-slate-800 tracking-tight">Recent Actions & Logs</h3>
                  <span className="flex items-center gap-1 text-[11px] font-bold text-slate-400">
                    <Clock className="w-3.5 h-3.5" />
                    Real-time
                  </span>
                </div>
                
                <div className="relative pl-6 space-y-6 border-l border-slate-100">
                  {activities.map((act) => {
                    const ActIcon = act.icon;
                    return (
                      <div key={act.id} className="relative group">
                        {/* Timeline circle badge */}
                        <div className={`absolute -left-[37px] top-0.5 w-6 h-6 rounded-full border border-white flex items-center justify-center shrink-0 shadow-sm transition-transform duration-200 group-hover:scale-110 ${act.color}`}>
                          <ActIcon className="w-3 h-3 text-orange-600" />
                        </div>
                        
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-slate-700 leading-normal">
                            {act.text}
                          </p>
                          <span className="text-[10px] font-bold text-slate-400 block">
                            {act.time}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Review Panel Preview Card */}
              <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-5">
                <div className="flex items-center justify-between border-b border-slate-50 pb-3">
                  <h3 className="text-base font-bold text-slate-800 tracking-tight">Product Reviews</h3>
                  <button 
                    onClick={() => setActiveTab('reviews')}
                    className="text-xs font-bold text-orange-600 hover:text-orange-700 transition-colors"
                  >
                    See all
                  </button>
                </div>
                <div className="space-y-4">
                  {reviews.slice(0, 2).map((rev) => (
                    <div key={rev.id} className="space-y-2 text-xs border-b border-slate-50 last:border-b-0 pb-3 last:pb-0">
                      <div className="flex items-center justify-between font-semibold">
                        <span className="text-slate-800">{rev.customer}</span>
                        <div className="flex text-amber-400 text-sm">
                          {Array.from({ length: rev.rating }).map((_, i) => (
                            <span key={i}>★</span>
                          ))}
                        </div>
                      </div>
                      <p className="text-slate-500 italic">"{rev.comment}"</p>
                      <div className="flex justify-between items-center text-[10px] font-semibold text-slate-400">
                        <span>Product: <strong className="text-slate-500">{rev.product}</strong></span>
                        <span>{rev.date}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        </>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: PRODUCTS CATALOG (CRUD) with actual product images */}
      {/* ========================================================================= */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-800">Products Catalog</h2>
              <p className="text-slate-400 text-xs mt-1">Manage and edit your FestiBlast cracker inventory</p>
            </div>
            <button 
              onClick={handleOpenAddProduct}
              className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm px-4 py-2.5 rounded-2xl shadow-md shadow-orange-500/10 transition-all hover:-translate-y-0.5 shrink-0 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              Add New Cracker
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    <th className="px-6 py-4">ID</th>
                    <th className="px-6 py-4">Image</th>
                    <th className="px-6 py-4">Product Name</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Supplier</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Stock</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-sm text-slate-600">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-800">{product.id}</td>
                      <td className="px-6 py-4">
                        {product.image ? (
                          <img 
                            src={getProductImageSrc(product.image)} 
                            alt={product.name} 
                            className="w-12 h-12 rounded-2xl object-cover shadow-sm bg-slate-50 border border-slate-100" 
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = "https://placehold.co/150?text=Cracker";
                            }}
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center font-bold text-sm shadow-sm border border-orange-100">
                            {product.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-800">{product.name}</td>
                      <td className="px-6 py-4 font-medium text-slate-500">{product.category}</td>
                      <td className="px-6 py-4 font-medium text-slate-500">{product.supplier || 'Standard'}</td>
                      <td className="px-6 py-4 font-extrabold text-slate-800">₹{product.price}</td>
                      <td className="px-6 py-4 font-semibold text-slate-600">{product.stock} units</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getProductStatusBadge(product.status)}`}>
                          {product.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <button 
                            onClick={() => handleOpenEditProduct(product)}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-100 bg-slate-50 text-xs font-bold text-slate-700 hover:border-orange-200 hover:text-orange-600 transition-colors"
                            aria-label="Edit"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: ORDERS LIST */}
      {/* ========================================================================= */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-800">Orders Management</h2>
            <p className="text-slate-400 text-xs mt-1">Review active cracker shipments and updates</p>
          </div>

          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-55 border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    <th className="px-6 py-4">Order ID</th>
                    <th className="px-6 py-4">Customer</th>
                    <th className="px-6 py-4">Product Details</th>
                    <th className="px-6 py-4">Total Amount</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Action Options</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-sm text-slate-600">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-800">{order.id}</td>
                      <td className="px-6 py-4 font-semibold text-slate-800">{order.customer}</td>
                      <td className="px-6 py-4 font-medium text-slate-500">{order.product}</td>
                      <td className="px-6 py-4 font-extrabold text-slate-800">₹{order.amount}</td>
                      <td className="px-6 py-4 text-xs font-semibold text-slate-400">{order.date}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusBadge(order.status)}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <select
                          className="bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 rounded-xl px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-orange-500"
                          value={order.status}
                          onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Processing">Processing</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3.5: POS Sales Panel */}
      {/* ========================================================================= */}
      {activeTab === 'pos' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-800">POS Sales Terminal</h2>
            <p className="text-slate-400 text-xs mt-1">Process over-the-counter cracker orders dynamically</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Side: Product Selection (2/3 width) */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    placeholder="Search products by name, category, or supplier..."
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-orange-500 font-semibold text-xs"
                    value={posSearch}
                    onChange={(e) => setPosSearch(e.target.value)}
                  />
                </div>

                {/* Product Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto custom-scrollbar pr-1">
                  {products
                    .filter(p => {
                      const query = posSearch.toLowerCase();
                      return (
                        p.name.toLowerCase().includes(query) ||
                        p.category.toLowerCase().includes(query) ||
                        (p.supplier && p.supplier.toLowerCase().includes(query))
                      );
                    })
                    .map(product => (
                      <div key={product.id} className="bg-slate-50/50 rounded-2xl p-4 border border-slate-100 flex items-center gap-4 hover:border-orange-100 transition-all">
                        {product.image ? (
                          <img 
                            src={getProductImageSrc(product.image)} 
                            alt={product.name} 
                            className="w-16 h-16 rounded-xl object-cover shadow-sm bg-slate-50 border border-slate-100 shrink-0" 
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = "https://placehold.co/150?text=Cracker";
                            }}
                          />
                        ) : (
                          <div className="w-16 h-16 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center font-bold text-sm shrink-0 border border-orange-100 shadow-sm">
                            {product.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                          </div>
                        )}
                        <div className="flex-1 min-w-0 space-y-1">
                          <h4 className="font-bold text-slate-800 text-xs truncate">{product.name}</h4>
                          <p className="text-slate-500 text-xs font-semibold">₹{product.price}</p>
                          <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold">
                            <span>Stock: <strong className={product.stock <= 10 ? "text-rose-600" : "text-slate-600"}>{product.stock} units</strong></span>
                            <span>{product.supplier}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => addToPosCart(product)}
                          disabled={product.stock <= 0}
                          className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 disabled:bg-slate-200 text-white disabled:text-slate-400 rounded-xl text-[10px] font-bold shadow-md shadow-orange-500/10 disabled:shadow-none shrink-0 transition-all hover:-translate-y-0.5"
                        >
                          Add
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            {/* Right Side: Current Bill & Customer Info (1/3 width) */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col max-h-[600px]">
              <h3 className="text-base font-bold text-slate-800 border-b border-slate-50 pb-3 mb-4">Current Bill</h3>

              {/* Customer Selection */}
              <div className="space-y-3 mb-4 text-xs font-semibold text-slate-700">
                <div className="space-y-1">
                  <label>Select Customer*</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-850 font-bold focus:outline-none focus:ring-1 focus:ring-orange-500"
                    value={selectedCustomerId}
                    onChange={(e) => setSelectedCustomerId(e.target.value)}
                  >
                    {customers.map(c => (
                      <option key={c.customer_id} value={c.customer_id}>{c.full_name} ({c.email})</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Bill Items List */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-1 custom-scrollbar mb-4 min-h-[150px] border-b border-slate-50">
                {posCart.map(item => (
                  <div key={item.id} className="flex justify-between items-center text-xs font-semibold text-slate-700 py-2 border-b border-slate-50 last:border-b-0">
                    <div className="min-w-0 flex-1 pr-2">
                      <p className="text-slate-800 font-bold truncate">{item.name}</p>
                      <p className="text-slate-400 text-[10px]">₹{item.price} each</p>
                    </div>
                    <div className="flex items-center gap-2 pr-3 shrink-0">
                      <button
                        onClick={() => updatePosCartQuantity(item.id, -1)}
                        className="w-5 h-5 rounded bg-slate-100 text-slate-600 font-bold flex items-center justify-center hover:bg-slate-200"
                      >
                        -
                      </button>
                      <span className="w-6 text-center font-bold text-slate-800">{item.quantity}</span>
                      <button
                        onClick={() => updatePosCartQuantity(item.id, 1)}
                        className="w-5 h-5 rounded bg-slate-100 text-slate-600 font-bold flex items-center justify-center hover:bg-slate-200"
                      >
                        +
                      </button>
                    </div>
                    <span className="text-slate-800 font-bold shrink-0">₹{(item.quantity * item.price).toFixed(2)}</span>
                  </div>
                ))}
                {posCart.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center text-slate-400 text-xs py-10">
                    Cart is empty. Add items to bill.
                  </div>
                )}
              </div>

              {/* Total Calculations */}
              <div className="pt-3 space-y-2 text-xs font-semibold text-slate-700 mb-4">
                <div className="flex justify-between">
                  <span className="text-slate-500">Total Items:</span>
                  <span className="text-slate-800 font-bold">{posCart.reduce((sum, item) => sum + item.quantity, 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Subtotal:</span>
                  <span className="text-slate-800 font-bold">₹{posCart.reduce((sum, item) => sum + (item.quantity * item.price), 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold border-t border-slate-100 pt-2 text-slate-800">
                  <span>Grand Total:</span>
                  <span className="text-orange-600">₹{posCart.reduce((sum, item) => sum + (item.quantity * item.price), 0).toFixed(2)}</span>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="space-y-3 mb-4 text-xs font-semibold text-slate-700">
                <div className="space-y-1">
                  <label>Payment Method*</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-850 font-bold focus:outline-none focus:ring-1 focus:ring-orange-500"
                    value={posPaymentMethod}
                    onChange={(e) => setPosPaymentMethod(e.target.value)}
                  >
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="Credit Card">Credit Card</option>
                    <option value="Debit Card">Debit Card</option>
                  </select>
                </div>
              </div>

              {/* POS Buttons */}
              <div className="flex gap-2">
                <button
                  onClick={cancelPosBill}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl text-xs transition-colors"
                >
                  Cancel Bill
                </button>
                <button
                  onClick={completePosSale}
                  disabled={posCart.length === 0}
                  className="flex-1 py-2.5 bg-orange-600 hover:bg-orange-700 disabled:bg-slate-200 text-white disabled:text-slate-400 font-bold rounded-xl text-xs transition-all hover:-translate-y-0.5 shadow-md shadow-orange-500/10 disabled:shadow-none"
                >
                  Complete Sale
                </button>
              </div>
            </div>
          </div>

          {/* Printable Invoice Modal Popup */}
          {showInvoiceModal && latestInvoice && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
              <div className="bg-white rounded-3xl w-full max-w-sm border border-slate-100 shadow-2xl overflow-hidden p-6 space-y-4 animate-in zoom-in-95 duration-200">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="font-extrabold text-slate-800 text-base">Sales Receipt Invoice</h3>
                  <button 
                    onClick={() => setShowInvoiceModal(false)}
                    className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-all"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-3 text-xs font-semibold text-slate-700 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <div className="text-center font-bold text-[13px] text-slate-800 pb-2 border-b border-slate-200">
                    FESTIBLAST RECEIPT
                  </div>
                  <div className="space-y-1">
                    <p><strong>Invoice No:</strong> {latestInvoice.invoiceNumber}</p>
                    <p><strong>Date:</strong> {new Date(latestInvoice.date).toLocaleString()}</p>
                    <p><strong>Customer:</strong> {latestInvoice.customerName}</p>
                    <p><strong>Payment Choice:</strong> {latestInvoice.paymentMethod}</p>
                  </div>

                  <div className="border-t border-b border-slate-200 py-2 my-2 space-y-1.5">
                    {latestInvoice.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span>{item.name} x {item.quantity}</span>
                        <span>₹{(item.quantity * item.price).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between font-bold text-xs text-slate-850 pt-1">
                    <span>Grand Total:</span>
                    <span className="text-orange-600">₹{latestInvoice.grandTotal.toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <button 
                    onClick={() => setShowInvoiceModal(false)}
                    className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-colors text-xs"
                  >
                    Close
                  </button>
                  <button 
                    onClick={() => handlePrint(latestInvoice)}
                    className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold shadow-md shadow-orange-500/10 transition-colors text-xs hover:-translate-y-0.5"
                  >
                    Print Receipt
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: CUSTOMERS */}
      {/* ========================================================================= */}
      {activeTab === 'customers' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-800">Registered Customers</h2>
            <p className="text-slate-400 text-xs mt-1">Contact information and customer status index</p>
          </div>

          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-55 border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    <th className="px-6 py-4">Customer ID</th>
                    <th className="px-6 py-4">Full Name</th>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4">Phone</th>
                    <th className="px-6 py-4">Address</th>
                    <th className="px-6 py-4">Registration Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-sm text-slate-600">
                  {customers.map((cust) => {
                    const regDate = new Date(cust.created_at).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    });
                    return (
                      <tr key={cust.customer_id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 font-bold text-slate-800">CUST-{cust.customer_id}</td>
                        <td className="px-6 py-4 font-semibold text-slate-800">{cust.full_name}</td>
                        <td className="px-6 py-4 font-medium text-slate-500">{cust.email}</td>
                        <td className="px-6 py-4 text-slate-600">{cust.phone}</td>
                        <td className="px-6 py-4 text-slate-600">{cust.address}</td>
                        <td className="px-6 py-4 text-xs font-semibold text-slate-400">{regDate}</td>
                      </tr>
                    );
                  })}
                  {customers.length === 0 && (
                    <tr>
                      <td colSpan="6" className="px-6 py-10 text-center text-slate-400">
                        No registered customers found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: CATEGORIES */}
      {/* ========================================================================= */}
      {activeTab === 'categories' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-800">Categories Manager</h2>
              <p className="text-slate-400 text-xs mt-1">Cracker classification definitions and index sizes</p>
            </div>
            <button 
              onClick={() => setShowCategoryModal(true)}
              className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm px-4 py-2.5 rounded-2xl shadow-md shadow-orange-500/10 transition-all hover:-translate-y-0.5 shrink-0"
            >
              <Plus className="w-4 h-4" />
              Add Category
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {categories.map((cat) => (
              <div key={cat.id} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4 hover:shadow-md transition-all">
                <div className="flex items-center justify-between">
                  <div className="p-3 bg-orange-50 text-orange-600 rounded-2xl">
                    <FolderOpen className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold bg-slate-50 text-slate-500 border border-slate-100 px-3 py-1 rounded-full">
                    Active
                  </span>
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-800 text-base">{cat.name}</h3>
                  <p className="text-slate-400 text-xs mt-1">Includes {cat.count || 5} product references</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

     
      {/* ========================================================================= */}
      {/* TAB 7: REPORTS */}
      {/* ========================================================================= */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-800">Analytics Reports</h2>
              <p className="text-slate-400 text-xs mt-1">Export database analytics and sales forecasts</p>
            </div>
            <button 
              onClick={handleGenerateReport}
              className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm px-4 py-2.5 rounded-2xl shadow-md shadow-orange-500/10 transition-all hover:-translate-y-0.5 shrink-0"
            >
              <FileText className="w-4 h-4" />
              Download Q2 Report
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-800 text-sm">Monthly Store Sales Breakdown</h3>
              <div className="space-y-3 pt-2">
                {[
                  { month: 'May 2026', revenue: '₹42,000', progress: '65%' },
                  { month: 'June 2026', revenue: '₹78,000', progress: '85%' },
                  { month: 'July 2026 (Current)', revenue: '₹95,000', progress: '90%' },
                ].map((item, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-slate-700">
                      <span>{item.month}</span>
                      <span>{item.revenue}</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-orange-500" style={{ width: item.progress }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-800 text-sm">Traffic Acquisition Channels</h3>
              <div className="space-y-3 pt-2">
                {[
                  { channel: 'Direct Traffic', percent: '42%', color: 'bg-orange-500' },
                  { channel: 'Social Referral', percent: '28%', color: 'bg-amber-500' },
                  { channel: 'Organic Search', percent: '20%', color: 'bg-emerald-500' },
                  { channel: 'Email Campaigns', percent: '10%', color: 'bg-slate-500' }
                ].map((item, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-slate-700">
                      <span>{item.channel}</span>
                      <span>{item.percent}</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: item.percent, backgroundColor: item.color.replace('bg-', '#').replace('orange-500', '#f97316').replace('amber-500', '#f59e0b').replace('emerald-500', '#10b981').replace('slate-500', '#64748b') }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 8: SETTINGS */}
      {/* ========================================================================= */}
      {activeTab === 'settings' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-800">Admin Settings</h2>
            <p className="text-slate-400 text-xs mt-1">Configure your FestiBlast store preferences</p>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm max-w-2xl space-y-6">
            <div className="space-y-4">
              <h3 className="font-bold text-slate-800 text-sm border-b border-slate-50 pb-2">Operational Alerts</h3>
              <div className="space-y-3">
                <label className="flex items-center justify-between text-xs font-semibold text-slate-700 cursor-pointer">
                  <span>Send low stock alerts (less than 10 units)</span>
                  <input type="checkbox" defaultChecked className="rounded text-orange-600 focus:ring-orange-500 w-4 h-4" />
                </label>
                <label className="flex items-center justify-between text-xs font-semibold text-slate-700 cursor-pointer">
                  <span>Require validation signature on delivered orders</span>
                  <input type="checkbox" defaultChecked className="rounded text-orange-600 focus:ring-orange-500 w-4 h-4" />
                </label>
                <label className="flex items-center justify-between text-xs font-semibold text-slate-700 cursor-pointer">
                  <span>Auto-generate sales summaries at midnight</span>
                  <input type="checkbox" className="rounded text-orange-600 focus:ring-orange-500 w-4 h-4" />
                </label>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-bold text-slate-800 text-sm border-b border-slate-50 pb-2">Shop Information</h3>
              <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-slate-700">
                <div className="space-y-1">
                  <span>Shop Name</span>
                  <input type="text" defaultValue="FestiBlast Store" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:border-orange-500" />
                </div>
                <div className="space-y-1">
                  <span>Contact Phone</span>
                  <input type="text" defaultValue="+91 98765 43210" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:border-orange-500" />
                </div>
              </div>
            </div>
            
            <button 
              onClick={() => triggerToast('Settings saved successfully')}
              className="bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all"
            >
              Save Configuration
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL DIALOGS AND FORMS */}
      {/* ========================================================================= */}

      {/* 1. Add/Edit Product Modal */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-md border border-slate-100 shadow-2xl overflow-hidden p-6 space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-800 text-lg">
                {editingProduct ? 'Edit Cracker Product' : 'Add New Cracker'}
              </h3>
              <button 
                onClick={() => setShowProductModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs font-semibold text-slate-700">
              <div className="space-y-1">
                <label>Product Name*</label>
                <input 
                  type="text" 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-orange-500 font-semibold"
                  placeholder="e.g. Rocket Bomb"
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label>Category*</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-850 focus:outline-none focus:ring-1 focus:ring-orange-500 font-bold"
                    value={productForm.category}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                  >
                    <option value="Rockets">Rockets</option>
                    <option value="Fountains">Fountains</option>
                    <option value="Handheld">Handheld</option>
                    <option value="Spinners">Spinners</option>
                    <option value="Sparklers">Sparklers</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label>Price (INR)*</label>
                  <input 
                    type="number" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-orange-500 font-semibold"
                    placeholder="e.g. 450"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label>Stock Count*</label>
                  <input 
                    type="number" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-orange-500 font-semibold"
                    placeholder="e.g. 40"
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label>Cracker Image*</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-850 focus:outline-none focus:ring-1 focus:ring-orange-500 font-bold"
                    value={productForm.image}
                    onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                  >
                    <option value="/images/rocket.png">Rocket Bomb</option>
                    <option value="/images/flowerpot.png">Flower Pots</option>
                    <option value="/images/sparklers.png">Sparklers</option>
                    <option value="/images/chakra.png">Ground Chakkars</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label>Supplier*</label>
                <select 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-850 focus:outline-none focus:ring-1 focus:ring-orange-500 font-bold"
                  value={productForm.supplier}
                  onChange={(e) => setProductForm({ ...productForm, supplier: e.target.value })}
                >
                  <option value="Standard">Standard</option>
                  <option value="Local">Local</option>
                  <option value="Imported">Imported</option>
                  <option value="Premium">Premium</option>
                </select>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button 
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="px-4 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold shadow-md shadow-orange-500/10 transition-colors"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Add Category Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-sm border border-slate-100 shadow-2xl overflow-hidden p-6 space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-800 text-lg">Add New Category</h3>
              <button 
                onClick={() => setShowCategoryModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-4 text-xs font-semibold text-slate-700">
              <div className="space-y-1">
                <label>Category Name*</label>
                <input 
                  type="text" 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-orange-500 font-semibold"
                  placeholder="e.g. Fountains"
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm({ name: e.target.value })}
                  required
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button 
                  type="button"
                  onClick={() => setShowCategoryModal(false)}
                  className="px-4 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold shadow-md shadow-orange-500/10 transition-colors"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. Custom Premium Confirmation Modal */}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-sm border border-slate-100 shadow-2xl overflow-hidden p-6 space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 text-rose-500">
              <AlertCircle className="w-6 h-6 shrink-0" />
              <h3 className="font-extrabold text-slate-800 text-lg">{confirmModal.title}</h3>
            </div>
            <p className="text-xs text-slate-500 font-semibold leading-relaxed">
              {confirmModal.message}
            </p>
            <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
              <button 
                type="button"
                onClick={() => setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: null })}
                className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-colors text-xs"
              >
                Cancel
              </button>
              <button 
                type="button"
                onClick={() => {
                  confirmModal.onConfirm();
                  setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: null });
                }}
                className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold shadow-md shadow-orange-500/10 transition-colors text-xs"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Bottom Footer */}
      <footer className="mt-8 border-t border-slate-150 py-5 text-center text-xs font-semibold text-slate-400 bg-white/50 backdrop-blur-md rounded-2xl border border-slate-100">
        © 2026 FestiBlast Admin Dashboard. All rights reserved.
      </footer>

    </AdminLayout>
  );
}
