// import React, { useState, useEffect } from 'react';
// import { CssBaseline } from '@material-ui/core';
// import { BrowserRouter as Router, Switch, Route } from 'react-router-dom';

// import { Navbar, Products, Cart, Checkout } from './components';
// import { commerce } from './lib/commerce';

// const App = () => {
//   const [mobileOpen, setMobileOpen] = React.useState(false);
//   const [products, setProducts] = useState([]);
//   const [cart, setCart] = useState({});
//   const [order, setOrder] = useState({});
//   const [errorMessage, setErrorMessage] = useState('');

//   const fetchProducts = async () => {
//     const { data } = await commerce.products.list();

//     setProducts(data);
//   };

//   const fetchCart = async () => {
//     setCart(await commerce.cart.retrieve());
//   };

//   const handleAddToCart = async (productId, quantity) => {
//     const item = await commerce.cart.add(productId, quantity);

//     setCart(item.cart);
//   };

//   const handleUpdateCartQty = async (lineItemId, quantity) => {
//     const response = await commerce.cart.update(lineItemId, { quantity });

//     setCart(response.cart);
//   };

//   const handleRemoveFromCart = async (lineItemId) => {
//     const response = await commerce.cart.remove(lineItemId);

//     setCart(response.cart);
//   };

//   const handleEmptyCart = async () => {
//     const response = await commerce.cart.empty();

//     setCart(response.cart);
//   };

//   const refreshCart = async () => {
//     const newCart = await commerce.cart.refresh();

//     setCart(newCart);
//   };

//   const handleCaptureCheckout = async (checkoutTokenId, newOrder) => {
//     try {
//       const incomingOrder = await commerce.checkout.capture(checkoutTokenId, newOrder);

//       setOrder(incomingOrder);

//       refreshCart();
//     } catch (error) {
//       setErrorMessage(error.data.error.message);
//     }
//   };

//   useEffect(() => {
//     fetchProducts();
//     fetchCart();
//   }, []);

//   const handleDrawerToggle = () => setMobileOpen(!mobileOpen);

//   return (
//     <Router>
//       <div style={{ display: 'flex' }}>
//         <CssBaseline />
//         <Navbar totalItems={cart.total_items} handleDrawerToggle={handleDrawerToggle} />
//         <Switch>
//           <Route exact path="/">
//             <Products products={products} onAddToCart={handleAddToCart} handleUpdateCartQty />
//           </Route>
//           <Route exact path="/cart">
//             <Cart cart={cart} onUpdateCartQty={handleUpdateCartQty} onRemoveFromCart={handleRemoveFromCart} onEmptyCart={handleEmptyCart} />
//           </Route>
//           <Route path="/checkout" exact>
//             <Checkout cart={cart} order={order} onCaptureCheckout={handleCaptureCheckout} error={errorMessage} />
//           </Route>
//         </Switch>
//       </div>
//     </Router>
//   );
// };

// export default App;
import React, { useState, useEffect } from "react";
import { CssBaseline } from "@material-ui/core";
import { BrowserRouter as Router, Switch, Route } from "react-router-dom";

import { Navbar, Products, Cart } from "./components";

const money = (n) => ({
  raw: n,
  formatted: n.toFixed(2),
  formatted_with_symbol: `$${n.toFixed(2)}`,
});

const buildCart = (items) => {
  const line_items = items.map((i) => ({
    ...i,
    line_total: money(i.price.raw * i.quantity),
  }));
  return {
    line_items,
    total_items: line_items.reduce((sum, i) => sum + i.quantity, 0),
    subtotal: money(line_items.reduce((sum, i) => sum + i.line_total.raw, 0)),
  };
};

const App = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [items, setItems] = useState([]);
  const cart = buildCart(items);

  useEffect(() => {
    fetch("https://fakestoreapi.com/products")
      .then((res) => res.json())
      .then((data) =>
        setProducts(
          data.map((p) => ({
            id: p.id,
            name: p.title,
            description: p.description,
            price: money(p.price),
            image: { url: p.image },
            media: { source: p.image },
          })),
        ),
      )
      .catch((err) => console.error(err));
  }, []);

  const handleAddToCart = (productId, quantity) => {
    const product = products.find((p) => p.id === productId);

    setItems((prev) =>
      prev.some((i) => i.id === productId)
        ? prev.map((i) =>
            i.id === productId ? { ...i, quantity: i.quantity + quantity } : i,
          )
        : [...prev, { ...product, quantity }],
    );
  };

  const handleRemoveFromCart = (id) =>
    setItems((prev) => prev.filter((i) => i.id !== id));

  const handleUpdateCartQty = (id, quantity) => {
    if (quantity < 1) return handleRemoveFromCart(id);
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, quantity } : i)));
  };

  const handleEmptyCart = () => setItems([]);

  return (
    <Router>
      <div style={{ display: "flex" }}>
        <CssBaseline />
        <Navbar
          totalItems={cart.total_items}
          handleDrawerToggle={() => setMobileOpen(!mobileOpen)}
        />
        <Switch>
          <Route exact path="/">
            <Products products={products} onAddToCart={handleAddToCart} />
          </Route>
          <Route exact path="/cart">
            <Cart
              cart={cart}
              onUpdateCartQty={handleUpdateCartQty}
              onRemoveFromCart={handleRemoveFromCart}
              onEmptyCart={handleEmptyCart}
            />
          </Route>
          <Route exact path="/checkout">
            <h2 style={{ marginTop: 100, padding: 20 }}>
              Checkout abhi available nahi hai
            </h2>
          </Route>
        </Switch>
      </div>
    </Router>
  );
};

export default App;
