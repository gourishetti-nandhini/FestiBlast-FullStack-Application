/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useEffect, useContext } from 'react';

const CartContext = createContext();

const DEFAULT_ADDRESSES = [
  {
    id: 1,
    name: "Nandhini G",
    phone: "9876543210",
    email: "nandhini@gmail.com",
    country: "India",
    pincode: "500081",
    flat: "Flat 402, Royal Residency",
    area: "Hi-Tech City, Madhapur",
    landmark: "Near Image Gardens",
    city: "Hyderabad",
    state: "Telangana"
  }
];

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    const localCart = localStorage.getItem('festiblast_cart');
    return localCart ? JSON.parse(localCart) : [];
  });

  const [addresses, setAddresses] = useState(() => {
    const localAddresses = localStorage.getItem('festiblast_addresses');
    return localAddresses ? JSON.parse(localAddresses) : DEFAULT_ADDRESSES;
  });

  const [selectedAddressId, setSelectedAddressId] = useState(() => {
    const localId = localStorage.getItem('festiblast_selected_address_id');
    return localId ? parseInt(localId) : (DEFAULT_ADDRESSES[0]?.id || null);
  });

  const [selectedPayment, setSelectedPayment] = useState(() => {
    const localPayment = localStorage.getItem('festiblast_selected_payment');
    return localPayment || '';
  });

  useEffect(() => {
    localStorage.setItem('festiblast_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('festiblast_addresses', JSON.stringify(addresses));
  }, [addresses]);

  useEffect(() => {
    if (selectedAddressId) {
      localStorage.setItem('festiblast_selected_address_id', selectedAddressId.toString());
    } else {
      localStorage.removeItem('festiblast_selected_address_id');
    }
  }, [selectedAddressId]);

  useEffect(() => {
    localStorage.setItem('festiblast_selected_payment', selectedPayment);
  }, [selectedPayment]);

  const addToCart = (product, quantity) => {
    setCart((prevCart) => {
      const existingItemIndex = prevCart.findIndex((item) => item.product.id === product.id);
      if (existingItemIndex > -1) {
        const newCart = [...prevCart];
        newCart[existingItemIndex].quantity += quantity;
        return newCart;
      }
      return [...prevCart, { product, quantity }];
    });
  };

  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => item.product.id !== productId));
  };

  const increaseQuantity = (productId) => {
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  const decreaseQuantity = (productId) => {
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.max(1, item.quantity - 1) }
          : item
      )
    );
  };

  const calculateTotal = () => {
    return cart.reduce(
      (totals, item) => {
        totals.totalItems += item.quantity;
        totals.subTotal += item.product.price * item.quantity;
        return totals;
      },
      { totalItems: 0, subTotal: 0 }
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const addAddress = (address) => {
    const newAddress = {
      ...address,
      id: Date.now()
    };
    setAddresses((prev) => [...prev, newAddress]);
    setSelectedAddressId(newAddress.id);
    return newAddress.id;
  };

  const updateAddress = (updatedAddress) => {
    setAddresses((prev) =>
      prev.map((addr) => (addr.id === updatedAddress.id ? updatedAddress : addr))
    );
  };

  const selectAddress = (addressId) => {
    setSelectedAddressId(addressId);
  };

  const selectPayment = (paymentMethod) => {
    setSelectedPayment(paymentMethod);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        increaseQuantity,
        decreaseQuantity,
        calculateTotal,
        clearCart,
        addresses,
        selectedAddressId,
        selectedPayment,
        addAddress,
        updateAddress,
        selectAddress,
        selectPayment
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
