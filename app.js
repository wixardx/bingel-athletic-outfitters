
// =====================================
// BINGEL ATHLETIC OUTFITTERS
// COMPLETE SHOPPING CART SYSTEM
// =====================================

const CART_KEY = "bingelCart";

// Get saved cart
function getCart() {
    try {
        const savedCart = JSON.parse(localStorage.getItem(CART_KEY));
        return Array.isArray(savedCart) ? savedCart : [];
    } catch {
        return [];
    }
}

// Save cart
function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// Update cart counter
function updateCartCount() {
    const cart = getCart();
    const counter = document.getElementById("cart-count");

    if (counter) {
        const count = cart.reduce(
            (sum, item) => sum + Number(item.quantity || 0),
            0
        );

        counter.textContent = count;
    }
}

// Add products to cart
document.querySelectorAll(".add-btn[data-id]").forEach(button => {
    button.addEventListener("click", () => {
        const cart = getCart();

        const id = button.dataset.id;
        const name = button.dataset.name;
        const price = Number(button.dataset.price);

        if (!id || !name || !Number.isFinite(price)) {
            alert("Product information is missing.");
            return;
        }

        const existingItem = cart.find(item => item.id === id);

        if (existingItem) {
            existingItem.quantity = Number(existingItem.quantity || 1) + 1;
        } else {
            cart.push({
                id: id,
                name: name,
                price: price,
                quantity: 1
            });
        }

        saveCart(cart);
        updateCartCount();

        alert(name + " added to your cart!");
    });
});

// Display cart products
function displayCart() {
    const cartItems = document.getElementById("cart-items");
    const cartTotal = document.getElementById("cart-total");

    if (!cartItems || !cartTotal) return;

    const cart = getCart();

    cartItems.innerHTML = "";

    let total = 0;

    if (cart.length === 0) {
        cartItems.innerHTML = "<p>Your cart is empty. Start shopping!</p>";
        cartTotal.textContent = "0";
        updateCartCount();
        return;
    }

    cart.forEach((item, index) => {
        const price = Number(item.price) || 0;
        const quantity = Number(item.quantity) || 1;
        const subtotal = price * quantity;

        total += subtotal;

        cartItems.innerHTML += `
            <div class="cart-item">
                <div>
                    <h3>${item.name}</h3>
                    <p>Price: ₦${price.toLocaleString()}</p>
                    <p>Subtotal: ₦${subtotal.toLocaleString()}</p>
                </div>

                <div class="cart-controls">
                    <button onclick="changeQuantity(${index}, -1)">−</button>
                    <span>${quantity}</span>
                    <button onclick="changeQuantity(${index}, 1)">+</button>
                    <button onclick="removeItem(${index})">Remove</button>
                </div>
            </div>
        `;
    });

    cartTotal.textContent = total.toLocaleString();

    updateCartCount();
}

// Increase or decrease quantity
function changeQuantity(index, amount) {
    const cart = getCart();

    if (!cart[index]) return;

    cart[index].quantity = Number(cart[index].quantity || 1) + amount;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    saveCart(cart);
    displayCart();
}

// Remove one product
function removeItem(index) {
    const cart = getCart();

    cart.splice(index, 1);

    saveCart(cart);
    displayCart();
}

// Remove every product
function clearCart() {
    if (!confirm("Are you sure you want to clear your cart?")) {
        return;
    }

    saveCart([]);
    displayCart();
}

// Connect Clear Cart button
const clearButton = document.getElementById("clear-cart");

if (clearButton) {
    clearButton.addEventListener("click", clearCart);
}

// Update cart when page opens
updateCartCount();
displayCart();

// =====================================
// CHECKOUT PAGE
// =====================================

