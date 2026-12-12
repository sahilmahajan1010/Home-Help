<<<<<<< HEAD

const $ = id => document.getElementById(id);

const read = key => JSON.parse(localStorage.getItem(key) || "[]");
const write = (key, data) =>
  localStorage.setItem(key, JSON.stringify(data));

let currentUser = JSON.parse(
  localStorage.getItem("currentUser") || "null"
);

const helpers = [
  { name: "Priya", service: "Cleaning", rating: "4.8", price: 200 },
  { name: "Sunita", service: "Cooking", rating: "4.9", price: 250 },
  { name: "Neha", service: "Laundry", rating: "4.7", price: 180 },
  { name: "Anita", service: "Dishwashing", rating: "4.8", price: 150 },
  { name: "Pooja", service: "Cleaning", rating: "4.6", price: 200 },
  { name: "Rani", service: "Cooking", rating: "4.9", price: 250 }
];

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&#39;"
  })[char]);
}

function renderHelpers(list = helpers) {
  $("helperGrid").innerHTML = "";

  $("helper").innerHTML =
    '<option value="">Select Helper</option>';

  list.forEach(h => {
    const card = document.createElement("div");
    card.className = "helper-card";

    card.innerHTML = `
      <div style="font-size:40px">👩‍🍳</div>
      <h3>${escapeHTML(h.name)}</h3>
      <p>Service: ${escapeHTML(h.service)}</p>
      <p>⭐ ${h.rating} | ₹${h.price}/hour (demo)</p>
      <button onclick="selectHelper('${h.name}')">Book Helper</button>
    `;

    $("helperGrid").appendChild(card);

    const option = document.createElement("option");
    option.value = h.name;
    option.textContent = h.name + " - " + h.service;
    $("helper").appendChild(option);
  });
}

function filterHelpers() {
  const query = $("helperSearch").value.toLowerCase();
  const category = $("helperFilter").value;

  const filtered = helpers.filter(h =>
    h.name.toLowerCase().includes(query) &&
    (!category || h.service === category)
  );

  renderHelpers(filtered);
}

function selectHelper(name) {
  $("helper").value = name;
  const h = helpers.find(x => x.name === name);
  if (h) {
    $("service").value = h.service;
    updatePrice();
  }
  $("booking").scrollIntoView({ behavior: "smooth" });
}

function updatePrice() {
  const helper = helpers.find(h => h.name === $("helper").value);
  const hours = Number($("duration").value);
  $("price").textContent =
    "₹" + (helper ? helper.price * hours : 400);
}

$("helper").addEventListener("change", updatePrice);
$("duration").addEventListener("change", updatePrice);

function showAuth() {
  $("authModal").hidden = false;
}

function closeAuth() {
  $("authModal").hidden = true;
}

function switchAuth(type) {
  $("registerForm").hidden = type !== "register";
  $("loginForm").hidden = type !== "login";
  $("authMessage").textContent = "";
}

$("registerForm").addEventListener("submit", e => {
  e.preventDefault();

  const users = read("users");
  const email = $("regEmail").value.trim().toLowerCase();

  if (users.some(u => u.email === email)) {
    $("authMessage").textContent = "Email already registered.";
    return;
  }

  users.push({
    name: $("regName").value.trim(),
    email,
    password: $("regPassword").value,
    role: $("role").value
  });

  write("users", users);
  $("authMessage").textContent = "Registration successful! Please login.";
  $("registerForm").reset();
  switchAuth("login");
});

$("loginForm").addEventListener("submit", e => {
  e.preventDefault();

  const email = $("loginEmail").value.trim().toLowerCase();
  const password = $("loginPassword").value;

  let user;

  if (email === "admin@homehelp.test" && password === "admin123") {
    user = { name: "Admin", email, role: "admin" };
  } else {
    user = read("users").find(
      u => u.email === email && u.password === password
    );
  }

  if (!user) {
    $("authMessage").textContent = "Invalid login details.";
    return;
  }

  currentUser = user;
  localStorage.setItem("currentUser", JSON.stringify(user));
  closeAuth();
  renderDashboard();
  alert("Welcome " + user.name);
});

$("bookingForm").addEventListener("submit", e => {
  e.preventDefault();

  if (!currentUser || currentUser.role !== "customer") {
    alert("Please login with a customer account first.");
    showAuth();
    return;
  }

  const date = $("date").value;
  const time = $("time").value;
  const today = new Date();
  const selected = new Date(date + "T" + time);

  if (selected <= today) {
    alert("Please choose a future date and time.");
    return;
  }

  const selectedHelper = helpers.find(
    h => h.name === $("helper").value
  );

  if (!selectedHelper) {
    alert("Please select a helper.");
    return;
  }

  const hours = Number($("duration").value);

  const booking = {
    id: Date.now(),
    customerEmail: currentUser.email,
    customerName: $("customerName").value.trim(),
    phone: $("customerPhone").value.trim(),
    service: $("service").value,
    helper: selectedHelper.name,
    date,
    time,
    duration: hours,
    price: selectedHelper.price * hours,
    address: $("address").value.trim(),
    status: "Pending",
    payment: "Not paid - Demo"
  };

  const bookings = read("bookings");
  bookings.push(booking);
  write("bookings", bookings);

  showBookingSuccess(booking);
  $("bookingForm").reset();
  updatePrice();
  renderDashboard();
});

