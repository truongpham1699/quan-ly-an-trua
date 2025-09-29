// src/Pages/User/Register
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function Register() {
    const [name, setName] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();

        try {
            const { data: users } = await axios.get("http://localhost:3000/users");

            if (users.find((u) => u.username === username)) {
                alert("Tên đăng nhập đã tồn tại!");
                return;
            }

            const newUser = {
                id: "u" + Date.now(), // id duy nhất
                name,
                username,
                password,
                role: "user",
            };

            await axios.post("http://localhost:3000/users", newUser);

            // Thông báo đăng ký thành công
            alert("Đăng ký thành công! Chào mừng " + name + "!");

            // Lưu user vào localStorage và dispatch event
            localStorage.setItem("user", JSON.stringify(newUser));
            window.dispatchEvent(new Event("userChanged"));

            // Chuyển về homepage
            navigate("/");
        } catch (err) {
            console.error(err);
            alert("Có lỗi xảy ra khi đăng ký!");
        }
    };

    return (
        <div className="container mt-5">
            <div className="card shadow-sm mx-auto" style={{ maxWidth: "450px" }}>
                <div className="card-body">
                    <h3 className="card-title text-center mb-4 fw-bold">
                        Đăng ký tài khoản
                    </h3>
                    <form onSubmit={handleRegister}>
                        <div className="mb-3">
                            <label className="form-label">Họ và tên</label>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Nhập họ tên"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Tên đăng nhập</label>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Nhập tên đăng nhập"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Mật khẩu</label>
                            <input
                                type="password"
                                className="form-control"
                                placeholder="Nhập mật khẩu"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            className="btn btn-success w-100 fw-bold shadow-sm"
                        >
                            Đăng ký
                        </button>
                    </form>
                    <p className="mt-3 text-center">
                        Đã có tài khoản?{" "}
                        <span
                            onClick={() => navigate("/login")}
                            className="text-primary fw-semibold"
                            style={{ cursor: "pointer" }}
                        >
                            Đăng nhập
                        </span>
                    </p>
                </div>
            </div>
        </div>
    );
}