function displayCheckout() {
    const checkoutItems = document.getElementById("checkout-items");
    const checkoutTotal = document.getElementById("checkout-total");

    if (!checkoutItems || !checkoutTotal) return;

    const cart = getCart();

    checkoutItems.innerHTML = "";

    let total = 0;

    if (cart.length === 0) {
        checkoutItems.innerHTML = "<p>Your cart is empty. Please shop first.</p>";
        checkoutTotal.textContent = "0";
        return;
    }

    cart.forEach(item => {
        const subtotal = item.price * item.quantity;
        total += subtotal;

        checkoutItems.innerHTML += `
            <div class="checkout-product">
                <p><strong>${item.name}</strong></p>
                <p>Quantity: ${item.quantity}</p>
                <p>Subtotal: ₦${subtotal.toLocaleString()}</p>
            </div>
        `;
    });

    checkoutTotal.textContent = total.toLocaleString();
}

// Run checkout display
displayCheckout();

// =====================================
// PLACE DEMO ORDER
// =====================================

const checkoutForm = document.getElementById("checkout-form");

if (checkoutForm) {
    checkoutForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const cart = getCart();

        if (cart.length === 0) {
            alert("Your cart is empty. Please add products first.");
            return;
        }

        const customer = {
            name: document.getElementById("customer-name").value.trim(),
            email: document.getElementById("customer-email").value.trim(),
            phone: document.getElementById("customer-phone").value.trim(),
            address: document.getElementById("delivery-address").value.trim(),
            city: document.getElementById("delivery-city").value.trim(),
            state: document.getElementById("delivery-state").value.trim()
        };

        const total = cart.reduce((sum, item) => {
            return sum + (Number(item.price) * Number(item.quantity));
        }, 0);

        const order = {
            orderNumber: "BINGEL-" + Date.now(),
            customer: customer,
            products: cart,
            total: total,
            date: new Date().toLocaleString()
        };

        // Save demo order in browser
        let allOrders = JSON.parse(localStorage.getItem("bingelOrders")) || [];

order.id = Date.now();
order.date = new Date().toLocaleString();

allOrders.push(order);

localStorage.setItem("bingelOrders", JSON.stringify(allOrders));
localStorage.setItem("bingelLastOrder", JSON.stringify(order));

        // Empty shopping cart
        saveCart([]);
        updateCartCount();

        // Open confirmation page
        window.location.href = "confirmation.html";
    });
}

// =====================================
// DISPLAY ORDER CONFIRMATION
// =====================================

function displayConfirmation() {
    const orderNumber = document.getElementById("order-number");
    const details = document.getElementById("confirmation-details");

    if (!orderNumber || !details) return;

    const order = JSON.parse(localStorage.getItem("bingelLastOrder"));

    if (!order) {
        orderNumber.textContent = "No recent order found.";
        details.innerHTML = "<p>Please place an order first.</p>";
        return;
    }

    orderNumber.textContent = order.orderNumber;

    let productHTML = "";

    order.products.forEach(item => {
        productHTML += `
            <p>
                ${item.name} × ${item.quantity}
                <strong>₦${(item.price * item.quantity).toLocaleString()}</strong>
            </p>
        `;
    });

    details.innerHTML = `
        <h3>Order Summary</h3>
        ${productHTML}
        <hr>
        <p><strong>Total: ₦${order.total.toLocaleString()}</strong></p>
        <h3>Delivery Details</h3>
        <p>${order.customer.name}</p>
        <p>${order.customer.address}, ${order.customer.city}, ${order.customer.state}</p>
        <p>${order.customer.phone}</p>
        <p>${order.customer.email}</p>
        <p>Order date: ${order.date}</p>
    `;
}

displayConfirmation();

// =====================================
// SHOP PAGE: SEARCH, FILTER & SORT
// =====================================

const productSearch = document.getElementById("product-search");
const categoryFilter = document.getElementById("category-filter");
const priceSort = document.getElementById("price-sort");
const shopProducts = document.getElementById("shop-products");