function showBookingSuccess(booking) {
  $("bookingSuccessDetails").innerHTML = `
    <p><span>Service</span><strong>${escapeHTML(booking.service)}</strong></p>
    <p><span>Helper</span><strong>${escapeHTML(booking.helper)}</strong></p>
    <p><span>Date & Time</span><strong>${escapeHTML(booking.date)} at ${escapeHTML(booking.time)}</strong></p>
    <p><span>Estimated Price</span><strong>₹${booking.price}</strong></p>
  `;
  $("bookingSuccessModal").hidden = false;
}

function closeBookingSuccess() {
  $("bookingSuccessModal").hidden = true;
}

function viewBookings() {
  closeBookingSuccess();
  $("dashboard").scrollIntoView({ behavior: "smooth" });
}

function cancelBooking(id) {
  const bookings = read("bookings");

  const booking = bookings.find(b => b.id === id);

  if (!booking || booking.customerEmail !== currentUser.email ||
      booking.status !== "Pending") return;

  booking.status = "Cancelled";
  write("bookings", bookings);
  renderDashboard();
}

function updateBooking(id, status) {
  const bookings = read("bookings");

  const booking = bookings.find(b => b.id === id);

  if (!booking || currentUser?.role !== "helper" ||
      booking.helper.toLowerCase() !== currentUser.name.toLowerCase() ||
      booking.status !== "Pending") return;

  booking.status = status;
  write("bookings", bookings);
  renderDashboard();
}

function renderDashboard() {
  const bookings = read("bookings");
  const list = $("bookingList");
  list.innerHTML = "";

  if (!currentUser) {
    $("userInfo").textContent =
      "Please login to view your dashboard.";
    $("adminPanel").hidden = true;
    return;
  }

  $("userInfo").textContent =
    "Logged in as: " + currentUser.name + " (" + currentUser.role + ")";

  let visible = [];

  if (currentUser.role === "customer") {
    visible = bookings.filter(
      b => b.customerEmail === currentUser.email
    );
  } else if (currentUser.role === "helper") {
    visible = bookings.filter(
      b => b.helper.toLowerCase() === currentUser.name.toLowerCase()
    );
  }

  visible.forEach(b => {
    const item = document.createElement("div");
    item.className = "booking-item";

    item.innerHTML = `
      <h3>${escapeHTML(b.service)} Booking</h3>
      <p>Customer: ${escapeHTML(b.customerName)}</p>
      <p>Helper: ${escapeHTML(b.helper)}</p>
      <p>Date: ${escapeHTML(b.date)} | Time: ${escapeHTML(b.time)}</p>
      <p>Duration: ${b.duration} hours</p>
      <p>Estimated price: ₹${b.price} (demo)</p>
      <p>Status: <b>${escapeHTML(b.status)}</b></p>
      <p>Payment: ${escapeHTML(b.payment)}</p>
    `;

    if (currentUser.role === "customer" &&
        b.status === "Pending") {
      const btn = document.createElement("button");
      btn.className = "danger";
      btn.textContent = "Cancel Booking";
      btn.onclick = () => cancelBooking(b.id);
      item.appendChild(btn);
    }

    if (currentUser.role === "helper" &&
        b.status === "Pending") {
      const accept = document.createElement("button");
      accept.className = "accept";
      accept.textContent = "Accept";
      accept.onclick = () => updateBooking(b.id, "Accepted");

      const decline = document.createElement("button");
      decline.className = "danger";
      decline.textContent = "Decline";
      decline.onclick = () => updateBooking(b.id, "Declined");

      item.append(accept, decline);
    }

    list.appendChild(item);
  });

  if (visible.length === 0 && currentUser.role !== "admin") {
    list.textContent = "No bookings found.";
  }

  $("adminPanel").hidden = currentUser.role !== "admin";

  if (currentUser.role === "admin") {
    $("totalUsers").textContent = read("users").length;
    $("totalBookings").textContent = bookings.length;
    $("pendingBookings").textContent =
      bookings.filter(b => b.status === "Pending").length;

    const adminList = $("adminBookings");
    adminList.innerHTML = "";

    bookings.forEach(b => {
      const item = document.createElement("div");
      item.className = "booking-item";
      item.textContent =
        `${b.customerName} | ${b.service} | ${b.date} | ${b.status}`;
      adminList.appendChild(item);
    });
  }
}

