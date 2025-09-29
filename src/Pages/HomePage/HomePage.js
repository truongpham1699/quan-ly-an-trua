// src/Pages/HomePage/HomePage
import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Toast, Modal, Button, Form } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";

export default function HomePage() {
    const [foods, setFoods] = useState([]);
    const [restaurants, setRestaurants] = useState([]);
    const [filter, setFilter] = useState({
        keyword: "",
        restaurantId: "",
        minPrice: "",
        maxPrice: "",
        category: ""
    });
    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("user")) || null;
        } catch {
            return null;
        }
    });
    const [cart, setCart] = useState(JSON.parse(localStorage.getItem("cart")) || []);
    const [exploreFoods, setExploreFoods] = useState([]);
    const [exploreRestaurants, setExploreRestaurants] = useState([]);
    const [showToast, setShowToast] = useState(false);

    // Modal
    const [editingItem, setEditingItem] = useState(null);
    const [editType, setEditType] = useState(null);

    const DISPLAY_LIMIT = 6;
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [foodRes, restaurantRes] = await Promise.all([
                    axios.get("http://localhost:3000/foods"),
                    axios.get("http://localhost:3000/restaurants"),
                ]);
                setFoods(foodRes.data);
                setRestaurants(restaurantRes.data);

                setExploreFoods(shuffle(foodRes.data, 3));
                setExploreRestaurants(shuffle(restaurantRes.data, 3));
            } catch (err) {
                console.error("Lỗi tải dữ liệu:", err);
            }
        };
        fetchData();
    }, []);

    // Reset filter khi Navbar bấm Trang chủ
    function shuffle(list, count) {
        const shuffled = [...list].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, count);
    }
    useEffect(() => {
        const handleReset = () => {
            setFilter({
                keyword: "",
                restaurantId: "",
                minPrice: "",
                maxPrice: "",
                category: ""
            });
        };

        window.addEventListener("resetFilter", handleReset);

        return () => {
            window.removeEventListener("resetFilter", handleReset);
        };
    }, []);

    // categories được tính từ foods và tự cập nhật khi foods thay đổi
    const categories = useMemo(
        () => [...new Set(foods.map(f => f.category).filter(Boolean))],
        [foods]
    );

    const filteredFoods = foods.filter(f => {
        const kw = filter.keyword.toLowerCase();
        const matchesKeyword = !kw || f.name.toLowerCase().includes(kw);
        // so sánh string để tránh mismatched types
        const matchesRestaurant = !filter.restaurantId || String(f.restaurantId) === String(filter.restaurantId);
        const matchesMin = !filter.minPrice || f.price >= Number(filter.minPrice);
        const matchesMax = !filter.maxPrice || f.price <= Number(filter.maxPrice);
        const matchesCategory = !filter.category || f.category === filter.category;
        return matchesKeyword && matchesRestaurant && matchesMin && matchesMax && matchesCategory;
    });

    const isFiltering = Object.values(filter).some(Boolean);

    const handleAddToCart = (food, quantity = 1) => {
        // Nếu user là admin/chủ quán của food thì không cho mua
        const restaurant = restaurants.find(r => String(r.id) === String(food.restaurantId));
        if (user && user.id === restaurant?.ownerId) {
            alert("Bạn không thể mua món của chính nhà hàng mình.");
            return;
        }

        const existingItem = cart.find(item => item.foodId === food.id);
        let newCart;
        if (existingItem) {
            newCart = cart.map(item =>
                item.foodId === food.id
                    ? { ...item, quantity: item.quantity + quantity }
                    : item
            );
        } else {
            newCart = [...cart, { foodId: food.id, quantity, restaurantId: food.restaurantId }];
        }
        setCart(newCart);
        localStorage.setItem("cart", JSON.stringify(newCart));
        window.dispatchEvent(new Event("cartChanged"));
        setShowToast(true);
        setTimeout(() => setShowToast(false), 2000);
    };


    const handleDelete = async (type, id) => {
        if (window.confirm("Bạn có chắc muốn xóa không?")) {
            try {
                await axios.delete(`http://localhost:3000/${type}s/${id}`);
                if (type === "food") setFoods(prev => prev.filter(f => f.id !== id));
                else setRestaurants(prev => prev.filter(r => r.id !== id));
            } catch (err) {
                console.error("Lỗi xóa:", err);
            }
        }
    };

    const handleSave = async () => {
        try {
            const url = `http://localhost:3000/${editType}s/${editingItem.id}`;
            const res = await axios.put(url, editingItem);

            if (editType === "food") {
                // dùng res.data để đảm bảo state giống backend
                setFoods(prev => prev.map(f => f.id === res.data.id ? res.data : f));
            } else {
                setRestaurants(prev => prev.map(r => r.id === res.data.id ? res.data : r));
            }
            setEditingItem(null);
            setEditType(null);
        } catch (err) {
            console.error("Lỗi cập nhật:", err);
        }
    };

    return (
        <div className="container my-4">
            <h1 className="mb-4">Trang chủ</h1>

            {/* Bộ lọc */}
            <div className="row g-2 mb-4">
                <div className="col-md-3">
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Tìm theo tên món..."
                        value={filter.keyword}
                        onChange={e => setFilter({ ...filter, keyword: e.target.value })}
                    />
                </div>
                <div className="col-md-3">
                    <select
                        className="form-select"
                        value={filter.restaurantId}
                        onChange={e => setFilter({ ...filter, restaurantId: e.target.value })}
                    >
                        <option value="">Tất cả nhà hàng</option>
                        {restaurants.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                    </select>
                </div>
                <div className="col-md-2">
                    <input
                        type="number"
                        className="form-control"
                        placeholder="Giá tối thiểu"
                        value={filter.minPrice}
                        onChange={e => setFilter({ ...filter, minPrice: e.target.value })}
                    />
                </div>
                <div className="col-md-2">
                    <input
                        type="number"
                        className="form-control"
                        placeholder="Giá tối đa"
                        value={filter.maxPrice}
                        onChange={e => setFilter({ ...filter, maxPrice: e.target.value })}
                    />
                </div>
                <div className="col-md-2">
                    <select
                        className="form-select"
                        value={filter.category}
                        onChange={e => setFilter({ ...filter, category: e.target.value })}
                    >
                        <option value="">Tất cả loại món</option>
                        {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
            </div>

            {/* Explore */}
            {!isFiltering && (
                <>
                    <h2 className="mb-3">Khám phá nhà hàng</h2>
                    <div className="row mb-5">
                        {exploreRestaurants.map(r => (
                            <RestaurantCard
                                key={r.id}
                                restaurant={r}
                                user={user}
                                onEdit={item => { setEditingItem(item); setEditType("restaurant"); }}
                                onDelete={id => handleDelete("restaurant", id)}
                            />
                        ))}
                    </div>

                    <h2 className="mb-3">Khám phá món ngon</h2>
                    <div className="row mb-5">
                        {exploreFoods.map(f => (
                            <FoodCard
                                key={f.id}
                                food={f}
                                restaurants={restaurants}
                                user={user}
                                onAddToCart={handleAddToCart}
                                onEdit={item => { setEditingItem(item); setEditType("food"); }}
                                onDelete={id => handleDelete("food", id)}
                            />
                        ))}
                    </div>
                </>
            )}

            {isFiltering && <p className="text-muted fst-italic">Đang hiển thị kết quả lọc...</p>}
            <h2 className="mb-3">Tất cả món ăn</h2>
            <div className="row">
                {filteredFoods.slice(0, DISPLAY_LIMIT).map(f => (
                    <FoodCard
                        key={f.id}
                        food={f}
                        restaurants={restaurants}
                        user={user}
                        onAddToCart={handleAddToCart}
                        onEdit={item => { setEditingItem(item); setEditType("food"); }}
                        onDelete={id => handleDelete("food", id)}
                    />
                ))}
            </div>
            {filteredFoods.length > DISPLAY_LIMIT && (
                <div className="text-center">
                    <button className="btn btn-outline-primary" onClick={() => navigate("/foods")}>
                        Xem thêm
                    </button>
                </div>
            )}

            {/* Modal chỉnh sửa */}
            <Modal show={!!editingItem} onHide={() => setEditingItem(null)}>
                <Modal.Header closeButton>
                    <Modal.Title>Sửa {editType === "food" ? "Món ăn" : "Nhà hàng"}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {editingItem && (
                        <Form>
                            <Form.Group className="mb-3">
                                <Form.Label>Tên</Form.Label>
                                <Form.Control
                                    type="text"
                                    value={editingItem.name}
                                    onChange={e => setEditingItem({ ...editingItem, name: e.target.value })}
                                />
                            </Form.Group>
                            <Form.Group className="mb-3">
                                <Form.Label>Mô tả</Form.Label>
                                <Form.Control
                                    type="text"
                                    value={editingItem.description || ""}
                                    onChange={e => setEditingItem({ ...editingItem, description: e.target.value })}
                                />
                            </Form.Group>
                            {editType === "food" && (
                                <>
                                    <Form.Group className="mb-3">
                                        <Form.Label>Giá</Form.Label>
                                        <Form.Control
                                            type="number"
                                            value={editingItem.price}
                                            onChange={e => setEditingItem({ ...editingItem, price: Number(e.target.value) })}
                                        />
                                    </Form.Group>

                                    <Form.Group className="mb-3">
                                        <Form.Label>Loại món</Form.Label>
                                        <Form.Select
                                            value={
                                                categories.includes(editingItem.category)
                                                    ? editingItem.category
                                                    : "Khác"
                                            }
                                            onChange={e => {
                                                const value = e.target.value;
                                                if (value === "Khác") {
                                                    setEditingItem({ ...editingItem, category: "" });
                                                } else {
                                                    setEditingItem({ ...editingItem, category: value });
                                                }
                                            }}
                                        >
                                            <option value="">-- Chọn loại món --</option>
                                            {categories.map(c => (
                                                <option key={c} value={c}>{c}</option>
                                            ))}
                                            <option value="Khác">Khác...</option>
                                        </Form.Select>
                                    </Form.Group>

                                    {/* Nếu chọn Khác thì cho nhập mới */}
                                    {!categories.includes(editingItem.category) && (
                                        <Form.Group className="mb-3">
                                            <Form.Label>Nhập loại mới</Form.Label>
                                            <Form.Control
                                                type="text"
                                                value={editingItem.category || ""}
                                                onChange={e => setEditingItem({ ...editingItem, category: e.target.value })}
                                            />
                                        </Form.Group>
                                    )}
                                </>
                            )}
                            {editType === "restaurant" && (
                                <Form.Group className="mb-3">
                                    <Form.Label>Địa chỉ</Form.Label>
                                    <Form.Control
                                        type="text"
                                        value={editingItem.address || ""}
                                        onChange={e => setEditingItem({ ...editingItem, address: e.target.value })}
                                    />
                                </Form.Group>
                            )}
                            <Form.Group className="mb-3">
                                <Form.Label>Ảnh</Form.Label>
                                <Form.Control
                                    type="text"
                                    value={editingItem.image || ""}
                                    onChange={e => setEditingItem({ ...editingItem, image: e.target.value })}
                                />
                            </Form.Group>
                        </Form>
                    )}
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setEditingItem(null)}>Hủy</Button>
                    <Button variant="primary" onClick={handleSave}>Lưu</Button>
                </Modal.Footer>
            </Modal>

            {/* Toast */}
            <Toast
                show={showToast}
                onClose={() => setShowToast(false)}
                delay={2000}
                autohide
                className="position-fixed bottom-0 end-0 m-3"
            >
                <Toast.Body>Đã thêm vào giỏ hàng!</Toast.Body>
            </Toast>
        </div>
    );
}