function filterProducts() {
    if (!shopProducts) return;

    const searchText = productSearch.value.toLowerCase();
    const selectedCategory = categoryFilter.value;
    const sortValue = priceSort.value;

    const products = Array.from(
        shopProducts.querySelectorAll(".product-card")
    );

    // Filter products
    products.forEach(product => {
        const name = product.querySelector("h3").textContent.toLowerCase();
        const category = product.dataset.category;

        const matchesSearch = name.includes(searchText);
        const matchesCategory =
            selectedCategory === "all" ||
            category === selectedCategory;

        product.style.display =
            matchesSearch && matchesCategory ? "" : "none";
    });

    // Sort products by price
    const sortedProducts = [...products];

    if (sortValue === "low") {
        sortedProducts.sort((a, b) =>
            Number(a.querySelector(".add-btn").dataset.price) -
            Number(b.querySelector(".add-btn").dataset.price)
        );
    }

    if (sortValue === "high") {
        sortedProducts.sort((a, b) =>
            Number(b.querySelector(".add-btn").dataset.price) -
            Number(a.querySelector(".add-btn").dataset.price)
        );
    }

    sortedProducts.forEach(product => {
        shopProducts.appendChild(product);
    });
}

// Connect controls
if (productSearch && categoryFilter && priceSort) {
    productSearch.addEventListener("input", filterProducts);
    categoryFilter.addEventListener("change", filterProducts);
    priceSort.addEventListener("change", filterProducts);
}

// =====================================
// CONTACT FORM
// =====================================

const contactForm = document.getElementById("contact-form");

if (contactForm) {
    contactForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const name = document.getElementById("contact-name").value.trim();
        const email = document.getElementById("contact-email").value.trim();
        const subject = document.getElementById("contact-subject").value.trim();
        const message = document.getElementById("contact-message").value.trim();

        const status = document.getElementById("contact-status");

        if (!name || !email || !subject || !message) {
            status.textContent = "Please complete all fields.";
            return;
        }

        const newMessage = {
            name: name,
            email: email,
            subject: subject,
            message: message,
            date: new Date().toLocaleString()
        };

        let messages = JSON.parse(
            localStorage.getItem("bingelMessages") || "[]"
        );

        messages.push(newMessage);

        localStorage.setItem(
            "bingelMessages",
            JSON.stringify(messages)
        );

        status.textContent = "Message saved successfully! Thank you for contacting us.";

        contactForm.reset();
    });
}

/* ===================================
   BINGEL WISHLIST SYSTEM - FIXED
=================================== */

const WISHLIST_KEY = "bingelWishlist";

function getWishlist() {
    try {
        return JSON.parse(localStorage.getItem(WISHLIST_KEY)) || [];
    } catch {
        return [];
    }
}

function saveWishlist(items) {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(items));
}

// Add wishlist buttons to product cards
function setupWishlistButtons() {
    document.querySelectorAll(".product-card").forEach(card => {
        const productButton = card.querySelector(".add-btn[data-id]");

        if (!productButton || card.querySelector(".wishlist-btn")) return;

        const button = document.createElement("button");
        button.type = "button";
        button.className = "wishlist-btn";
        button.textContent = "♡ ADD TO WISHLIST";

        button.dataset.id = productButton.dataset.id;
        button.dataset.name = productButton.dataset.name;
        button.dataset.price = productButton.dataset.price;

        productButton.insertAdjacentElement("afterend", button);
    });
}

// Handle wishlist clicks
document.addEventListener("click", function(event) {
    const button = event.target.closest(".wishlist-btn");

    if (!button) return;

    const wishlist = getWishlist();
    const id = button.dataset.id;

    if (wishlist.some(item => item.id === id)) {
        alert("This product is already in your wishlist!");
        return;
    }

    wishlist.push({
        id: id,
        name: button.dataset.name,
        price: Number(button.dataset.price)
    });

    saveWishlist(wishlist);

    button.textContent = "♥ SAVED";
    alert("Product added to wishlist!");
});