function logout() {
  currentUser = null;
  localStorage.removeItem("currentUser");
  renderDashboard();
  alert("Logged out successfully.");
}

renderHelpers();
renderDashboard();
=======

const $ = id => document.getElementById(id);

const read = key => JSON.parse(localStorage.getItem(key) || "[]");
const write = (key, data) =>
  localStorage.setItem(key, JSON.stringify(data));

let currentUser = JSON.parse(
  localStorage.getItem("currentUser") || "null"
);

const helpers = [
  { name: "Priya", service: "Cleaning", rating: "4.8", price: 200 },
  { name: "Sunita", service: "Cooking", rating: "4.9", price: 250 },
  { name: "Neha", service: "Laundry", rating: "4.7", price: 180 },
  { name: "Anita", service: "Dishwashing", rating: "4.8", price: 150 },
  { name: "Pooja", service: "Cleaning", rating: "4.6", price: 200 },
  { name: "Rani", service: "Cooking", rating: "4.9", price: 250 }
];

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&#39;"
  })[char]);
}

function renderHelpers(list = helpers) {
  $("helperGrid").innerHTML = "";

  $("helper").innerHTML =
    '<option value="">Select Helper</option>';

  list.forEach(h => {
    const card = document.createElement("div");
    card.className = "helper-card";

    card.innerHTML = `
      <div style="font-size:40px">👩‍🍳</div>
      <h3>${escapeHTML(h.name)}</h3>
      <p>Service: ${escapeHTML(h.service)}</p>
      <p>⭐ ${h.rating} | ₹${h.price}/hour (demo)</p>
      <button onclick="selectHelper('${h.name}')">Book Helper</button>
    `;

    $("helperGrid").appendChild(card);

    const option = document.createElement("option");
    option.value = h.name;
    option.textContent = h.name + " - " + h.service;
    $("helper").appendChild(option);
  });
}

function filterHelpers() {
  const query = $("helperSearch").value.toLowerCase();
  const category = $("helperFilter").value;

  const filtered = helpers.filter(h =>
    h.name.toLowerCase().includes(query) &&
    (!category || h.service === category)
  );

  renderHelpers(filtered);
}

function selectHelper(name) {
  $("helper").value = name;
  const h = helpers.find(x => x.name === name);
  if (h) {
    $("service").value = h.service;
    updatePrice();
  }
  $("booking").scrollIntoView({ behavior: "smooth" });
}

function updatePrice() {
  const helper = helpers.find(h => h.name === $("helper").value);
  const hours = Number($("duration").value);
  $("price").textContent =
    "₹" + (helper ? helper.price * hours : 400);
}

$("helper").addEventListener("change", updatePrice);
$("duration").addEventListener("change", updatePrice);

function showAuth() {
  $("authModal").hidden = false;
}

function closeAuth() {
  $("authModal").hidden = true;
}

function switchAuth(type) {
  $("registerForm").hidden = type !== "register";
  $("loginForm").hidden = type !== "login";
  $("authMessage").textContent = "";
}

$("registerForm").addEventListener("submit", e => {
  e.preventDefault();

  const users = read("users");
  const email = $("regEmail").value.trim().toLowerCase();

  if (users.some(u => u.email === email)) {
    $("authMessage").textContent = "Email already registered.";
    return;
  }

  users.push({
    name: $("regName").value.trim(),
    email,
    password: $("regPassword").value,
    role: $("role").value
  });

  write("users", users);
  $("authMessage").textContent = "Registration successful! Please login.";
  $("registerForm").reset();
  switchAuth("login");
});

$("loginForm").addEventListener("submit", e => {
  e.preventDefault();

  const email = $("loginEmail").value.trim().toLowerCase();
  const password = $("loginPassword").value;

  let user;

  if (email === "admin@homehelp.test" && password === "admin123") {
    user = { name: "Admin", email, role: "admin" };
  } else {
    user = read("users").find(
      u => u.email === email && u.password === password
    );
  }

  if (!user) {
    $("authMessage").textContent = "Invalid login details.";
    return;
  }

  currentUser = user;
  localStorage.setItem("currentUser", JSON.stringify(user));
  closeAuth();
  renderDashboard();
  alert("Welcome " + user.name);
});

