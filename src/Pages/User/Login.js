// src/Pages/User/Login
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const { data: users } = await axios.get("http://localhost:3000/users");

            const user = users.find(
                (u) => u.username === username && u.password === password
            );

            if (user) {
                localStorage.setItem("user", JSON.stringify(user));
                window.dispatchEvent(new Event("userChanged"));
                navigate("/"); // về trang chủ
            } else {
                alert("Sai tài khoản hoặc mật khẩu!");
            }
        } catch (err) {
            console.error(err);
            alert("Không thể kết nối server!");
        }
    };

    return (
        <div className="container mt-5">
            <div className="card shadow-sm mx-auto" style={{ maxWidth: "450px" }}>
                <div className="card-body">
                    <h3 className="card-title text-center mb-4 fw-bold">
                        Đăng nhập
                    </h3>
                    <form onSubmit={handleLogin}>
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
                            className="btn btn-primary w-100 fw-bold shadow-sm"
                        >
                            Đăng nhập
                        </button>
                    </form>
                    <p className="mt-3 text-center">
                        Chưa có tài khoản?{" "}
                        <span
                            onClick={() => navigate("/register")}
                            className="text-primary fw-semibold"
                            style={{ cursor: "pointer" }}
                        >
                            Đăng ký ngay
                        </span>
                    </p>
                </div>
            </div>
        </div>
    );
}
