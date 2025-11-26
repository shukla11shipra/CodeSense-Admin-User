document.getElementById("adminLoginBtn")?.addEventListener("click", async () => {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const adminSecretKey = document.getElementById("adminKey").value;

    if (!email || !password || !adminSecretKey) {
        return alert("Please fill all fields");
    }

    const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, adminSecretKey })
    });

    const data = await res.json();

    if (!data.success) {
        return alert(data.message || "Admin login failed");
    }

    localStorage.setItem("adminToken", data.token);
    window.location.href = "admin-dashboard.html";
});
