// src/Pages/HomePage/Navbar.js
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

export default function Navbar() {
    const [user, setUser] = useState(null);
    const [cartCount, setCartCount] = useState(0);
    const [myRestaurant, setMyRestaurant] = useState(null);
    const [foods, setFoods] = useState([]);
    const navigate = useNavigate();

    const loadUserAndCart = async () => {
        const savedUser = JSON.parse(localStorage.getItem("user"));
        let savedCart = JSON.parse(localStorage.getItem("cart")) || [];

        try {
            const foodRes = await axios.get("http://localhost:3000/foods");
            setFoods(foodRes.data);

            // Lọc cart chỉ giữ món còn tồn tại
            savedCart = savedCart.filter((item) =>
                foodRes.data.find((f) => f.id === item.foodId)
            );
            localStorage.setItem("cart", JSON.stringify(savedCart));
        } catch (err) {
            console.error("Không thể load foods:", err);
        }

        if (savedUser) {
            setUser(savedUser);

            try {
                const restaurantRes = await axios.get("http://localhost:3000/restaurants");
                const owned = restaurantRes.data.find((r) => r.ownerId === savedUser.id);
                setMyRestaurant(owned || null);
            } catch (err) {
                console.error(err);
            }
        }

        setCartCount(savedCart.reduce((sum, item) => sum + item.quantity, 0));
    };

    useEffect(() => {
        loadUserAndCart();

        const onUserChanged = () => loadUserAndCart();
        const onCartChanged = () => loadUserAndCart();

        window.addEventListener("userChanged", onUserChanged);
        window.addEventListener("cartChanged", onCartChanged);

        return () => {
            window.removeEventListener("userChanged", onUserChanged);
            window.removeEventListener("cartChanged", onCartChanged);
        };
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("user");
        localStorage.removeItem("cart");
        window.dispatchEvent(new Event("userChanged"));
        window.dispatchEvent(new Event("cartChanged"));
        setUser(null);
        setCartCount(0);
        setMyRestaurant(null);
        navigate("/");
    };

    return (
        <nav className="navbar navbar-expand-lg navbar-dark bg-primary px-3">
            <div className="container-fluid">
                <Link className="navbar-brand fw-bold" to="/">
                    🍱 Ăn trưa
                </Link>
                <button
                    className="navbar-toggler"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#navbarNav"
                >
                    <span className="navbar-toggler-icon"></span>
                </button>

                <div className="collapse navbar-collapse" id="navbarNav">
                    <ul className="navbar-nav me-auto">
                        <li className="nav-item">
                            <button
                                className="nav-link btn btn-link text-white"
                                onClick={() => {
                                    window.dispatchEvent(new Event("resetFilter"));
                                    navigate("/");
                                }}
                            >
                                Trang chủ
                            </button>
                        </li>
                        <li className="nav-item">
                            <Link className="nav-link" to="/restaurants">
                                Nhà hàng
                            </Link>
                        </li>
                        <li className="nav-item">
                            <Link className="nav-link" to="/foods">
                                Món ăn
                            </Link>
                        </li>

                        {(user?.role === "admin" || myRestaurant) && (
                            <li className="nav-item dropdown">
                                <button
                                    className="nav-link dropdown-toggle btn btn-link text-white"
                                    data-bs-toggle="dropdown"
                                >
                                    Quản lý
                                </button>
                                <ul className="dropdown-menu">
                                    {/* Admin được quản lý nhà hàng */}
                                    {user?.role === "admin" && (
                                        <li>
                                            <Link
                                                className="dropdown-item"
                                                to="/admin/restaurants"
                                            >
                                                Quản lý nhà hàng
                                            </Link>
                                        </li>
                                    )}

                                    {/* Admin & Chủ quán cùng được quản lý món ăn + đơn hàng */}
                                    {(user?.role === "admin" || myRestaurant) && (
                                        <>
                                            <li>
                                                <Link
                                                    className="dropdown-item"
                                                    to="/admin/foods"
                                                >
                                                    Quản lý món ăn
                                                </Link>
                                            </li>
                                            <li>
                                                <Link
                                                    className="dropdown-item"
                                                    to="/admin/orders"
                                                >
                                                    Quản lý đơn hàng
                                                </Link>
                                            </li>
                                        </>
                                    )}
                                </ul>
                            </li>
                        )}

                        {user && (
                            <li className="nav-item">
                                <Link className="nav-link" to="/my-orders">
                                    Đơn hàng của tôi
                                </Link>
                            </li>
                        )}
                    </ul>

                    <div className="d-flex align-items-center gap-2">
                        {user && (
                            <Link
                                to="/cart"
                                className="btn btn-sm btn-light position-relative"
                            >
                                🛒 Giỏ hàng
                                {cartCount > 0 && (
                                    <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                                        {cartCount}
                                    </span>
                                )}
                            </Link>
                        )}

                        {user ? (
                            <div className="dropdown">
                                <button
                                    className="btn btn-sm btn-light dropdown-toggle d-flex align-items-center"
                                    data-bs-toggle="dropdown"
                                >
                                    {user.avatar ? (
                                        <img
                                            src={user.avatar}
                                            alt="avatar"
                                            className="rounded-circle me-2"
                                            width="30"
                                            height="30"
                                        />
                                    ) : (
                                        <div
                                            className="bg-secondary text-white rounded-circle d-flex justify-content-center align-items-center me-2"
                                            style={{ width: "30px", height: "30px" }}
                                        >
                                            {user.name?.[0]?.toUpperCase()}
                                        </div>
                                    )}
                                    {user.name}
                                </button>
                                <ul className="dropdown-menu dropdown-menu-end">
                                    <li>
                                        <Link className="dropdown-item" to="/profile">
                                            👤 Hồ sơ cá nhân
                                        </Link>
                                    </li>
                                    <li>
                                        <button
                                            className="dropdown-item text-danger"
                                            onClick={handleLogout}
                                        >
                                            🚪 Đăng xuất
                                        </button>
                                    </li>
                                </ul>
                            </div>
                        ) : (
                            <>
                                <button
                                    onClick={() => navigate("/login")}
                                    className="btn btn-sm btn-success"
                                >
                                    Đăng nhập
                                </button>
                                <button
                                    onClick={() => navigate("/register")}
                                    className="btn btn-sm btn-warning"
                                >
                                    Đăng ký
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}
