//src/components/AdminManagement/AdminRestaurants
import React, { useEffect, useState } from "react";
import axios from "axios";

export default function AdminRestaurants({ currentUser }) {
    const safeUser = currentUser || { id: "", role: "guest", username: "Khách" };

    const [restaurants, setRestaurants] = useState([]);
    const [users, setUsers] = useState([]);
    const [form, setForm] = useState({
        id: "",
        name: "",
        description: "",
        address: "",
        image: "",
        ownerId: "",
    });
    const [editing, setEditing] = useState(false);
    const [showModal, setShowModal] = useState(false);

    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        fetchRestaurants();
        fetchUsers();
    }, [safeUser]);

    const fetchRestaurants = async () => {
        try {
            const res = await axios.get("http://localhost:3000/restaurants");
            if (safeUser.role === "admin") {
                setRestaurants(res.data);
            } else {
                setRestaurants(res.data.filter(r => r.ownerId === safeUser.id));
            }
        } catch (err) {
            console.error("Lỗi tải nhà hàng:", err);
            alert("Không tải được danh sách nhà hàng!");
        }
    };

    const fetchUsers = async () => {
        try {
            const res = await axios.get("http://localhost:3000/users");
            setUsers(res.data);
        } catch (err) {
            console.error("Lỗi tải users:", err);
        }
    };

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name || !form.address) {
            return alert("Tên và địa chỉ không được để trống!");
        }

        try {
            if (editing) {
                const payload = {
                    name: form.name,
                    description: form.description,
                    address: form.address,
                    image: form.image,
                    ownerId: safeUser.role === "admin" ? form.ownerId : safeUser.id,
                };
                await axios.patch(`http://localhost:3000/restaurants/${form.id}`, payload);
                alert("Cập nhật thành công!");
            } else {
                const newId = Date.now().toString();
                const payload = {
                    ...form,
                    id: newId,
                    ownerId: safeUser.role === "admin" ? form.ownerId : safeUser.id,
                };
                await axios.post("http://localhost:3000/restaurants", payload);
                alert("Thêm nhà hàng mới thành công!");
            }

            setShowModal(false);
            resetForm();
            fetchRestaurants();
        } catch (err) {
            console.error("Lỗi lưu nhà hàng:", err);
            alert("Không thể lưu, thử lại sau!");
        }
    };

    const handleEdit = (r) => {
        if (safeUser.role !== "admin" && r.ownerId !== safeUser.id) {
            return alert("Bạn không có quyền chỉnh sửa nhà hàng này!");
        }
        setForm({
            id: r.id,
            name: r.name || "",
            description: r.description || "",
            address: r.address || "",
            image: r.image || "",
            ownerId: r.ownerId || "",
        });
        setEditing(true);
        setShowModal(true);
    };

    const handleAdd = () => {
        resetForm();
        setEditing(false);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Bạn có chắc muốn xóa nhà hàng này?")) return;

        const restaurant = restaurants.find(r => r.id === id);
        if (safeUser.role !== "admin" && restaurant.ownerId !== safeUser.id) {
            return alert("Bạn không có quyền xóa nhà hàng này!");
        }

        try {
            await axios.delete(`http://localhost:3000/restaurants/${id}`);
            setRestaurants(restaurants.filter((r) => r.id !== id));
            alert("Đã xóa!");
        } catch (err) {
            console.error("Lỗi xóa nhà hàng:", err);
        }
    };

    const resetForm = () => {
        setForm({ id: "", name: "", description: "", address: "", image: "", ownerId: "" });
    };

    // Lọc danh sách theo search term
    const filteredRestaurants = restaurants.filter((r) => {
        const ownerName =
            users.find(u => u.id === r.ownerId)?.name ||
            users.find(u => u.id === r.ownerId)?.username ||
            (r.ownerId === safeUser.id ? safeUser.username : "");
        return (
            r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
            ownerName.toLowerCase().includes(searchTerm.toLowerCase())
        );
    });

    return (
        <div className="container my-4">
            <h2 className="mb-4">Quản lý Nhà hàng</h2>

            {safeUser.role === "admin" && (
                <button onClick={handleAdd} className="btn btn-success mb-3">
                    + Thêm nhà hàng
                </button>
            )}

            {/* Search bar */}
            <div className="mb-3">
                <input
                    type="text"
                    className="form-control"
                    placeholder="Tìm kiếm theo tên, chủ quán hoặc địa chỉ..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Modal thêm/sửa */}
            {showModal && (
                <div className="modal show d-block" tabIndex="-1">
                    <div className="modal-dialog modal-lg">
                        <div className="modal-content">
                            <form onSubmit={handleSubmit}>
                                <div className="modal-header">
                                    <h5 className="modal-title">
                                        {editing ? "Cập nhật Nhà hàng" : "Thêm Nhà hàng"}
                                    </h5>
                                    <button
                                        type="button"
                                        className="btn-close"
                                        onClick={() => setShowModal(false)}
                                    ></button>
                                </div>
                                <div className="modal-body">
                                    <div className="row g-2 mb-2">
                                        <div className="col-md-6">
                                            <input
                                                type="text"
                                                name="name"
                                                placeholder="Tên nhà hàng"
                                                value={form.name}
                                                onChange={handleChange}
                                                className="form-control"
                                                required
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <input
                                                type="text"
                                                name="address"
                                                placeholder="Địa chỉ"
                                                value={form.address}
                                                onChange={handleChange}
                                                className="form-control"
                                                required
                                            />
                                        </div>
                                    </div>
                                    {safeUser.role === "admin" && (
                                        <div className="mb-2">
                                            <select
                                                name="ownerId"
                                                value={form.ownerId || ""}
                                                onChange={handleChange}
                                                className="form-select"
                                                required
                                            >
                                                <option value="">-- Chọn chủ nhà hàng --</option>
                                                {users.map(u => (
                                                    <option key={u.id} value={u.id}>
                                                        {u.name || u.username}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    )}
                                    <div className="mb-2">
                                        <input
                                            type="text"
                                            name="image"
                                            placeholder="Link hình ảnh"
                                            value={form.image}
                                            onChange={handleChange}
                                            className="form-control"
                                        />
                                    </div>
                                    <textarea
                                        name="description"
                                        placeholder="Mô tả"
                                        value={form.description}
                                        onChange={handleChange}
                                        className="form-control"
                                    />
                                </div>
                                <div className="modal-footer">
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={() => setShowModal(false)}
                                    >
                                        Hủy
                                    </button>
                                    <button type="submit" className="btn btn-primary">
                                        {editing ? "Cập nhật" : "Thêm mới"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Table danh sách */}
            <table className="table table-bordered table-striped align-middle">
                <thead className="table-light">
                <tr>
                    <th>Tên</th>
                    <th>Mô tả</th>
                    <th>Địa chỉ</th>
                    <th>Ảnh</th>
                    <th>Chủ quán</th>
                    <th>Hành động</th>
                </tr>
                </thead>
                <tbody>
                {filteredRestaurants.length === 0 && (
                    <tr>
                        <td colSpan="6" className="text-center">
                            Không tìm thấy nhà hàng
                        </td>
                    </tr>
                )}
                {filteredRestaurants.map((r) => {
                    const owner =
                        users.find(u => u.id === r.ownerId)?.name ||
                        users.find(u => u.id === r.ownerId)?.username ||
                        (r.ownerId === safeUser.id ? safeUser.username : "—");
                    return (
                        <tr key={r.id}>
                            <td>{r.name}</td>
                            <td>{r.description}</td>
                            <td>{r.address}</td>
                            <td>
                                {r.image ? (
                                    <img
                                        src={r.image}
                                        alt={r.name}
                                        onError={(e) => (e.target.src = "https://via.placeholder.com/60")}
                                        style={{ width: 60, height: 60, objectFit: "cover" }}
                                    />
                                ) : "—"}
                            </td>
                            <td>{owner}</td>
                            <td>
                                <button
                                    onClick={() => handleEdit(r)}
                                    className="btn btn-sm btn-warning me-1"
                                >
                                    Sửa
                                </button>
                                <button
                                    onClick={() => handleDelete(r.id)}
                                    className="btn btn-sm btn-danger"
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
    );
}