$("bookingForm").addEventListener("submit", e => {
  e.preventDefault();

  if (!currentUser || currentUser.role !== "customer") {
    alert("Please login with a customer account first.");
    showAuth();
    return;
  }

  const date = $("date").value;
  const time = $("time").value;
  const today = new Date();
  const selected = new Date(date + "T" + time);

  if (selected <= today) {
    alert("Please choose a future date and time.");
    return;
  }

  const selectedHelper = helpers.find(
    h => h.name === $("helper").value
  );

  if (!selectedHelper) {
    alert("Please select a helper.");
    return;
  }

  const hours = Number($("duration").value);

  const booking = {
    id: Date.now(),
    customerEmail: currentUser.email,
    customerName: $("customerName").value.trim(),
    phone: $("customerPhone").value.trim(),
    service: $("service").value,
    helper: selectedHelper.name,
    date,
    time,
    duration: hours,
    price: selectedHelper.price * hours,
    address: $("address").value.trim(),
    status: "Pending",
    payment: "Not paid - Demo"
  };

  const bookings = read("bookings");
  bookings.push(booking);
  write("bookings", bookings);

  alert("Your demo booking has been created!");
  $("bookingForm").reset();
  updatePrice();
  renderDashboard();
});

function cancelBooking(id) {
  const bookings = read("bookings");

  const booking = bookings.find(b => b.id === id);

  if (!booking || booking.customerEmail !== currentUser.email ||
      booking.status !== "Pending") return;

  booking.status = "Cancelled";
  write("bookings", bookings);
  renderDashboard();
}

function updateBooking(id, status) {
  const bookings = read("bookings");

  const booking = bookings.find(b => b.id === id);

  if (!booking || currentUser?.role !== "helper" ||
      booking.helper.toLowerCase() !== currentUser.name.toLowerCase() ||
      booking.status !== "Pending") return;

  booking.status = status;
  write("bookings", bookings);
  renderDashboard();
}

function renderDashboard() {
  const bookings = read("bookings");
  const list = $("bookingList");
  list.innerHTML = "";

  if (!currentUser) {
    $("userInfo").textContent =
      "Please login to view your dashboard.";
    $("adminPanel").hidden = true;
    return;
  }

  $("userInfo").textContent =
    "Logged in as: " + currentUser.name + " (" + currentUser.role + ")";

  let visible = [];

  if (currentUser.role === "customer") {
    visible = bookings.filter(
      b => b.customerEmail === currentUser.email
    );
  } else if (currentUser.role === "helper") {
    visible = bookings.filter(
      b => b.helper.toLowerCase() === currentUser.name.toLowerCase()
    );
  }

  visible.forEach(b => {
    const item = document.createElement("div");
    item.className = "booking-item";

    item.innerHTML = `
      <h3>${escapeHTML(b.service)} Booking</h3>
      <p>Customer: ${escapeHTML(b.customerName)}</p>
      <p>Helper: ${escapeHTML(b.helper)}</p>
      <p>Date: ${escapeHTML(b.date)} | Time: ${escapeHTML(b.time)}</p>
      <p>Duration: ${b.duration} hours</p>
      <p>Estimated price: ₹${b.price} (demo)</p>
      <p>Status: <b>${escapeHTML(b.status)}</b></p>
      <p>Payment: ${escapeHTML(b.payment)}</p>
    `;

    if (currentUser.role === "customer" &&
        b.status === "Pending") {
      const btn = document.createElement("button");
      btn.className = "danger";
      btn.textContent = "Cancel Booking";
      btn.onclick = () => cancelBooking(b.id);
      item.appendChild(btn);
    }

    if (currentUser.role === "helper" &&
        b.status === "Pending") {
      const accept = document.createElement("button");
      accept.className = "accept";
      accept.textContent = "Accept";
      accept.onclick = () => updateBooking(b.id, "Accepted");

      const decline = document.createElement("button");
      decline.className = "danger";
      decline.textContent = "Decline";
      decline.onclick = () => updateBooking(b.id, "Declined");

      item.append(accept, decline);
    }

    list.appendChild(item);
  });

  if (visible.length === 0 && currentUser.role !== "admin") {
    list.textContent = "No bookings found.";
  }

  $("adminPanel").hidden = currentUser.role !== "admin";

  if (currentUser.role === "admin") {
    $("totalUsers").textContent = read("users").length;
    $("totalBookings").textContent = bookings.length;
    $("pendingBookings").textContent =
      bookings.filter(b => b.status === "Pending").length;

    const adminList = $("adminBookings");
    adminList.innerHTML = "";

    bookings.forEach(b => {
      const item = document.createElement("div");
      item.className = "booking-item";
      item.textContent =
        `${b.customerName} | ${b.service} | ${b.date} | ${b.status}`;
      adminList.appendChild(item);
    });
  }
}

function logout() {
  currentUser = null;
  localStorage.removeItem("currentUser");
  renderDashboard();
  alert("Logged out successfully.");
}

renderHelpers();
renderDashboard();
>>>>>>> 310ff63dd4d5e4449e16336fefc8e787c3a9f747
