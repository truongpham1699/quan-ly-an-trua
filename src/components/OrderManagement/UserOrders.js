//src/components/OrderManagement/UserOrders.js
import React, { useEffect, useState } from "react";
import axios from "axios";

export default function UserOrders({ currentUser }) {
    const [orders, setOrders] = useState([]);
    const [restaurants, setRestaurants] = useState([]);
    const [foods, setFoods] = useState([]);
    const [filterFrom, setFilterFrom] = useState("");
    const [filterTo, setFilterTo] = useState("");

    useEffect(() => {
        if (!currentUser?.id) return;
        fetchOrders();
        fetchRestaurants();
        fetchFoods();
    }, [currentUser]);

    const fetchOrders = async () => {
        try {
            const res = await axios.get(
                `http://localhost:3000/orders?userId=${currentUser.id}`
            );
            const sorted = res.data.sort(
                (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
            );
            setOrders(sorted);
        } catch (err) {
            console.error("Lỗi khi tải đơn hàng:", err);
        }
    };

    const fetchRestaurants = async () => {
        try {
            const res = await axios.get("http://localhost:3000/restaurants");
            setRestaurants(res.data);
        } catch (err) {
            console.error("Lỗi khi tải nhà hàng:", err);
        }
    };

    const fetchFoods = async () => {
        try {
            const res = await axios.get("http://localhost:3000/foods");
            setFoods(res.data);
        } catch (err) {
            console.error("Lỗi khi tải món ăn:", err);
        }
    };

    const cancelOrder = async (id) => {
        try {
            await axios.patch(`http://localhost:3000/orders/${id}`, {
                status: "cancelled",
            });
            fetchOrders();
        } catch (err) {
            console.error("Lỗi khi hủy đơn:", err);
            alert("Không thể hủy đơn, thử lại sau!");
        }
    };

    const markDelivered = async (id) => {
        try {
            await axios.patch(`http://localhost:3000/orders/${id}`, {
                status: "delivered",
                confirmedByUser: true, // khách xác nhận đã nhận
            });
            fetchOrders();
        } catch (err) {
            console.error("Lỗi khi xác nhận đơn:", err);
            alert("Không thể xác nhận đơn, thử lại sau!");
        }
    };

    const getRestaurantName = (id) =>
        restaurants.find((r) => String(r.id) === String(id))?.name || `#${id}`;

    const getFood = (id) =>
        foods.find((f) => String(f.id) === String(id)) || {
            name: `Món #${id}`,
            image: "",
        };

    const getStatusBadge = (status, confirmedByUser) => {
        if (status === "delivered" && confirmedByUser) {
            return (
                <span className="badge bg-success">Đã nhận (khách)</span>
            );
        }
        if (status === "delivered") {
            return (
                <span className="badge bg-success">Đã giao (quán)</span>
            );
        }
        const map = {
            pending: "secondary",
            preparing: "warning",
            delivering: "info",
            cancelled: "danger",
        };
        return (
            <span className={`badge bg-${map[status] || "dark"}`}>
                {status}
            </span>
        );
    };

    const filteredOrders = orders.filter((o) => {
        const created = new Date(o.createdAt).setHours(0, 0, 0, 0);
        const from = filterFrom
            ? new Date(filterFrom).setHours(0, 0, 0, 0)
            : null;
        const to = filterTo ? new Date(filterTo).setHours(0, 0, 0, 0) : null;
        if (from && created < from) return false;
        if (to && created > to) return false;
        return true;
    });

    return (
        <div className="container mt-4">
            <h3 className="mb-3 text-primary">📦 Đơn hàng của tôi</h3>

            <div className="mb-3 d-flex align-items-center gap-2">
                <label className="fw-bold">Từ:</label>
                <input
                    type="date"
                    className="form-control form-control-sm"
                    style={{ maxWidth: "180px" }}
                    value={filterFrom}
                    onChange={(e) => setFilterFrom(e.target.value)}
                />
                <label className="fw-bold ms-2">Đến:</label>
                <input
                    type="date"
                    className="form-control form-control-sm"
                    style={{ maxWidth: "180px" }}
                    value={filterTo}
                    onChange={(e) => setFilterTo(e.target.value)}
                />
                {(filterFrom || filterTo) && (
                    <button
                        className="btn btn-sm btn-outline-primary ms-2"
                        onClick={() => {
                            setFilterFrom("");
                            setFilterTo("");
                        }}
                    >
                        Xóa lọc
                    </button>
                )}
            </div>

            <table className="table table-striped table-hover table-bordered align-middle">
                <thead className="table-primary">
                <tr>
                    <th>ID</th>
                    <th>Nhà hàng</th>
                    <th>Món ăn</th>
                    <th>Tổng tiền</th>
                    <th>Trạng thái</th>
                    <th>Ngày tạo</th>
                    <th></th>
                </tr>
                </thead>
                <tbody>
                {filteredOrders.length === 0 ? (
                    <tr>
                        <td colSpan="7" className="text-center text-muted">
                            Chưa có đơn hàng nào
                        </td>
                    </tr>
                ) : (
                    filteredOrders.map((o) => (
                        <tr key={o.id}>
                            <td className="fw-bold">{o.id}</td>
                            <td>{getRestaurantName(o.restaurantId)}</td>
                            <td>
                                {o.items.map((i, idx) => {
                                    const food = getFood(i.foodId);
                                    return (
                                        <div
                                            key={idx}
                                            className="d-flex align-items-center mb-1"
                                        >
                                            {food.image && (
                                                <img
                                                    src={food.image}
                                                    alt={food.name}
                                                    style={{
                                                        width: 50,
                                                        height: 50,
                                                        objectFit: "cover",
                                                        borderRadius: "5px",
                                                        marginRight: "8px",
                                                    }}
                                                />
                                            )}
                                            <span>
                                                    {food.name} x {i.quantity}
                                                </span>
                                        </div>
                                    );
                                })}
                            </td>
                            <td className="text-success fw-bold">
                                {o.totalPrice?.toLocaleString("vi-VN")} đ
                            </td>
                            <td>
                                {getStatusBadge(o.status, o.confirmedByUser)}
                            </td>
                            <td>
                                {new Date(o.createdAt).toLocaleString(
                                    "vi-VN"
                                )}
                            </td>
                            <td>
                                {/* Nút thao tác */}
                                {(o.status === "pending" ||
                                        o.status === "delivering") &&
                                    !o.confirmedByUser &&
                                    o.status !== "cancelled" && (
                                        <>
                                            <button
                                                className="btn btn-sm btn-outline-danger"
                                                onClick={() =>
                                                    cancelOrder(o.id)
                                                }
                                            >
                                                Hủy
                                            </button>
                                            {o.status === "delivering" && (
                                                <button
                                                    className="btn btn-sm btn-outline-success ms-1"
                                                    onClick={() =>
                                                        markDelivered(o.id)
                                                    }
                                                >
                                                    Đã nhận
                                                </button>
                                            )}
                                        </>
                                    )}
                            </td>
                        </tr>
                    ))
                )}
                </tbody>
            </table>
        </div>
    );
}