// Display saved products
function displayWishlist() {
    const container = document.getElementById("wishlist-products");

    if (!container) return;

    const wishlist = getWishlist();
    container.innerHTML = "";

    if (wishlist.length === 0) {
        container.innerHTML = `
            <div class="empty-wishlist">
                <h2>Your wishlist is empty!</h2>
                <p>Explore our shop and save products you love.</p>
                <a href="shop.html">EXPLORE PRODUCTS</a>
            </div>
        `;
        return;
    }

    wishlist.forEach(item => {
        const card = document.createElement("div");
        card.className = "product-card wishlist-product-card";

        const name = document.createElement("h3");
        name.textContent = item.name;

        const price = document.createElement("p");
        price.textContent = "₦" + Number(item.price).toLocaleString();

        const addButton = document.createElement("button");
        addButton.textContent = "ADD TO CART";
        addButton.className = "wishlist-add-to-cart";

        addButton.addEventListener("click", function() {
            const cart = getCart();
            const existing = cart.find(product => product.id === item.id);

            if (existing) {
                existing.quantity += 1;
            } else {
                cart.push({
                    id: item.id,
                    name: item.name,
                    price: Number(item.price),
                    quantity: 1
                });
            }

            saveCart(cart);
            updateCartCount();
            alert("Product added to cart!");
        });

        const removeButton = document.createElement("button");
        removeButton.textContent = "REMOVE";
        removeButton.className = "wishlist-remove";

        removeButton.addEventListener("click", function() {
            const updated = getWishlist().filter(
                product => product.id !== item.id
            );

            saveWishlist(updated);
            displayWishlist();
        });

        card.append(name, price, addButton, removeButton);
        container.appendChild(card);
    });
}

// Initialise wishlist features
setupWishlistButtons();
displayWishlist();

// ===================================
// BINGEL CUSTOMER ACCOUNT SYSTEM
// ===================================

const ACCOUNT_KEY = "bingelCustomer";

function getCustomer() {
    try {
        return JSON.parse(localStorage.getItem(ACCOUNT_KEY));
    } catch {
        return null;
    }
}

// CUSTOMER REGISTRATION
const registerForm = document.getElementById("register-form");

if (registerForm) {
    registerForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const name = document.getElementById("register-name").value.trim();
        const email = document.getElementById("register-email").value.trim().toLowerCase();
        const password = document.getElementById("register-password").value;
        const confirmPassword = document.getElementById("confirm-password").value;

        if (password !== confirmPassword) {
            alert("Passwords do not match!");
            return;
        }

        if (getCustomer()) {
            alert("An account already exists in this browser.");
            return;
        }

        // Demo only: never store real passwords in localStorage.
        const customer = {
            name: name,
            email: email
        };

        localStorage.setItem(ACCOUNT_KEY, JSON.stringify(customer));

        // Demo sign-in state
        sessionStorage.setItem("bingelLoggedIn", "true");

        alert("Account created successfully!");

        window.location.href = "account.html";
    });
}

// CUSTOMER LOGIN
const loginForm = document.getElementById("login-form");

if (loginForm) {
    loginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const email = document.getElementById("login-email").value.trim().toLowerCase();
        const password = document.getElementById("login-password").value;

        const customer = getCustomer();

        if (!customer || customer.email !== email) {
            alert("No matching account found. Please create an account first.");
            return;
        }

        // Demo only: password verification requires a secure backend.
        if (password.length < 8) {
            alert("Please enter a valid password.");
            return;
        }

        sessionStorage.setItem("bingelLoggedIn", "true");

        alert("Welcome back, " + customer.name + "!");

        window.location.href = "account.html";
    });
}

// ===================================
// BINGEL CUSTOMER DASHBOARD
// ===================================

const dashboardName = document.getElementById("dashboard-name");

if (dashboardName) {
    const customer = getCustomer();
    const loggedIn = sessionStorage.getItem("bingelLoggedIn");

    if (!customer || loggedIn !== "true") {
        alert("Please sign in to access your account.");
        window.location.href = "login.html";
    } else {
        dashboardName.textContent = customer.name;

        document.getElementById("profile-name").textContent =
            customer.name;

        document.getElementById("profile-email").textContent =
            customer.email;
    }
}

// LOG OUT
const logoutButton = document.getElementById("logout-button");

if (logoutButton) {
    logoutButton.addEventListener("click", function() {
        sessionStorage.removeItem("bingelLoggedIn");

        alert("You have been logged out.");

        window.location.href = "login.html";
    });
}

// ===================================
// BINGEL FAQ ACCORDION
// ===================================

