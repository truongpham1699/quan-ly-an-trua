// src/App.js
import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// Layout chung
import Navbar from "./Pages/HomePage/Navbar";
import Footer from "./Pages/HomePage/Footer";
import HomePage from "./Pages/HomePage/HomePage";

// User pages
import Login from "./Pages/User/Login";
import Register from "./Pages/User/Register";
import UserProfile from "./Pages/User/UserProfile";
import OrderPage from "./components/OrderManagement/OrderPage";
import UserOrders from "./components/OrderManagement/UserOrders";

// Admin / Owner pages
import AdminRestaurants from "./components/AdminManagement/AdminRestaurants";
import AdminFoods from "./components/AdminManagement/AdminFoods";
import OwnerOrders from "./components/OrderManagement/OwnerOrders";

// Public listing pages
import RestaurantsPage from "./Pages/HomePage/RestaurantsPage";
import FoodsPage from "./Pages/HomePage/FoodsPage";

export default function App() {
    const [currentUser, setCurrentUser] = useState(null);

    useEffect(() => {
        const stored = localStorage.getItem("user");
        if (stored) setCurrentUser(JSON.parse(stored));

        const handler = () => {
            const u = localStorage.getItem("user");
            setCurrentUser(u ? JSON.parse(u) : null);
        };

        window.addEventListener("userChanged", handler);
        return () => window.removeEventListener("userChanged", handler);
    }, []);

    return (
        <Router>
            <div className="d-flex flex-column min-vh-100">
                <Navbar currentUser={currentUser} />
                <main className="flex-grow-1">
                    <Routes>
                        {/* Public */}
                        <Route path="/" element={<HomePage />} />
                        <Route path="/restaurants" element={<RestaurantsPage currentUser={currentUser} />} />
                        <Route path="/foods" element={<FoodsPage currentUser={currentUser} />} />
                        <Route path="/restaurants/:restaurantId/foods" element={<FoodsPage currentUser={currentUser} />} />

                        {/* User */}
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/profile" element={<UserProfile currentUser={currentUser} />} />
                        <Route path="/cart" element={<OrderPage currentUser={currentUser} />} />
                        <Route path="/my-orders" element={<UserOrders currentUser={currentUser} />} />

                        {/* Admin */}
                        <Route path="/admin/restaurants" element={<AdminRestaurants currentUser={currentUser} />} />
                        <Route path="/admin/foods" element={<AdminFoods currentUser={currentUser} />} />
                        <Route path="/admin/orders" element={<OwnerOrders currentUser={currentUser} />} /> {/* Dùng chung OwnerOrders */}
                    </Routes>
                </main>
                <Footer />
            </div>
        </Router>
    );
}
