// ===================== YEAR FOOTER FIX =====================
const yearElement = document.getElementById("currentYear");
if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}

// ===================== GLOBAL VARIABLES =====================
let history = [];

const historyList = document.getElementById("historyList");
const emptyMessage = document.getElementById("emptyMessage");
const statsSection = document.getElementById("statisticsSection");
const codeInput = document.getElementById("codeInput");
const explanationOutput = document.getElementById("explanationOutput");
const languageSelect = document.getElementById("language");

// ===================== CHART SETUP =====================
if (document.getElementById("chart")) {
    var chart = echarts.init(document.getElementById("chart"));
    chart.setOption({
        series: [{ type: "pie", radius: ["40%", "70%"], data: [] }]
    });
}

// ===================== EXPLAIN BUTTON =====================
if (document.getElementById("explainBtn")) {
    document.getElementById("explainBtn").addEventListener("click", generateExplanation);
}

async function generateExplanation() {
    const code = codeInput.value.trim();
    const langKey = languageSelect.value;
    const langName = languageSelect.options[languageSelect.selectedIndex].text;

    if (!code) {
        explanationOutput.innerHTML = `<span class="text-danger">Please enter code first.</span>`;
        return;
    }

    explanationOutput.innerHTML =
        `<div class="text-center"><i class="fas fa-spinner fa-spin"></i> Generating...</div>`;

    try {
        const res = await fetch("/api/explain", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ code })
        });

        const data = await res.json();
        const output = data.explanation || "No explanation generated.";

        explanationOutput.textContent = output;

        history.unshift({
            language: langName,
            code: code.slice(0, 120) + (code.length > 120 ? "..." : ""),
            explanation: output
        });

        renderHistory();
        updateStats();
        codeInput.value = "";

    } catch (err) {
        explanationOutput.innerHTML = `<span class='text-danger'>Error generating explanation.</span>`;
    }
}

// ===================== RENDER HISTORY =====================
function renderHistory() {
    if (!historyList) return;

    historyList.innerHTML = "";

    if (history.length === 0) {
        historyList.appendChild(emptyMessage);
        statsSection.style.display = "none";
        return;
    }

    emptyMessage.style.display = "none";

    history.forEach(item => {
        const div = document.createElement("div");
        div.className = "history-item";

        div.innerHTML = `
            <strong>${item.language}</strong>
            <pre class="text-secondary">${item.code}</pre>
            <p>${item.explanation}</p>
        `;

        historyList.appendChild(div);
    });

    statsSection.style.display = "block";
}

// ===================== UPDATE CHART =====================
function updateStats() {
    if (!chart) return;

    const count = {};

    history.forEach(h => {
        count[h.language] = (count[h.language] || 0) + 1;
    });

    const data = Object.keys(count).map(key => ({
        name: key,
        value: count[key]
    }));

    chart.setOption({ series: [{ data }] });
    chart.resize();
}


// ===================== TAB SWITCHING =====================
document.getElementById("switchToSignup")?.addEventListener("click", (e) => {
    e.preventDefault();
    new bootstrap.Tab(document.getElementById("signupTab")).show();
});

document.getElementById("switchToLogin")?.addEventListener("click", (e) => {
    e.preventDefault();
    new bootstrap.Tab(document.getElementById("loginTab")).show();
});


// ===================== SIGNUP BUTTON =====================
document.getElementById("signupButton")?.addEventListener("click", async () => {
    const name = document.getElementById("signupName").value;
    const email = document.getElementById("signupEmail").value;
    const password = document.getElementById("signupPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (!name || !email || !password) {
        alert("All fields are required");
        return;
    }

    if (password !== confirmPassword) {
        alert("Passwords do not match");
        return;
    }

    try {
        const res = await fetch("/api/auth/signup", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, password })
        });

        const data = await res.json();

        if (data.success) {
            alert("Account created successfully!");
            new bootstrap.Tab(document.getElementById("loginTab")).show();
        } else {
            alert(data.message || "Signup failed");
        }

    } catch (err) {
        alert("Signup error: " + err.message);
    }
});


// ===================== LOGIN BUTTON =====================
document.getElementById("loginButton")?.addEventListener("click", async () => {
    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    if (!email || !password) {
        alert("Please enter email and password");
        return;
    }

    try {
        const res = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (data.success) {
            alert("Login successful!");
            window.location.href = "/index.html";
        } else {
            alert(data.message || "Invalid email or password");
        }

    } catch (err) {
        alert("Login error: " + err.message);
    }
});
