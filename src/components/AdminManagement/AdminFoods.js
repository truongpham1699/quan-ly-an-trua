//src/components/AdminManagement/AdminFoods
import React, { useEffect, useState } from "react";
import axios from "axios";

export default function AdminFoods({ currentUser }) {
    const safeUser = currentUser || { id: "", role: "guest", username: "Khách" };

    const [foods, setFoods] = useState([]);
    const [restaurants, setRestaurants] = useState([]);
    const [categories, setCategories] = useState([]);

    const [form, setForm] = useState({
        id: "",
        name: "",
        description: "",
        price: "",
        image: "",
        status: "available",
        restaurantId: "",
        category: "",
    });
    const [editingId, setEditingId] = useState(null);

    // Modal states
    const [showConfirm, setShowConfirm] = useState(false);
    const [showMessage, setShowMessage] = useState(false);
    const [message, setMessage] = useState("");
    const [deleteId, setDeleteId] = useState(null);

    // Search state
    const [searchTerm, setSearchTerm] = useState("");
    const [filterRestaurantId, setFilterRestaurantId] = useState(""); // lọc theo nhà hàng

    useEffect(() => {
        fetchRestaurants();
    }, []);

    useEffect(() => {
        if (restaurants.length) fetchFoods();
    }, [restaurants]);

    const fetchRestaurants = async () => {
        try {
            const res = await axios.get("http://localhost:3000/restaurants");
            if (safeUser.role === "admin") {
                setRestaurants(res.data);
            } else {
                setRestaurants(res.data.filter(r => r.ownerId === safeUser.id));
            }
        } catch (err) {
            console.error("Lỗi load nhà hàng:", err);
        }
    };

    const fetchFoods = async () => {
        try {
            const res = await axios.get("http://localhost:3000/foods");
            let foodList = [];
            if (safeUser.role === "admin") {
                foodList = res.data;
            } else {
                const myRestaurants = restaurants.map(r => r.id);
                foodList = res.data.filter(f => myRestaurants.includes(f.restaurantId));
            }
            setFoods(foodList);

            // tạo danh sách category từ foods
            const uniqueCats = [...new Set(foodList.map(f => f.category).filter(Boolean))];
            setCategories(uniqueCats);
        } catch (err) {
            console.error("Lỗi load món ăn:", err);
        }
    };

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name || !form.price) {
            return alert("Tên món và giá là bắt buộc!");
        }

        try {
            const payload = {
                ...form,
                price: Number(form.price),
                restaurantId:
                    safeUser.role === "admin"
                        ? String(form.restaurantId)
                        : String(restaurants[0]?.id),
            };

            if (editingId) {
                await axios.put(`http://localhost:3000/foods/${editingId}`, payload);
                setMessage("Đã cập nhật món ăn thành công!");
            } else {
                const newId = Date.now().toString();
                await axios.post("http://localhost:3000/foods", {
                    ...payload,
                    id: newId,
                });
                setMessage("Đã thêm món ăn thành công!");
            }

            if (form.category && !categories.includes(form.category)) {
                setCategories([...categories, form.category]);
            }

            setShowMessage(true);
            resetForm();
            setEditingId(null);
            fetchFoods();
        } catch (err) {
            console.error("Lỗi thêm/sửa món ăn:", err);
        }
    };

    const handleEdit = (food) => {
        if (safeUser.role !== "admin") {
            const myRestaurants = restaurants.map(r => r.id);
            if (!myRestaurants.includes(food.restaurantId)) {
                return alert("Bạn không có quyền sửa món này!");
            }
        }
        setForm({
            ...food,
            price: String(food.price || ""),
            restaurantId: food.restaurantId ? String(food.restaurantId) : "",
            category: food.category || "",
        });
        setEditingId(food.id);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const confirmDelete = (id) => {
        setDeleteId(id);
        setShowConfirm(true);
    };

    const handleDelete = async () => {
        const food = foods.find(f => f.id === deleteId);
        if (!food) return;

        if (safeUser.role !== "admin") {
            const myRestaurants = restaurants.map(r => r.id);
            if (!myRestaurants.includes(food.restaurantId)) {
                return alert("Bạn không có quyền xóa món này!");
            }
        }

        try {
            await axios.delete(`http://localhost:3000/foods/${deleteId}`);
            setMessage("Đã xóa món ăn thành công!");
            setShowMessage(true);
            fetchFoods();
        } catch (err) {
            console.error("Lỗi xóa món ăn:", err);
        } finally {
            setShowConfirm(false);
            setDeleteId(null);
        }
    };

    const resetForm = () => {
        setForm({
            id: "",
            name: "",
            description: "",
            price: "",
            image: "",
            status: "available",
            restaurantId: "",
            category: "",
        });
    };

    // Lọc danh sách foods theo search term và nhà hàng
    const filteredFoods = foods.filter((food) => {
        const restaurantName = restaurants.find(r => r.id === food.restaurantId)?.name || "";
        const matchSearch =
            food.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (food.category || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
            restaurantName.toLowerCase().includes(searchTerm.toLowerCase());
        const matchRestaurant = filterRestaurantId ? food.restaurantId === filterRestaurantId : true;
        return matchSearch && matchRestaurant;
    });

    return (
        <div className="container my-4">
            <h2 className="mb-4">Quản lý Món Ăn</h2>

            {safeUser.role !== "guest" && (
                <form onSubmit={handleSubmit} className="border p-3 rounded mb-4">
                    <div className="row g-2">
                        <div className="col-md-4">
                            <input
                                type="text"
                                name="name"
                                placeholder="Tên món ăn"
                                value={form.name}
                                onChange={handleChange}
                                className="form-control"
                                required
                            />
                        </div>
                        <div className="col-md-4">
                            <input
                                type="number"
                                name="price"
                                placeholder="Giá"
                                value={form.price}
                                onChange={handleChange}
                                className="form-control"
                                required
                            />
                        </div>
                        <div className="col-md-4">
                            <select
                                name="status"
                                value={form.status}
                                onChange={handleChange}
                                className="form-select"
                            >
                                <option value="available">Còn bán</option>
                                <option value="out_of_stock">Hết món</option>
                            </select>
                        </div>
                    </div>

                    <div className="row g-2 mt-2">
                        <div className="col-md-4">
                            {safeUser.role === "admin" ? (
                                <select
                                    name="restaurantId"
                                    value={form.restaurantId || ""}
                                    onChange={handleChange}
                                    className="form-select"
                                    required
                                >
                                    <option value="">-- Chọn nhà hàng --</option>
                                    {restaurants.map((r) => (
                                        <option key={r.id} value={r.id}>
                                            {r.name}
                                        </option>
                                    ))}
                                </select>
                            ) : (
                                <input
                                    type="text"
                                    className="form-control"
                                    value={restaurants[0]?.name || ""}
                                    disabled
                                />
                            )}
                        </div>
                        <div className="col-md-4">
                            <select
                                name="category"
                                value={form.category || ""}
                                onChange={handleChange}
                                className="form-select"
                            >
                                <option value="">-- Chọn thể loại --</option>
                                {categories.map((c, i) => (
                                    <option key={i} value={c}>
                                        {c}
                                    </option>
                                ))}
                                <option value={form.category}>+ {form.category}</option>
                            </select>
                            <input
                                type="text"
                                placeholder="Nhập thể loại mới (nếu chưa có)"
                                value={form.category}
                                onChange={handleChange}
                                name="category"
                                className="form-control mt-1"
                            />
                        </div>
                        <div className="col-md-4">
                            <input
                                type="text"
                                name="image"
                                placeholder="Link hình ảnh"
                                value={form.image}
                                onChange={handleChange}
                                className="form-control"
                            />
                        </div>
                    </div>

                    <div className="mt-2">
                        <textarea
                            name="description"
                            placeholder="Mô tả"
                            value={form.description}
                            onChange={handleChange}
                            className="form-control"
                        />
                    </div>

                    <button type="submit" className="btn btn-primary mt-2">
                        {editingId ? "Cập nhật món ăn" : "Thêm món ăn"}
                    </button>
                </form>
            )}

            {/* Filter và search */}
            <div className="row mb-3">
                <div className="col-md-8">
                    <input
                        type="text"
                        placeholder="Tìm món theo tên, thể loại hoặc nhà hàng..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="form-control"
                    />
                </div>
                <div className="col-md-4">
                    <select
                        className="form-select"
                        value={filterRestaurantId}
                        onChange={(e) => setFilterRestaurantId(e.target.value)}
                    >
                        <option value="">-- Lọc theo nhà hàng --</option>
                        {restaurants.map((r) => (
                            <option key={r.id} value={r.id}>
                                {r.name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Danh sách món ăn */}
            <div className="row">
                {filteredFoods.map((food) => (
                    <div key={food.id} className="col-md-4 mb-3">
                        <div className="card h-100">
                            {food.image && (
                                <img
                                    src={food.image}
                                    className="card-img-top"
                                    alt={food.name}
                                    style={{ height: 200, objectFit: "cover" }}
                                    onError={(e) =>
                                        (e.target.src = "https://via.placeholder.com/200")
                                    }
                                />
                            )}
                            <div className="card-body">
                                <h5 className="card-title">{food.name}</h5>
                                <p className="card-text">{food.description}</p>
                                <p className="fw-bold text-danger">
                                    {Number(food.price || 0).toLocaleString("vi-VN")} đ
                                </p>
                                <p className="text-muted">
                                    Nhà hàng:{" "}
                                    {restaurants.find((r) => r.id === food.restaurantId)?.name ||
                                        "—"}
                                </p>
                                <p className="text-muted">
                                    Thể loại: {food.category || "—"}
                                </p>
                                <p
                                    className={
                                        food.status === "available"
                                            ? "text-success"
                                            : "text-secondary"
                                    }
                                >
                                    {food.status === "available" ? "Còn bán" : "Hết món"}
                                </p>
                            </div>
                            <div className="card-footer d-flex justify-content-between">
                                <button
                                    className="btn btn-sm btn-warning"
                                    onClick={() => handleEdit(food)}
                                >
                                    Sửa
                                </button>
                                <button
                                    className="btn btn-sm btn-danger"
                                    onClick={() => confirmDelete(food.id)}
                                >
                                    Xóa
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal xác nhận xóa */}
            {showConfirm && (
                <div className="modal fade show d-block" tabIndex="-1">
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">Xác nhận</h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={() => setShowConfirm(false)}
                                ></button>
                            </div>
                            <div className="modal-body">
                                <p>Bạn có chắc muốn xóa món ăn này?</p>
                            </div>
                            <div className="modal-footer">
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => setShowConfirm(false)}
                                >
                                    Hủy
                                </button>
                                <button className="btn btn-danger" onClick={handleDelete}>
                                    Xóa
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal thông báo */}
            {showMessage && (
                <div className="modal fade show d-block" tabIndex="-1">
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">Thông báo</h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={() => setShowMessage(false)}
                                ></button>
                            </div>
                            <div className="modal-body">
                                <p>{message}</p>
                            </div>
                            <div className="modal-footer">
                                <button
                                    className="btn btn-primary"
                                    onClick={() => setShowMessage(false)}
                                >
                                    OK
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