document.querySelectorAll(".faq-question").forEach(question => {

    question.addEventListener("click", function() {

        const answer = this.nextElementSibling;
        const symbol = this.querySelector("span");
        const isOpen = answer.classList.contains("active");

        // Close all FAQ answers
        document.querySelectorAll(".faq-answer").forEach(item => {
            item.classList.remove("active");
        });

        document.querySelectorAll(".faq-question span").forEach(item => {
            item.textContent = "+";
        });

        // Open selected answer
        if (!isOpen) {
            answer.classList.add("active");
            symbol.textContent = "−";
        }

    });

});

// ===================================
// BINGEL PRODUCT DETAILS SYSTEM
// ===================================


const bingelProducts = {
    "1": {
        name: "Performance Training Tee",
        price: 10000,
        image: "assets/images/tee.jpg",
        description: "A comfortable training T-shirt designed for everyday workouts, movement and athletic performance."
    },

    "2": {
        name: "Elite Training Tracksuit",
        price: 20000,
        image: "assets/images/tracksuit.jpg",
        description: "A versatile tracksuit designed for training sessions, warm-ups and everyday sportswear."
    },

    "3": {
        name: "Active Sports Shorts",
        price: 5000,
        image: "assets/images/shorts.jpg",
        description: "Lightweight sports shorts designed to support comfortable movement during exercise."
    },

    "4": {
        name: "Velocity Running Shoes",
        price: 15000,
        image: "assets/images/shoes.jpg",
        description: "Athletic footwear designed for running, training and everyday active use."
    }
};

// ===================================
// DISPLAY PRODUCT IMAGES ON CARDS
// ===================================

const productImages = {
    "1": "assets/images/tee.jpg",
    "2": "assets/images/tracksuit.jpg",
    "3": "assets/images/shorts.jpg",
    "4": "assets/images/shoes.jpg"
};

document.querySelectorAll(".product-card").forEach(card => {
    const addButton = card.querySelector(".add-btn[data-id]");

    if (!addButton) return;

    const productId = addButton.dataset.id;
    const imagePath = productImages[productId];

    if (!imagePath || card.querySelector(".product-image")) return;

    const image = document.createElement("img");

    image.src = imagePath;
    image.alt = addButton.dataset.name;
    image.className = "product-image";

    card.insertBefore(image, card.firstChild);

});

document.querySelectorAll(".product-card").forEach(card => {
    const addButton = card.querySelector(".add-btn[data-id]");

    if (!addButton || card.querySelector(".view-details-btn")) return;

    const detailsButton = document.createElement("button");

    detailsButton.type = "button";
    detailsButton.className = "view-details-btn";
    detailsButton.textContent = "VIEW DETAILS";

    detailsButton.addEventListener("click", function() {
        window.location.href =
            "product.html?id=" + encodeURIComponent(addButton.dataset.id);
    });

    addButton.insertAdjacentElement("beforebegin", detailsButton);
});

// Load selected product details
const detailName = document.getElementById("detail-name");

if (detailName) {
    const params = new URLSearchParams(window.location.search);
    const productId = params.get("id");
    const product = bingelProducts[productId];

    if (!product) {
        alert("Product not found!");
        window.location.href = "shop.html";
    } else {
        document.getElementById("detail-name").textContent = product.name;

        document.getElementById("detail-price").textContent =
            "₦" + product.price.toLocaleString();

        document.getElementById("detail-description").textContent =
            product.description;

        // Hide the placeholder image until real product images are connected
        const detailImage = document.getElementById("detail-image");

        detailImage.src = product.image;
        detailImage.style.display = "block";

        // ADD TO CART
        document.getElementById("detail-add-cart").addEventListener("click", function() {
            const cart = getCart();
            const existing = cart.find(item => item.id === productId);

            if (existing) {
                existing.quantity += 1;
            } else {
                cart.push({
                    id: productId,
                    name: product.name,
                    price: product.price,
                    quantity: 1
                });
            }

            saveCart(cart);
            updateCartCount();

            alert("Product added to your cart!");
        });

        // ADD TO WISHLIST
        const wishlistButton = document.getElementById("detail-wishlist");

        function updateDetailWishlistButton() {
            const saved = getWishlist().some(item => item.id === productId);
            wishlistButton.textContent = saved
                ? "♥ SAVED"
                : "♡ ADD TO WISHLIST";
        }

        updateDetailWishlistButton();

        wishlistButton.addEventListener("click", function() {
            const wishlist = getWishlist();

            if (wishlist.some(item => item.id === productId)) {
                alert("This product is already in your wishlist!");
                return;
            }

            wishlist.push({
                id: productId,
                name: product.name,
                price: product.price
            });

            saveWishlist(wishlist);
            updateDetailWishlistButton();

            alert("Product added to your wishlist!");
        });
    }
}

