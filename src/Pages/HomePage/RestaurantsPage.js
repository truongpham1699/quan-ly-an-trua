// src/Pages/HomePage/RestaurantsPage.js
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function RestaurantsPage({ currentUser }) {
    const [restaurants, setRestaurants] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const limit = 5;

    const [showModal, setShowModal] = useState(false);
    const [editingRestaurant, setEditingRestaurant] = useState(null);

    const navigate = useNavigate();

    useEffect(() => {
        fetchRestaurants();
        fetchUsers();
    }, [page]);

    // Lấy danh sách nhà hàng có phân trang
    const fetchRestaurants = async () => {
        try {
            setLoading(true);
            const response = await fetch(
                `http://localhost:3000/restaurants?_page=${page}&_limit=${limit}`
            );
            const data = await response.json();

            const totalCount = parseInt(response.headers.get("X-Total-Count") || "0", 10);
            setTotalPages(totalCount > 0 ? Math.ceil(totalCount / limit) : 1);

            setRestaurants(data);
        } catch (error) {
            console.error("Lỗi tải danh sách nhà hàng:", error);
        } finally {
            setLoading(false);
        }
    };

    // Lấy danh sách user (để chọn chủ quán)
    const fetchUsers = async () => {
        try {
            const response = await fetch("http://localhost:3000/users");
            const data = await response.json();
            setUsers(data);
        } catch (error) {
            console.error("Lỗi tải danh sách user:", error);
        }
    };

    // Chuyển trang
    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setPage(newPage);
        }
    };

    // Xóa nhà hàng
    const handleDelete = async (restaurantId) => {
        if (window.confirm("Bạn có chắc muốn xóa nhà hàng này không?")) {
            await fetch(`http://localhost:3000/restaurants/${restaurantId}`, {
                method: "DELETE",
            });
            fetchRestaurants();
        }
    };

    // Mở modal sửa
    const handleEdit = (restaurant) => {
        setEditingRestaurant({ ...restaurant });
        setShowModal(true);
    };

    // Lưu nhà hàng sau khi sửa
    const handleSave = async () => {
        await fetch(`http://localhost:3000/restaurants/${editingRestaurant.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(editingRestaurant),
        });
        setShowModal(false);
        setEditingRestaurant(null);
        fetchRestaurants();
    };

    if (loading) {
        return <div className="container py-4">⏳ Đang tải dữ liệu...</div>;
    }

    return (
        <div className="container py-4">
            <h2>🏬 Danh sách Nhà hàng</h2>

            <div className="row">
                {restaurants.map((restaurant) => (
                    <div key={restaurant.id} className="col-md-4 col-sm-6 mb-3">
                        <div className="card h-100 shadow-sm">
                            {/* Ảnh nhà hàng */}
                            {restaurant.image && (
                                <img
                                    src={restaurant.image}
                                    alt={restaurant.name}
                                    className="card-img-top"
                                    style={{ height: "180px", objectFit: "cover" }}
                                />
                            )}

                            <div className="card-body">
                                <h5 className="card-title">{restaurant.name}</h5>
                                <p className="card-text">{restaurant.address}</p>
                                <p className="card-text">
                                    <strong>Chủ quán:</strong>{" "}
                                    {users.find((user) => user.id === restaurant.ownerId)?.name || "Không rõ"}
                                </p>

                                <div className="d-flex justify-content-between">
                                    <button
                                        className="btn btn-sm btn-info"
                                        onClick={() => navigate(`/restaurants/${restaurant.id}/foods`)}
                                    >
                                        🍽 Xem món
                                    </button>

                                    {(currentUser?.role === "admin" || currentUser?.id === restaurant.ownerId) && (
                                        <div className="d-flex gap-2">
                                            <button
                                                className="btn btn-sm btn-warning"
                                                onClick={() => handleEdit(restaurant)}
                                            >
                                                ✏ Sửa
                                            </button>
                                            <button
                                                className="btn btn-sm btn-danger"
                                                onClick={() => handleDelete(restaurant.id)}
                                            >
                                                🗑 Xóa
                                            </button>
                                        </div>
                                    )}

                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Phân trang */}
            <div className="d-flex justify-content-center align-items-center mt-3">
                <button
                    className="btn btn-outline-primary me-2"
                    onClick={() => handlePageChange(page - 1)}
                    disabled={page === 1}
                >
                    ⬅ Trước
                </button>
                <span>
          Trang {page}/{totalPages}
        </span>
                <button
                    className="btn btn-outline-primary ms-2"
                    onClick={() => handlePageChange(page + 1)}
                    disabled={page === totalPages}
                >
                    Sau ➡
                </button>
            </div>

            {/* Modal sửa nhà hàng */}
            {showModal && editingRestaurant && (
                <div
                    className="modal fade show"
                    style={{ display: "block", background: "rgba(0,0,0,0.5)" }}
                >
                    <div className="modal-dialog">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">✏ Sửa Nhà hàng</h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={() => setShowModal(false)}
                                ></button>
                            </div>

                            <div className="modal-body">
                                <div className="mb-3">
                                    <label className="form-label">Tên nhà hàng</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={editingRestaurant.name}
                                        onChange={(e) =>
                                            setEditingRestaurant({
                                                ...editingRestaurant,
                                                name: e.target.value,
                                            })
                                        }
                                    />
                                </div>

                                <div className="mb-3">
                                    <label className="form-label">Địa chỉ</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={editingRestaurant.address}
                                        onChange={(e) =>
                                            setEditingRestaurant({
                                                ...editingRestaurant,
                                                address: e.target.value,
                                            })
                                        }
                                    />
                                </div>

                                <div className="mb-3">
                                    <label className="form-label">Chủ quán</label>
                                    <select
                                        className="form-select"
                                        value={editingRestaurant.ownerId}
                                        onChange={(e) =>
                                            setEditingRestaurant({
                                                ...editingRestaurant,
                                                ownerId: e.target.value, // giữ string
                                            })
                                        }
                                    >
                                        <option value="">-- Chọn chủ quán --</option>
                                        {users.map((user) => (
                                            <option key={user.id} value={user.id}>
                                                {user.name} {user.email}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Ảnh nhà hàng (URL)</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={editingRestaurant.image || ""}
                                        onChange={(e) =>
                                            setEditingRestaurant({ ...editingRestaurant, image: e.target.value })
                                        }
                                    />
                                </div>
                            </div>

                            <div className="modal-footer">
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => setShowModal(false)}
                                >
                                    Hủy
                                </button>
                                <button className="btn btn-primary" onClick={handleSave}>
                                    💾 Lưu
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
