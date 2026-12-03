const express = require("express");
const cors = require("cors");
const db = require("./db");
const multer = require("multer");
const fs = require("fs");
const path = require("path");

const app = express();

// Middleware & Static Files
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(express.static(__dirname));

const uploadPath = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
}
app.use("/uploads", express.static(uploadPath));

// Photo Upload Setup
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadPath),
    filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname.replace(/\s+/g, "_"))
});
const upload = multer({ storage });

// 1. SIGNUP
app.post("/signup", (req, res) => {
    const { name, email, password, role, phone } = req.body;
    db.query("SELECT * FROM users WHERE email = ?", [email], (err, result) => {
        if (err) return res.send("Database Error");
        if (result.length > 0) return res.send("Already Registered");

        const sql = "INSERT INTO users (name, email, password, role, phone) VALUES (?, ?, ?, ?, ?)";
        db.query(sql, [name, email, password, role || "customer", phone || ""], (err) => {
            if (err) return res.send("Signup Failed");
            res.send("Signup Successful");
        });
    });
});

// 2. LOGIN
app.post("/login", (req, res) => {
    const { email, password, role } = req.body;
    db.query("SELECT * FROM users WHERE email = ?", [email], (err, result) => {
        if (err) return res.json({ success: false, message: "Database Error" });
        if (result.length === 0) return res.json({ success: false, message: "Not Registered" });

        const user = result[0];
        if (user.password !== password) {
            return res.json({ success: false, message: "Incorrect Password" });
        }
        if (role && user.role !== role) {
            return res.json({ success: false, message: "Wrong Role Selected" });
        }

        res.json({
            success: true,
            user_id: user.id,
            name: user.name,
            role: user.role
        });
    });
});

// 3. GET PHOTOS
app.get("/photos", (req, res) => {
    db.query("SELECT * FROM photos ORDER BY photo_id DESC", (err, result) => {
        if (err) return res.json([]);
        res.json(result);
    });
});

// 4. UPLOAD PHOTO
app.post("/uploadphoto", upload.array("photo", 20), (req, res) => {
    const { user_id, title, price, category } = req.body;
    if (!req.files || req.files.length === 0) return res.send("No file selected");

    req.files.forEach(file => {
        const image_path = "uploads/" + file.filename;
        db.query(
            "INSERT INTO photos (user_id, title, price, category, image_path) VALUES (?, ?, ?, ?, ?)",
            [user_id || 1, title || category, price || 500, category, image_path],
            (err) => { if (err) console.log(err); }
        );
    });
    res.send("Photos Uploaded Successfully");
});

// 5. DELETE PHOTO
app.delete("/deletePhoto/:id", (req, res) => {
    db.query("DELETE FROM photos WHERE photo_id = ?", [req.params.id], (err) => {
        if (err) return res.json({ success: false });
        res.json({ success: true });
    });
});

// 6. BOOK PHOTOGRAPHER
app.post("/book", (req, res) => {
    const { user_id, photographer_name, booking_date, location, category, details } = req.body;
    const sql = "INSERT INTO bookings (user_id, photographer_name, booking_date, location, category, details) VALUES (?, ?, ?, ?, ?, ?)";
    db.query(sql, [user_id || 1, photographer_name, booking_date, location, category, details || ""], (err) => {
        if (err) {
            console.log(err);
            return res.json({ success: false, message: err.sqlMessage });
        }
        res.json({ success: true, message: "Photographer Booked Successfully!" });
    });
});

// 7. BUY PHOTO (ORDERS)
app.post("/order", (req, res) => {
    const { user_id, photo_id, title, category, price, image_path } = req.body;
    const sql = "INSERT INTO orders (user_id, photo_id, title, category, price, image_path) VALUES (?, ?, ?, ?, ?, ?)";
    db.query(sql, [user_id || 1, photo_id || 1, title || category, category, price, image_path || ""], (err) => {
        if (err) {
            console.log(err);
            return res.json({ success: false, message: err.sqlMessage });
        }
        res.json({ success: true, message: "Order Placed Successfully!" });
    });
});

app.get("/orders", (req, res) => {
    db.query("SELECT * FROM orders ORDER BY 1 DESC", (err, result) => {
        if (err) return res.json([]);
        res.json(result);
    });
});

// 8. WISHLIST
app.post("/wishlist", (req, res) => {
    const { user_id, photo_id, title, category, price, image_path } = req.body;
    const sql = "INSERT INTO wishlist (user_id, photo_id, title, category, price, image_path) VALUES (?, ?, ?, ?, ?, ?)";
    db.query(sql, [user_id || 1, photo_id || 1, title || category, category, price, image_path || ""], (err) => {
        if (err) {
            console.log(err);
            return res.json({ success: false, message: err.sqlMessage });
        }
        res.json({ success: true, message: "Added to Wishlist!" });
    });
});
app.get("/wishlist", (req, res) => {
    db.query("SELECT * FROM wishlist ORDER BY 1 DESC", (err, result) => {
        if (err) return res.json([]);
        res.json(result);
    });
});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});
