//src/components/OrderManagement/OrderPage
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function OrderPage() {
    const [cart, setCart] = useState(JSON.parse(localStorage.getItem("cart")) || []);
    const [foods, setFoods] = useState([]);
    const [restaurants, setRestaurants] = useState([]);
    const [user, setUser] = useState(null);
    const [invoice, setInvoice] = useState(false);

    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [foodRes, restaurantRes] = await Promise.all([
                    axios.get("http://localhost:3000/foods"),
                    axios.get("http://localhost:3000/restaurants")
                ]);
                setFoods(foodRes.data);
                setRestaurants(restaurantRes.data);

                const savedUser = JSON.parse(localStorage.getItem("user"));
                if (savedUser) setUser(savedUser);
            } catch (err) {
                console.error(err);
                alert("Không thể tải dữ liệu!");
            }
        };
        fetchData();
    }, []);

    const handleQuantityChange = (foodId, quantity) => {
        const newCart = cart.map(item =>
            String(item.foodId) === String(foodId)
                ? { ...item, quantity: Number(quantity) }
                : item
        );
        setCart(newCart);
        localStorage.setItem("cart", JSON.stringify(newCart));
        window.dispatchEvent(new Event("cartChanged"));
    };

    const handleRemove = (foodId) => {
        const newCart = cart.filter(item => String(item.foodId) !== String(foodId));
        setCart(newCart);
        localStorage.setItem("cart", JSON.stringify(newCart));
        window.dispatchEvent(new Event("cartChanged"));
    };

    const getFood = (foodId) => foods.find(f => String(f.id) === String(foodId));

    const subtotal = cart.reduce((sum, item) => {
        const food = getFood(item.foodId);
        return sum + (food?.price || 0) * item.quantity;
    }, 0);

    const shippingFee = subtotal * 0.15;
    const tax = invoice ? subtotal * 0.10 : 0;
    const totalPrice = subtotal + shippingFee + tax;

    const handleCheckout = async () => {
        if (!user) {
            alert("Bạn cần đăng nhập để đặt món!");
            navigate("/login");
            return;
        }
        if (cart.length === 0) {
            alert("Giỏ hàng trống!");
            return;
        }

        const ordersByRestaurant = {};
        cart.forEach(item => {
            const food = foods.find(f => String(f.id) === String(item.foodId));
            if (!food) return;
            if (!ordersByRestaurant[food.restaurantId]) ordersByRestaurant[food.restaurantId] = [];
            ordersByRestaurant[food.restaurantId].push({ foodId: food.id, quantity: item.quantity });
        });

        try {
            for (const restaurantId in ordersByRestaurant) {
                const items = ordersByRestaurant[restaurantId];
                const total = items.reduce((sum, i) => {
                    const f = foods.find(f => String(f.id) === String(i.foodId));
                    return sum + (f?.price || 0) * i.quantity;
                }, 0);

                const newOrder = {
                    userId: user.id,
                    restaurantId,
                    items,
                    status: "pending",
                    subtotal: total,
                    shippingFee,
                    tax: invoice ? total * 0.10 : 0,
                    totalPrice: total + shippingFee + (invoice ? total * 0.10 : 0),
                    invoice,
                    createdAt: new Date().toISOString()
                };

                await axios.post("http://localhost:3000/orders", newOrder);
            }

            alert("Đặt món thành công!");
            setCart([]);
            localStorage.removeItem("cart");
            window.dispatchEvent(new Event("cartChanged"));
            navigate("/my-orders");
        } catch (err) {
            console.error(err);
            alert("Đặt món thất bại!");
        }
    };

    return (
        <div className="container my-5">
            <h1 className="mb-4 text-primary fw-bold">🛒 Giỏ hàng của bạn</h1>

            {cart.length === 0 ? (
                <div className="text-center p-5 bg-light rounded shadow-sm">
                    <p className="fs-5">Giỏ hàng trống</p>
                    <button className="btn btn-primary" onClick={() => navigate("/")}>
                        Quay lại trang chủ
                    </button>
                </div>
            ) : (
                <div className="card shadow-sm p-3">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle">
                            <thead className="table-primary">
                            <tr>
                                <th>Món ăn</th>
                                <th>Nhà hàng</th>
                                <th>Giá</th>
                                <th>Số lượng</th>
                                <th>Thành tiền</th>
                                <th></th>
                            </tr>
                            </thead>
                            <tbody>
                            {cart.map(item => {
                                const food = getFood(item.foodId);
                                const restaurant = restaurants.find(r => String(r.id) === String(food?.restaurantId));
                                if (!food) return null;
                                return (
                                    <tr key={item.foodId}>
                                        <td>{food.name}</td>
                                        <td>{restaurant?.name}</td>
                                        <td className="text-success fw-bold">{food.price.toLocaleString("vi-VN")} đ</td>
                                        <td>
                                            <input
                                                type="number"
                                                min="1"
                                                value={item.quantity}
                                                onChange={(e) =>
                                                    handleQuantityChange(item.foodId, e.target.value)
                                                }
                                                className="form-control form-control-sm"
                                                style={{ width: "70px" }}
                                            />
                                        </td>
                                        <td className="fw-bold">{(food.price * item.quantity).toLocaleString("vi-VN")} đ</td>
                                        <td>
                                            <button
                                                className="btn btn-sm btn-danger"
                                                onClick={() => handleRemove(item.foodId)}
                                            >
                                                Xóa
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                            </tbody>
                        </table>
                    </div>

                    <div className="my-4 p-3 bg-light rounded border">
                        <h5 className="mb-3">Chọn hóa đơn</h5>
                        <div className="form-check form-check-inline">
                            <input
                                className="form-check-input"
                                type="radio"
                                name="invoice"
                                checked={invoice}
                                onChange={() => setInvoice(true)}
                            />
                            <label className="form-check-label">Có (tính 10% thuế)</label>
                        </div>
                        <div className="form-check form-check-inline">
                            <input
                                className="form-check-input"
                                type="radio"
                                name="invoice"
                                checked={!invoice}
                                onChange={() => setInvoice(false)}
                            />
                            <label className="form-check-label">Không</label>
                        </div>
                    </div>

                    <div className="p-3 mb-3 bg-light rounded border">
                        <h5>Chi phí</h5>
                        <ul className="list-group list-group-flush">
                            <li className="list-group-item d-flex justify-content-between">
                                <span>Tiền món:</span>
                                <span className="fw-bold">{subtotal.toLocaleString("vi-VN")} đ</span>
                            </li>
                            <li className="list-group-item d-flex justify-content-between">
                                <span>Phí vận chuyển (15%):</span>
                                <span className="fw-bold text-primary">{shippingFee.toLocaleString("vi-VN")} đ</span>
                            </li>
                            {invoice && (
                                <li className="list-group-item d-flex justify-content-between">
                                    <span>Thuế hóa đơn (10%):</span>
                                    <span className="fw-bold text-danger">{tax.toLocaleString("vi-VN")} đ</span>
                                </li>
                            )}
                            <li className="list-group-item d-flex justify-content-between bg-primary text-white fw-bold">
                                <span>Tổng cộng:</span>
                                <span>{totalPrice.toLocaleString("vi-VN")} đ</span>
                            </li>
                        </ul>
                    </div>

                    <div className="text-end">
                        <button className="btn btn-success btn-lg" onClick={handleCheckout}>
                            Thanh toán
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}