// HOMEPAGE CATEGORY LINK FILTER
document.addEventListener("DOMContentLoaded", function () {
    const params = new URLSearchParams(window.location.search);
    const selectedCategory = params.get("category");

    if (!selectedCategory) return;

    const categorySelect = [...document.querySelectorAll("select")]
        .find(select =>
            [...select.options].some(option =>
                option.value.toLowerCase() === selectedCategory.toLowerCase()
            )
        );

    if (categorySelect) {
        categorySelect.value = selectedCategory;
        categorySelect.dispatchEvent(new Event("change", {
            bubbles: true
        }));
    }
});


// ===============================
// ADMIN DASHBOARD
// ===============================

const adminOrderList = document.getElementById("admin-order-list");

if (adminOrderList) {
    const allOrders = JSON.parse(
        localStorage.getItem("bingelOrders")
    ) || [];

    const totalRevenue = allOrders.reduce(
        (sum, order) => sum + Number(order.total || 0), 0
    );

    document.getElementById("admin-orders").textContent =
        allOrders.length;

    document.getElementById("admin-revenue").textContent =
        "₦" + totalRevenue.toLocaleString();

    if (allOrders.length === 0) {
        adminOrderList.innerHTML = "<p>No orders found yet.</p>";
    } else {
        adminOrderList.innerHTML = allOrders
            .slice()
            .reverse()
            .map(order => `
                <div class="admin-order">
                    <h3>Order #${order.id || "N/A"}</h3>
                    <p><strong>Customer:</strong> ${order.name || "Customer"}</p>
                    <p><strong>Email:</strong> ${order.email || "Not provided"}</p>
                    <p><strong>Phone:</strong> ${order.phone || "Not provided"}</p>
                    <p><strong>Address:</strong> ${order.address || "Not provided"}</p>
                    <p><strong>Date:</strong> ${order.date || "Not recorded"}</p>
                    <p><strong>Total:</strong> ₦${Number(order.total || 0).toLocaleString()}</p>

<p>
    <strong>Status:</strong>
    <select class="order-status" data-order-id="${order.id}">
        <option value="Pending" ${order.status === "Pending" ? "selected" : ""}>Pending</option>
        <option value="Processing" ${order.status === "Processing" ? "selected" : ""}>Processing</option>
        <option value="Completed" ${order.status === "Completed" ? "selected" : ""}>Completed</option>
    </select>
</p>
<button class="delete-order" data-order-id="${order.id}">
    DELETE ORDER
</button>
                </div>
            `).join("");
    }
}

// ===============================
// ADMIN PRODUCT MANAGEMENT
// ===============================

const adminProductForm = document.getElementById("admin-product-form");

if (adminProductForm) {
    adminProductForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const name = document.getElementById("new-product-name").value.trim();
        const price = Number(document.getElementById("new-product-price").value);
        const category = document.getElementById("new-product-category").value;
        const image = document.getElementById("new-product-image").value.trim();

        if (!name || price <= 0 || !category || !image) {
            alert("Please enter valid product details.");
            return;
        }

        const products = JSON.parse(
            localStorage.getItem("bingelCustomProducts")
        ) || [];

        const newProduct = {
            id: "custom-" + Date.now(),
            name: name,
            price: price,
            category: category,
            image: "assets/images/" + image
        };

        products.push(newProduct);

        localStorage.setItem(
            "bingelCustomProducts",
            JSON.stringify(products)
        );

        document.getElementById("admin-product-message").textContent =
            "Product added successfully!";

        adminProductForm.reset();
    });
}

 // ===============================
 // DISPLAY ADMIN PRODUCTS IN SHOP
 // ===============================

