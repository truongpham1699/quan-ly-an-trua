//src/components/OrderManagement/OwnerOrders.js
import React, { useEffect, useState } from "react";
import axios from "axios";

export default function OwnerOrders({ currentUser }) {
    const [orders, setOrders] = useState([]);
    const [foods, setFoods] = useState([]);
    const [users, setUsers] = useState([]);
    const [restaurants, setRestaurants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const isAdmin = currentUser?.role === "admin";

    const fetchData = async () => {
        try {
            setLoading(true);
            const [resUsers, resFoods, resRestaurants] = await Promise.all([
                axios.get("http://localhost:3000/users"),
                axios.get("http://localhost:3000/foods"),
                axios.get("http://localhost:3000/restaurants"),
            ]);

            setUsers(resUsers.data);
            setFoods(resFoods.data);
            setRestaurants(resRestaurants.data);

            let ordersRes;
            if (isAdmin) {
                ordersRes = await axios.get("http://localhost:3000/orders?_expand=user");
            } else {
                const myRestaurants = resRestaurants.data.filter(
                    (r) => r.ownerId === currentUser.id
                );
                const allOrders = [];
                for (let r of myRestaurants) {
                    const res = await axios.get(
                        `http://localhost:3000/orders?restaurantId=${r.id}&_expand=user`
                    );
                    allOrders.push(...res.data);
                }
                ordersRes = { data: allOrders };
            }

            const sortedOrders = ordersRes.data.sort(
                (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            );
            setOrders(sortedOrders);
        } catch (err) {
            console.error("Lỗi khi lấy dữ liệu:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (currentUser?.id) fetchData();
    }, [currentUser]);

    const updateStatus = async (id, newStatus) => {
        const order = orders.find((o) => o.id === id);
        if (!order) return;

        // Chủ quán KHÔNG được sửa khi khách đã xác nhận delivered hoặc cancelled
        const isLockedForOwner =
            (order.status === "delivered" && order.confirmedByUser) ||
            (order.status === "cancelled" && order.cancelledBy === "user");

        if (isLockedForOwner) return;

        try {
            const patchData = { status: newStatus };

            // Ghi dấu nguồn cập nhật
            if (newStatus === "delivered") {
                patchData.confirmedByUser = false; // quán xác nhận
            }
            if (newStatus === "cancelled") {
                patchData.cancelledBy = "owner";
            }

            const res = await axios.patch(`http://localhost:3000/orders/${id}`, patchData);
            setOrders((prev) =>
                prev.map((o) => (o.id === id ? { ...o, ...res.data } : o))
            );
        } catch (err) {
            console.error("Lỗi cập nhật trạng thái:", err);
        }
    };

    const getUser = (id) => users.find((u) => u.id === id);
    const getFood = (id) => foods.find((f) => String(f.id) === String(id));

    const filteredOrders = orders.filter((o) => {
        if (!startDate && !endDate) return true;
        const created = new Date(o.createdAt);
        if (startDate && created < new Date(startDate + "T00:00:00")) return false;
        if (endDate && created > new Date(endDate + "T23:59:59")) return false;
        return true;
    });

    const formatVNDate = (dateStr) => {
        const d = new Date(dateStr);
        const day = String(d.getDate()).padStart(2, "0");
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const year = d.getFullYear();
        const hours = String(d.getHours()).padStart(2, "0");
        const minutes = String(d.getMinutes()).padStart(2, "0");
        return `${day}/${month}/${year} ${hours}:${minutes}`;
    };

    const statusColors = {
        pending: "secondary",
        preparing: "warning",
        delivering: "info",
        delivered: "success",
        cancelled: "danger",
    };

    const getStatusLabel = (o) => {
        if (o.status === "delivered" && o.confirmedByUser) {
            return "Đã nhận (khách)";
        }
        if (o.status === "delivered") {
            return "Đã giao (quán)";
        }
        if (o.status === "cancelled" && o.cancelledBy === "user") {
            return "Đã hủy (khách)";
        }
        if (o.status === "cancelled") {
            return "Đã hủy (quán)";
        }
        return o.status;
    };

    return (
        <div className="container mt-4">
            <h3 className="mb-3 text-primary fw-bold">
                📦 Quản lý đơn hàng ({isAdmin ? "Admin" : "Chủ quán"})
            </h3>

            <div className="row mb-3 g-3">
                <div className="col-md-3">
                    <label className="form-label">Từ ngày:</label>
                    <input
                        type="date"
                        className="form-control"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                    />
                </div>
                <div className="col-md-3">
                    <label className="form-label">Đến ngày:</label>
                    <input
                        type="date"
                        className="form-control"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                    />
                </div>
            </div>

            {loading ? (
                <div className="text-center py-5">
                    <div className="spinner-border text-primary" role="status"></div>
                    <p className="mt-2">Đang tải dữ liệu...</p>
                </div>
            ) : filteredOrders.length === 0 ? (
                <p>Không có đơn hàng nào phù hợp.</p>
            ) : (
                <div className="table-responsive">
                    <table className="table table-bordered table-hover align-middle">
                        <thead className="table-primary">
                        <tr>
                            <th>ID</th>
                            <th>Khách hàng</th>
                            <th>Món ăn</th>
                            <th>Trạng thái</th>
                            <th>Ngày tạo</th>
                            <th>Hành động</th>
                        </tr>
                        </thead>
                        <tbody>
                        {filteredOrders.map((o) => {
                            const user = getUser(o.userId);
                            const disableForOwner =
                                (o.status === "delivered" && o.confirmedByUser) ||
                                (o.status === "cancelled" && o.cancelledBy === "user");

                            return (
                                <tr key={o.id}>
                                    <td>{o.id}</td>
                                    <td>
                                        {user ? `${user.name} (${user.id})` : o.userId}
                                    </td>
                                    <td>
                                        {o.items.map((i, idx) => {
                                            const food = getFood(i.foodId);
                                            return (
                                                <div
                                                    key={idx}
                                                    className="d-flex align-items-center mb-1"
                                                >
                                                    {food?.image && (
                                                        <img
                                                            src={food.image}
                                                            alt={food.name}
                                                            width="40"
                                                            height="40"
                                                            className="me-2 rounded"
                                                        />
                                                    )}
                                                    <span>
                                                            {food?.name || `Món #${i.foodId}`} x{" "}
                                                        {i.quantity}
                                                        </span>
                                                </div>
                                            );
                                        })}
                                    </td>
                                    <td>
                                            <span
                                                className={`badge bg-${
                                                    statusColors[o.status] || "dark"
                                                }`}
                                            >
                                                {getStatusLabel(o)}
                                            </span>
                                    </td>
                                    <td>{formatVNDate(o.createdAt)}</td>
                                    <td>
                                        {["pending", "preparing", "delivering", "delivered", "cancelled"].map(
                                            (statusBtn) => (
                                                <button
                                                    key={statusBtn}
                                                    className={`btn btn-sm me-1 mb-1 btn-${
                                                        statusColors[statusBtn]
                                                    }`}
                                                    disabled={disableForOwner}
                                                    onClick={() =>
                                                        updateStatus(o.id, statusBtn)
                                                    }
                                                >
                                                    {statusBtn}
                                                </button>
                                            )
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