function FoodCard({ food, restaurants, user, onAddToCart, onEdit, onDelete }) {
    const [qty, setQty] = useState(1);
    const restaurant = restaurants.find(r => String(r.id) === String(food.restaurantId));
    const restaurantName = restaurant ? restaurant.name : "Không xác định";

    return (
        <div className="col-md-4 mb-4">
            <div className="card h-100">
                <img
                    src={food.image || "https://via.placeholder.com/300x200"}
                    className="card-img-top"
                    alt={food.name}
                    style={{ height: "200px", objectFit: "cover" }}
                />
                <div className="card-body d-flex flex-column">
                    <h5 className="card-title">{food.name}</h5>
                    <p className="text-muted mb-1">Thể loại: {food.category}</p>
                    <p className="card-text">{food.description}</p>
                    <p className="text-danger fw-bold">
                        {food.price.toLocaleString("vi-VN")} đ
                    </p>
                    <p className="text-muted">Nhà hàng: {restaurantName}</p>

                    {user?.role === "user" && user?.id !== restaurant?.ownerId && (
                        <div className="mt-auto d-flex gap-2 align-items-center">
                            <input
                                type="number"
                                min="1"
                                value={qty}
                                onChange={e =>
                                    setQty(Math.max(1, parseInt(e.target.value) || 1))
                                }
                                className="form-control form-control-sm"
                                style={{ width: "70px" }}
                            />
                            <button
                                className="btn btn-primary btn-sm"
                                onClick={() => onAddToCart(food, qty)}
                            >
                                Thêm giỏ hàng
                            </button>
                        </div>
                    )}

                    {(user?.role === "admin" || user?.id === restaurant?.ownerId) && (
                        <div className="mt-auto d-flex gap-2">
                            <button className="btn btn-warning btn-sm" onClick={() => onEdit(food)}>Sửa</button>
                            <button className="btn btn-danger btn-sm" onClick={() => onDelete(food.id)}>Xóa</button>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}

function RestaurantCard({ restaurant, user, onEdit, onDelete }) {
    const navigate = useNavigate();
    const [showModal, setShowModal] = useState(false);
    const [foods, setFoods] = useState([]);

    const handleOpenModal = async () => {
        try {
            const res = await fetch(`http://localhost:3000/foods?restaurantId=${restaurant.id}`);
            const data = await res.json();
            setFoods(data);
            setShowModal(true);
        } catch (err) {
            console.error("Lỗi tải món ăn:", err);
        }
    };

    return (
        <>
            <div className="col-md-4 mb-4">
                <div className="card h-100">
                    <img
                        src={restaurant.image || "https://via.placeholder.com/300x200"}
                        className="card-img-top"
                        alt={restaurant.name}
                        style={{ height: "200px", objectFit: "cover" }}
                    />
                    <div className="card-body d-flex flex-column">
                        <h5 className="card-title">{restaurant.name}</h5>
                        <p className="card-text">{restaurant.description}</p>
                        <p className="text-muted">{restaurant.address}</p>

                        <div className="mt-auto d-flex gap-2">
                            <Button variant="primary" size="sm" onClick={handleOpenModal}>
                                Xem món
                            </Button>
                            <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => navigate(`/restaurants/${restaurant.id}/foods`)}
                            >
                                Trang nhà hàng
                            </Button>

                            {(user?.role === "admin" || user?.id === restaurant.ownerId) && (
                                <>
                                    <Button variant="warning" size="sm" onClick={() => onEdit(restaurant)}>
                                        Sửa
                                    </Button>
                                    <Button variant="danger" size="sm" onClick={() => onDelete(restaurant.id)}>
                                        Xóa
                                    </Button>
                                </>
                            )}

                        </div>
                    </div>
                </div>
            </div>

            {/* Modal xem món */}
            <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>Món ăn tại {restaurant.name}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {foods.length > 0 ? (
                        <div className="row">
                            {foods.map(f => (
                                <div key={f.id} className="col-md-4 mb-3">
                                    <div className="card h-100">
                                        <img
                                            src={f.image || "https://via.placeholder.com/200x150"}
                                            alt={f.name}
                                            className="card-img-top"
                                            style={{ height: "150px", objectFit: "cover" }}
                                        />
                                        <div className="card-body">
                                            <h6 className="card-title">{f.name}</h6>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p>Chưa có món ăn nào.</p>
                    )}
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowModal(false)}>Đóng</Button>
                    <Button variant="primary" onClick={() => navigate(`/restaurants/${restaurant.id}/foods`)}>
                        Xem tất cả món
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
}