const firstProduct = document.querySelector(".product-card");

if (firstProduct) {
    const productGrid = firstProduct.parentElement;

    const customProducts = JSON.parse(
        localStorage.getItem("bingelCustomProducts")
    ) || [];

    customProducts.forEach(product => {
        const card = document.createElement("div");
        card.className = "product-card";
        card.dataset.category = product.category;

        const image = document.createElement("img");
        image.src = product.image;
        image.alt = product.name;
        image.className = "product-image";

        const heading = document.createElement("h3");
        heading.textContent = product.name;

        const price = document.createElement("p");
        price.textContent = "₦" + Number(product.price).toLocaleString();

        const button = document.createElement("button");
        button.className = "add-btn";
        button.dataset.id = product.id;
        button.dataset.name = product.name;
        button.dataset.price = product.price;
        button.textContent = "ADD TO CART";

        card.append(image, heading, price, button);
        productGrid.appendChild(card);
    });
}

// ===============================
// UPDATE ORDER STATUS
// ===============================

document.addEventListener("change", function(event) {
    if (event.target.classList.contains("order-status")) {

        const orderId = event.target.dataset.orderId;

        const allOrders = JSON.parse(
            localStorage.getItem("bingelOrders")
        ) || [];

        const order = allOrders.find(
            item => String(item.id) === String(orderId)
        );

        if (order) {
            order.status = event.target.value;

            localStorage.setItem(
                "bingelOrders",
                JSON.stringify(allOrders)
            );

            alert("Order status updated successfully!");
        }
    }
});
// DELETE ORDER
document.addEventListener("click", function(event) {
    if (event.target.classList.contains("delete-order")) {
        const orderId = event.target.dataset.orderId;

        if (!confirm("Are you sure you want to delete this order?")) return;

        let orders = JSON.parse(localStorage.getItem("bingelOrders")) || [];

        orders = orders.filter(
            order => String(order.id) !== String(orderId)
        );

        localStorage.setItem("bingelOrders", JSON.stringify(orders));

        location.reload();
    }
});

// ADMIN: DISPLAY AND MANAGE PRODUCTS
function displayAdminProducts() {
    const productList = document.getElementById("admin-product-list");

    if (!productList) return;

    const products = JSON.parse(localStorage.getItem("bingelCustomProducts")) || [];

    if (products.length === 0) {
        productList.innerHTML = "<p>No custom products added yet.</p>";
        return;
    }

    productList.innerHTML = products.map(product => `
        <div class="admin-order">
            <img src="${product.image}" alt="${product.name}" 
     style="width:120px;height:120px;object-fit:cover;border-radius:8px;">
<h3>${product.name}</h3>
            <p>Price: ₦${Number(product.price).toLocaleString()}</p>
            <p>Category: ${product.category}</p>
            <button onclick="editAdminProduct('${product.id}')">EDIT</button>
            <button onclick="deleteAdminProduct('${product.id}')">DELETE</button>
        </div>
    `).join("");
}

function deleteAdminProduct(id) {
    if (!confirm("Delete this product?")) return;

    let products = JSON.parse(localStorage.getItem("bingelCustomProducts")) || [];
    products = products.filter(product => String(product.id) !== String(id));

    localStorage.setItem("bingelCustomProducts", JSON.stringify(products));
    displayAdminProducts();
}

function editAdminProduct(id) {
    let products = JSON.parse(localStorage.getItem("bingelCustomProducts")) || [];
    const product = products.find(item => String(item.id) === String(id));

    if (!product) return;

    const name = prompt("Enter new product name:", product.name);
    if (name === null || !name.trim()) return;

    const price = prompt("Enter new product price:", product.price);
    if (price === null || isNaN(price) || Number(price) <= 0) return;

    product.name = name.trim();
    product.price = Number(price);

    localStorage.setItem("bingelCustomProducts", JSON.stringify(products));
    displayAdminProducts();
}

displayAdminProducts();
