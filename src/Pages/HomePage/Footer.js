// src/Pages/HomePage/Footer.js
import React, { useEffect, useState } from "react";
import axios from "axios";

export default function Footer() {
    const [featured, setFeatured] = useState([]);

    useEffect(() => {
        axios.get("http://localhost:3000/restaurants?_limit=2")
            .then(res => setFeatured(res.data))
            .catch(err => console.error("Lỗi tải nhà hàng nổi bật:", err));
    }, []);

    return (
        <footer className="bg-gray-100 text-gray-700 mt-10 py-6 px-6">
            <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Thông tin ứng dụng */}
                <div>
                    <h2 className="font-bold text-lg mb-2">LunchMeal 🍱</h2>
                    <p className="text-sm">
                        Ứng dụng đặt món ăn trưa tiện lợi. Kết nối thực khách và nhà hàng.
                    </p>
                </div>

                {/* Nhà hàng nổi bật */}
                <div>
                    <h3 className="font-semibold mb-2">Nhà hàng nổi bật</h3>
                    <ul className="text-sm list-disc pl-5">
                        {featured.length === 0 ? (
                            <li>Đang cập nhật...</li>
                        ) : (
                            featured.map(r => <li key={r.id}>{r.name} – {r.address}</li>)
                        )}
                    </ul>
                </div>

                {/* Liên hệ */}
                <div>
                    <h3 className="font-semibold mb-2">Liên hệ</h3>
                    <p className="text-sm">Email: support@lunchmeal.vn</p>
                    <p className="text-sm">SĐT: 0123 456 789</p>
                </div>
            </div>

            <div className="text-center text-xs text-gray-500 mt-6 border-t pt-4">
                © {new Date().getFullYear()} LunchMeal. All rights reserved.
            </div>
        </footer>
    );
}
