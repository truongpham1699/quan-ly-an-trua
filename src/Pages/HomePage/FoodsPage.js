// src/Pages/HomePage/FoodsPage.js
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { Modal, Button, Form } from "react-bootstrap";

export default function FoodsPage({ currentUser }) {
    const { restaurantId } = useParams();

    const [foods, setFoods] = useState([]);
    const [restaurants, setRestaurants] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const limit = 6;
    const [editingFood, setEditingFood] = useState(null);
    const [quantities, setQuantities] = useState({});

    const [filter, setFilter] = useState({
        restaurantId: restaurantId || "",
        category: "",
        minPrice: "",
        maxPrice: "",
    });

    // --- Fetch restaurants
    const fetchRestaurants = async () => {
        try {
            const res = await axios.get("http://localhost:3000/restaurants");
            setRestaurants(res.data);
        } catch (err) {
            console.error("Lỗi tải danh sách nhà hàng:", err);
        }
    };

    // --- Fetch foods
    const fetchFoods = async () => {
        try {
            setLoading(true);
            const res = await axios.get("http://localhost:3000/foods");
            let allFoods = res.data;

            if (restaurantId) allFoods = allFoods.filter((f) => f.restaurantId === restaurantId);

            const cats = Array.from(new Set(allFoods.map((f) => f.category).filter(Boolean)));
            setCategories(cats);

            const filtered = allFoods.filter((f) => {
                const matchRestaurant = !filter.restaurantId || f.restaurantId === filter.restaurantId;
                const matchCategory = !filter.category || f.category === filter.category;
                const matchMin = !filter.minPrice || f.price >= Number(filter.minPrice);
                const matchMax = !filter.maxPrice || f.price <= Number(filter.maxPrice);
                return matchRestaurant && matchCategory && matchMin && matchMax;
            });

            setTotalPages(Math.ceil(filtered.length / limit) || 1);
            const start = (page - 1) * limit;
            const end = start + limit;
            setFoods(filtered.slice(start, end));
        } catch (err) {
            console.error("Lỗi tải danh sách món ăn:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setPage(1);
    }, [filter.restaurantId, filter.category, filter.minPrice, filter.maxPrice]);

    useEffect(() => {
        fetchFoods();
    }, [page, filter, restaurantId]);

    useEffect(() => {
        fetchRestaurants();
    }, []);

    // --- Xóa món
    const handleDelete = async (id) => {
        if (!window.confirm("Bạn có chắc muốn xóa món này?")) return;
        try {
            await axios.delete(`http://localhost:3000/foods/${id}`);
            fetchFoods();
        } catch (err) {
            console.error("Lỗi khi xóa:", err);
        }
    };

    // --- Sửa món
    const handleSaveEdit = async () => {
        try {
            const res = await axios.patch(`http://localhost:3000/foods/${editingFood.id}`, editingFood);
            setFoods((prev) => prev.map((f) => (f.id === editingFood.id ? res.data : f)));

            if (editingFood.category && !categories.includes(editingFood.category)) {
                setCategories((prev) => [...prev, editingFood.category]);
            }

            setEditingFood(null);
        } catch (err) {
            console.error("Lỗi khi sửa:", err);
        }
    };

    // --- Thêm vào giỏ hàng
    const addToCart = (food) => {
        const cart = JSON.parse(localStorage.getItem("cart")) || [];
        const qty = quantities[food.id] || 1;
        const existing = cart.find((item) => item.foodId === food.id);

        if (existing) {
            existing.quantity += qty;
        } else {
            cart.push({ foodId: food.id, quantity: qty });
        }

        localStorage.setItem("cart", JSON.stringify(cart));
        window.dispatchEvent(new Event("cartChanged"));
    };

    if (loading) return <div className="container py-4">⏳ Đang tải...</div>;

    return (
        <div className="container py-4">
            <h2>
                🍽 Danh sách Món ăn{" "}
                {restaurantId &&
                    "(" + (restaurants.find((r) => r.id === restaurantId)?.name || "") + ")"}
            </h2>

            {/* --- Filter UI */}
            <div className="row g-2 mb-3">
                <div className="col-md-3">
                    <select
                        className="form-select"
                        value={filter.restaurantId}
                        onChange={(e) => setFilter({ ...filter, restaurantId: e.target.value })}
                    >
                        <option value="">Tất cả nhà hàng</option>
                        {restaurants.map((r) => (
                            <option key={r.id} value={r.id}>
                                {r.name}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="col-md-3">
                    <select
                        className="form-select"
                        value={filter.category}
                        onChange={(e) => setFilter({ ...filter, category: e.target.value })}
                    >
                        <option value="">Tất cả thể loại</option>
                        {categories.map((c) => (
                            <option key={c} value={c}>
                                {c}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="col-md-2">
                    <input
                        type="number"
                        className="form-control"
                        placeholder="Giá min"
                        value={filter.minPrice}
                        onChange={(e) => setFilter({ ...filter, minPrice: e.target.value })}
                    />
                </div>
                <div className="col-md-2">
                    <input
                        type="number"
                        className="form-control"
                        placeholder="Giá max"
                        value={filter.maxPrice}
                        onChange={(e) => setFilter({ ...filter, maxPrice: e.target.value })}
                    />
                </div>
            </div>

            {/* --- Foods list */}
            <div className="row">
                {foods.map((f) => {
                    const restaurant = restaurants.find((r) => r.id === f.restaurantId);
                    const canBuy =
                        currentUser &&
                        (currentUser.role === "admin" || currentUser.id !== restaurant?.ownerId);
                    return (
                        <div key={f.id} className="col-md-4 col-sm-6 mb-3">
                            <div className="card h-100 shadow-sm">
                                {f.image && (
                                    <img
                                        src={f.image}
                                        alt={f.name}
                                        className="card-img-top"
                                        style={{ height: "180px", objectFit: "cover" }}
                                    />
                                )}
                                <div className="card-body d-flex flex-column">
                                    <h5 className="card-title">{f.name}</h5>
                                    <p className="card-text">{f.description || "Không có mô tả"}</p>
                                    <p>
                                        <strong>Giá:</strong> {Number(f.price).toLocaleString("vi-VN")} đ
                                    </p>
                                    {!restaurantId && (
                                        <p>
                                            <strong>Nhà hàng:</strong> {restaurant?.name || "Không rõ"}
                                        </p>
                                    )}
                                    {f.category && <p><strong>Thể loại:</strong> {f.category}</p>}

                                    {/* --- Sửa xóa cho admin/chủ quán */}
                                    {(currentUser?.role === "admin" ||
                                        currentUser?.id === restaurant?.ownerId) && (
                                        <div className="d-flex gap-2 mt-2">
                                            <button
                                                className="btn btn-sm btn-warning"
                                                onClick={() => setEditingFood(f)}
                                            >
                                                ✏ Sửa
                                            </button>
                                            <button
                                                className="btn btn-sm btn-danger"
                                                onClick={() => handleDelete(f.id)}
                                            >
                                                🗑 Xóa
                                            </button>
                                        </div>
                                    )}

                                    {/* --- Thêm vào giỏ hàng */}
                                    {canBuy && (
                                        <div className="d-flex gap-2 mt-2 align-items-center">
                                            <input
                                                type="number"
                                                min={1}
                                                className="form-control form-control-sm"
                                                style={{ width: "60px" }}
                                                value={quantities[f.id] || 1}
                                                onChange={(e) =>
                                                    setQuantities({
                                                        ...quantities,
                                                        [f.id]: Number(e.target.value),
                                                    })
                                                }
                                            />
                                            <button
                                                className="btn btn-sm btn-success"
                                                onClick={() => addToCart(f)}
                                            >
                                                🛒 Thêm vào giỏ
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* --- Pagination */}
            <div className="d-flex justify-content-center align-items-center mt-3">
                <button
                    className="btn btn-outline-primary me-2"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                >
                    ⬅ Trước
                </button>
                <span>
          Trang {page}/{totalPages}
        </span>
                <button
                    className="btn btn-outline-primary ms-2"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                >
                    Sau ➡
                </button>
            </div>

            {/* --- Modal sửa món */}
            {editingFood && (
                <Modal show={true} onHide={() => setEditingFood(null)}>
                    <Modal.Header closeButton>
                        <Modal.Title>Sửa món: {editingFood.name}</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <Form>
                            <Form.Group className="mb-3">
                                <Form.Label>Tên món</Form.Label>
                                <Form.Control
                                    type="text"
                                    value={editingFood.name}
                                    onChange={(e) =>
                                        setEditingFood({ ...editingFood, name: e.target.value })
                                    }
                                />
                            </Form.Group>

                            <Form.Group className="mb-3">
                                <Form.Label>Giá</Form.Label>
                                <Form.Control
                                    type="number"
                                    value={editingFood.price}
                                    onChange={(e) =>
                                        setEditingFood({ ...editingFood, price: e.target.value })
                                    }
                                />
                            </Form.Group>

                            <Form.Group className="mb-3">
                                <Form.Label>Loại món</Form.Label>
                                <Form.Select
                                    value={
                                        categories.includes(editingFood.category)
                                            ? editingFood.category
                                            : "Khác"
                                    }
                                    onChange={(e) => {
                                        const value = e.target.value;
                                        setEditingFood({
                                            ...editingFood,
                                            category: value === "Khác" ? "" : value,
                                        });
                                    }}
                                >
                                    <option value="">-- Chọn loại món --</option>
                                    {categories.map((c) => (
                                        <option key={c} value={c}>
                                            {c}
                                        </option>
                                    ))}
                                    <option value="Khác">Khác...</option>
                                </Form.Select>
                            </Form.Group>

                            {!categories.includes(editingFood.category) && (
                                <Form.Group className="mb-3">
                                    <Form.Label>Nhập loại mới</Form.Label>
                                    <Form.Control
                                        type="text"
                                        value={editingFood.category || ""}
                                        onChange={(e) =>
                                            setEditingFood({ ...editingFood, category: e.target.value })
                                        }
                                    />
                                </Form.Group>
                            )}

                            <Form.Group className="mb-3">
                                <Form.Label>Mô tả</Form.Label>
                                <Form.Control
                                    as="textarea"
                                    rows={3}
                                    value={editingFood.description || ""}
                                    onChange={(e) =>
                                        setEditingFood({ ...editingFood, description: e.target.value })
                                    }
                                />
                            </Form.Group>

                            <Form.Group className="mb-3">
                                <Form.Label>Trạng thái</Form.Label>
                                <Form.Select
                                    value={editingFood.status || "còn hàng"}
                                    onChange={(e) =>
                                        setEditingFood({ ...editingFood, status: e.target.value })
                                    }
                                >
                                    <option value="còn hàng">Còn hàng</option>
                                    <option value="hết hàng">Hết hàng</option>
                                </Form.Select>
                            </Form.Group>

                            <Form.Group className="mb-3">
                                <Form.Label>Hình ảnh URL</Form.Label>
                                <Form.Control
                                    type="text"
                                    value={editingFood.image || ""}
                                    onChange={(e) =>
                                        setEditingFood({ ...editingFood, image: e.target.value })
                                    }
                                />
                            </Form.Group>
                        </Form>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={() => setEditingFood(null)}>
                            Hủy
                        </Button>
                        <Button variant="primary" onClick={handleSaveEdit}>
                            Lưu
                        </Button>
                    </Modal.Footer>
                </Modal>
            )}
        </div>
    );
}
