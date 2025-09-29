// src/Pages/User/UserProfile.js
import React, { useState, useEffect } from "react";
import axios from "axios";

export default function UserProfile() {
    const [user, setUser] = useState(null);
    const [form, setForm] = useState({
        name: "",
        username: "",
        password: "",
        email: "",
        address: "",
        phone: "", // thêm số điện thoại
    });
    const [message, setMessage] = useState("");
    const [restaurantInfo, setRestaurantInfo] = useState(null);

    useEffect(() => {
        const saved = localStorage.getItem("user");
        if (saved) {
            const u = JSON.parse(saved);
            setUser(u);
            setForm({
                name: u.name || "",
                username: u.username || "",
                password: u.password || "",
                email: u.email || "",
                address: u.address || "",
                phone: u.phone || "", // load phone
            });

            if (u.restaurantId) {
                axios
                    .get(`http://localhost:3000/restaurants/${u.restaurantId}`)
                    .then((res) => setRestaurantInfo(res.data))
                    .catch((err) => console.error("Không lấy được nhà hàng:", err));
            }
        }
    }, []);

    if (!user) {
        return (
            <div className="container py-4">
                Vui lòng đăng nhập để xem thông tin cá nhân.
            </div>
        );
    }

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSave = async () => {
        try {
            await axios.patch(`http://localhost:3000/users/${user.id}`, form);

            const updatedUser = { ...user, ...form };
            localStorage.setItem("user", JSON.stringify(updatedUser));
            window.dispatchEvent(new Event("userChanged"));

            setUser(updatedUser);
            setMessage("✅ Cập nhật thông tin thành công!");
        } catch (err) {
            console.error("Lỗi khi cập nhật thông tin:", err);
            setMessage("❌ Cập nhật thất bại, thử lại sau.");
        }
    };

    return (
        <div className="container py-4">
            <h2>👤 Quản lý thông tin cá nhân</h2>

            {message && <div className="alert alert-info mt-3">{message}</div>}

            <div className="card p-3 mt-3">
                <div className="mb-3">
                    <label className="form-label">Họ tên</label>
                    <input
                        type="text"
                        name="name"
                        className="form-control"
                        value={form.name}
                        onChange={handleChange}
                    />
                </div>

                <div className="mb-3">
                    <label className="form-label">Tên đăng nhập</label>
                    <input
                        type="text"
                        name="username"
                        className="form-control"
                        value={form.username}
                        disabled
                    />
                    <div className="form-text">Không thể thay đổi tên đăng nhập</div>
                </div>

                <div className="mb-3">
                    <label className="form-label">Mật khẩu</label>
                    <input
                        type="password"
                        name="password"
                        className="form-control"
                        value={form.password}
                        onChange={handleChange}
                    />
                </div>

                <div className="mb-3">
                    <label className="form-label">Email</label>
                    <input
                        type="email"
                        name="email"
                        className="form-control"
                        value={form.email}
                        onChange={handleChange}
                    />
                </div>

                <div className="mb-3">
                    <label className="form-label">Địa chỉ</label>
                    <input
                        type="text"
                        name="address"
                        className="form-control"
                        value={form.address}
                        onChange={handleChange}
                    />
                </div>

                <div className="mb-3">
                    <label className="form-label">Số điện thoại</label>
                    <input
                        type="text"
                        name="phone"
                        className="form-control"
                        value={form.phone}
                        onChange={handleChange}
                    />
                </div>

                {restaurantInfo && (
                    <div className="mb-3">
                        <label className="form-label">Nhà hàng</label>
                        <input
                            type="text"
                            className="form-control"
                            value={`${restaurantInfo.name} – ${restaurantInfo.address || "Chưa có địa chỉ"}`}
                            disabled
                        />
                        <div className="form-text">Bạn là chủ nhà hàng này</div>
                    </div>
                )}

                <button className="btn btn-primary" onClick={handleSave}>
                    💾 Lưu thay đổi
                </button>
            </div>
        </div>
    );
}
