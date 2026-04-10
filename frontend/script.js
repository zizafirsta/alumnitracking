console.log("SCRIPT LOADED");

const BASE_URL = "http://localhost:3000";

let isLoading = false;
let lastCall = 0;

// ================= HELPER =================
function getStatusClass(status) {
  if (status === "Highly Verified") return "status high";
  if (status === "Identified") return "status ok";
  if (status === "Need Verification") return "status warn";
  return "status low";
}

// ================= TRACK =================
async function track() {
  const now = Date.now();

  // debounce
  if (now - lastCall < 500) return;
  lastCall = now;

  if (isLoading) return;
  isLoading = true;

  const name = document.getElementById("nameInput").value.trim();
  const container = document.getElementById("result");

  if (!name) {
    alert("Masukkan nama terlebih dahulu");
    isLoading = false;
    return;
  }

  container.innerHTML = "<p class='loading'>🔍 Mencari data...</p>";

  try {
    const res = await fetch(`${BASE_URL}/track`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ name })
    });

    const data = await res.json();

    // NOT FOUND
    if (res.status === 404) {
      container.innerHTML = `
        <div class="card">
          <h3>${name}</h3>
          <p>❌ Alumni tidak ditemukan</p>
        </div>
      `;
      isLoading = false;
      return;
    }

    if (!data.results || data.results.length === 0) {
      container.innerHTML = "<p>Tidak ditemukan data alumni</p>";
      isLoading = false;
      return;
    }

    let html = "";

    data.results.forEach(item => {
      html += `
        <div class="card">

          <div class="card-header">
            <h3>${item.name}</h3>
            <span class="${getStatusClass(item.status)}">
              ${item.status}
            </span>
          </div>

          <div class="card-body">
            <p><b>Role:</b> ${item.role || "-"}</p>
            <p><b>Affiliation:</b> ${item.affiliation || "-"}</p>

            <div class="info-row">
              <span>📊 Score: ${item.score}</span>
              <span>📚 Source: ${item.source?.length || 0}</span>
            </div>

            <div class="info-row">
              <span>🏫 PDDIKTI: ${
                item.pddikti_verified ? "✅" : "❌"
              }</span>
              <span>🔁 CV: ${
                item.source?.length >= 2 ? "Valid" : "Weak"
              }</span>
            </div>
          </div>

        </div>
      `;
    });

    container.innerHTML = html;

  } catch (error) {
    console.error(error);
    container.innerHTML = "<p>Terjadi kesalahan saat tracking</p>";
  }

  isLoading = false;
}

// ================= TRACK ALL =================
async function trackAll() {
  const container = document.getElementById("result");

  container.innerHTML = "<p class='loading'>🔍 Memproses semua alumni...</p>";

  try {
    const res = await fetch(`${BASE_URL}/track-all`);
    const data = await res.json();

    let html = "";

    data.forEach(group => {
      html += `<h2 style="text-align:center;margin-top:20px">${group.alumni}</h2>`;

      group.results.forEach(item => {
        html += `
          <div class="card">

            <div class="card-header">
              <h3>${item.name}</h3>
              <span class="${getStatusClass(item.status)}">
                ${item.status}
              </span>
            </div>

            <div class="card-body">
              <div class="info-row">
                <span>📊 ${item.score}</span>
                <span>📚 ${item.source?.length || 0}</span>
              </div>
            </div>

          </div>
        `;
      });
    });

    container.innerHTML = html;

  } catch (error) {
    console.error(error);
    container.innerHTML = "<p>Error track semua</p>";
  }
}

// ================= HISTORY =================
async function loadHistory() {
  const container = document.getElementById("history");

  container.innerHTML = "<p class='loading'>Loading...</p>";

  try {
    const res = await fetch(`${BASE_URL}/history`);
    const data = await res.json();

    let html = "";

    data.forEach((item, hIndex) => {
      html += `
        <div class="history-card">
          <p><b>${item.input}</b></p>
          <p>${new Date(item.date).toLocaleString()}</p>
      `;

      item.results.forEach((r, cIndex) => {
        html += `
          <div class="card">
            <p><b>${r.name}</b></p>
            <p>${r.affiliation || "-"}</p>
            <p>Skor: ${r.score}</p>
            <p>Status: ${r.status}</p>

            <button onclick="verify(${hIndex}, ${cIndex})">
              Verifikasi
            </button>
          </div>
        `;
      });

      html += `</div>`;
    });

    container.innerHTML = html;

  } catch (error) {
    console.error(error);
    container.innerHTML = "<p>Gagal load history</p>";
  }
}

// ================= VERIFY =================
async function verify(historyIndex, candidateIndex) {
  try {
    await fetch(`${BASE_URL}/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        historyIndex,
        candidateIndex,
        status: "Identified"
      })
    });

    alert("Berhasil diverifikasi");
    loadHistory();

  } catch (error) {
    console.error(error);
    alert("Gagal verifikasi");
  }
}

// ================= TAMBAH ALUMNI =================
async function addAlumni() {
  const name = document.getElementById("alumniName").value.trim();
  const department = document.getElementById("alumniDept").value.trim();
  const year = document.getElementById("alumniYear").value.trim();
  const city = document.getElementById("alumniCity").value.trim();

  if (!name || !department || !year) {
    alert("Nama, prodi, dan tahun wajib diisi");
    return;
  }

  if (isNaN(year)) {
    alert("Tahun harus angka");
    return;
  }

  try {
    await fetch(`${BASE_URL}/alumni`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ name, department, year, city })
    });

    alert("Alumni berhasil ditambahkan");

    document.getElementById("alumniName").value = "";
    document.getElementById("alumniDept").value = "";
    document.getElementById("alumniYear").value = "";
    document.getElementById("alumniCity").value = "";

  } catch (error) {
    console.error(error);
    alert("Gagal menambahkan alumni");
  }
}

// ================= TAB =================
function showTab(tab) {
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  document.getElementById(tab + "Tab").classList.add("active");
}

// ================= ENTER FIX =================
document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("nameInput");

  input.addEventListener("keyup", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      track();
    }
  });
});