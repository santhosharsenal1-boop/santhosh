const API = "http://localhost:3000";

const defaultPhotos = [
    { photo_id: 101, image_path: "images/p1.jpg", title: "Studio Portrait", category: "Portrait", price: 500, photographer: "Arun Kumar" },
    { photo_id: 102, image_path: "images/l1.jpg", title: "Misty Mountains", category: "Landscape", price: 600, photographer: "Divya Sharma" },
    { photo_id: 103, image_path: "images/s1.jpg", title: "Urban Lights", category: "Street", price: 450, photographer: "Rahul Verma" },
    { photo_id: 104, image_path: "images/f1.jpg", title: "Runway Vogue", category: "Fashion", price: 700, photographer: "Ananya Iyer" },
    { photo_id: 105, image_path: "images/w1.jpg", title: "Majestic Tiger", category: "Wildlife", price: 800, photographer: "Arun Kumar" },
    { photo_id: 106, image_path: "images/wed1.jpg", title: "Royal Wedding", category: "Wedding", price: 1500, photographer: "Divya Sharma" },
    { photo_id: 107, image_path: "images/pro1.jpg", title: "Luxury Watch", category: "Product", price: 650, photographer: "Rahul Verma" },
    { photo_id: 108, image_path: "images/sp1.jpg", title: "Final Sprint", category: "Sports", price: 750, photographer: "Ananya Iyer" },
    { photo_id: 109, image_path: "images/t1.jpg", title: "Balloon Sunrise", category: "Travel", price: 550, photographer: "Arun Kumar" },
    { photo_id: 110, image_path: "images/re1.jpg", title: "Modern Villa", category: "Real Estate", price: 900, photographer: "Divya Sharma" },
    { photo_id: 111, image_path: "images/ad1.jpg", title: "Brand Shoot", category: "Advertising", price: 1000, photographer: "Rahul Verma" },
    { photo_id: 112, image_path: "images/food1.jpg", title: "Gourmet Platter", category: "Food", price: 500, photographer: "Ananya Iyer" },
    { photo_id: 113, image_path: "images/fa1.jpg", title: "Abstract Motion", category: "Fine Art", price: 1200, photographer: "Arun Kumar" },
    { photo_id: 114, image_path: "images/pj1.jpg", title: "Street Story", category: "Photojournalism", price: 850, photographer: "Divya Sharma" }
];

let allPhotos = [...defaultPhotos];

// ================= LOAD PHOTOS FROM MYSQL + DEFAULTS =================
async function loadGallery() {
    try {
        const res = await fetch(`${API}/photos`);
        const dbPhotos = await res.json();
        allPhotos = [...dbPhotos, ...defaultPhotos];
    } catch (err) {
        console.log("Using default photos:", err);
    }

    const gallery = document.getElementById("gallery");
    if (gallery) {
        const uniqueCategories = [];
        const uniquePhotos = allPhotos.filter(photo => {
            if (!uniqueCategories.includes(photo.category)) {
                uniqueCategories.push(photo.category);
                return true;
            }
            return false;
        });
        displayPhotos(uniquePhotos);
    }
}

// ================= DISPLAY CATEGORY CARDS =================
function displayPhotos(data) {
    const gallery = document.getElementById("gallery");
    if (!gallery) return;
    gallery.innerHTML = "";

    data.forEach(p => {
        const card = document.createElement("div");
        card.classList.add("card");
        card.onclick = () => openCategory(p.category);
        card.innerHTML = `
            <h2>${p.category}</h2>
            <img src="${p.image_path}" style="width:100%; height:240px; object-fit:cover; border-radius:10px;">
        `;
        gallery.appendChild(card);
    });
}

// ================= OPEN CATEGORY PHOTOS =================
function openCategory(category) {
    const gallery = document.getElementById("gallery");
    if (!gallery) return;

    const filtered = allPhotos.filter(p => p.category.toLowerCase() === category.toLowerCase());

    gallery.innerHTML = `
        <div style="grid-column: 1 / -1; text-align:center; margin-bottom:15px;">
            <button onclick="loadGallery()">← Back to Categories</button>
            <h2 style="margin-top:15px;">${category} Photography</h2>
        </div>
    `;

    filtered.forEach(photo => {
        const title = photo.title || photo.category;
        const photographer = photo.photographer || "SnapSphere Photographer";
        gallery.innerHTML += `
            <div class="card">
                <h3>${title}</h3>
                <p style="font-size:13px; opacity:0.8;">By ${photographer}</p>
                <img src="${photo.image_path}" class="photo" style="width:100%; height:220px; object-fit:cover; border-radius:10px;">
                <h3 style="margin:10px 0;">₹${photo.price}</h3>
                <div class="card-buttons">
                    <button onclick="buyPhoto(${photo.photo_id || 1}, '${title}', '${photo.category}', ${photo.price}, '${photo.image_path}')">Buy</button>
                    <button onclick="addToWishlist(${photo.photo_id || 1}, '${title}', '${photo.category}', ${photo.price}, '${photo.image_path}')">❤️ Wishlist</button>
                    <button onclick="bookPhotographer('${photographer}')">Book</button>
                </div>
            </div>
        `;
    });
}

// ================= SEARCH =================
function searchPhotos() {
    const value = document.getElementById("search")?.value.toLowerCase() || "";
    const filtered = allPhotos.filter(p =>
        p.category.toLowerCase().includes(value) || (p.title && p.title.toLowerCase().includes(value))
    );
    displayPhotos(filtered);
}

// ================= WISHLIST (SAVES TO MYSQL + LOCALSTORAGE) =================
async function addToWishlist(photo_id, title, category, price, image_path) {
    const user_id = localStorage.getItem("user_id") || 1;
    try {
        await fetch(`${API}/wishlist`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ user_id, photo_id, title, category, price, image_path })
        });
    } catch (e) { console.log(e); }

    let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
    wishlist.push(image_path);
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
    alert("Added to wishlist ❤️");
}

// ================= BUY PHOTO (SAVES TO MYSQL + LOCALSTORAGE) =================
async function buyPhoto(photo_id, title, category, price, image_path) {
    const user_id = localStorage.getItem("user_id") || 1;
    try {
        await fetch(`${API}/order`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ user_id, photo_id, title, category, price, image_path })
        });
    } catch (e) { console.log(e); }

    let orders = JSON.parse(localStorage.getItem("orders")) || [];
    orders.push({
        image: image_path,
        category: category,
        price: price,
        status: "Order Placed"
    });
    localStorage.setItem("orders", JSON.stringify(orders));
    alert("Photo purchased successfully ✅");
}

function viewProfile(name) {
    localStorage.setItem("selectedPhotographer", name);
    window.location.href = "photographer.html";
}

function bookPhotographer(name) {
    localStorage.setItem("bookingPhotographer", name);
    window.location.href = "booking.html";
}

window.onload = loadGallery;
