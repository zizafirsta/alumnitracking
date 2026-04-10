const connectDB = require("./config/db");
const express = require("express");
const cors = require("cors");

const app = express();

// ================= MODEL =================
const Alumni = require("./models/Alumni");

// ================= SERVICES =================
const { prepareProfile } = require("./services/profileService");
const { generateQueries } = require("./services/queryService");
const { searchCandidates } = require("./services/searchService");
const { processCandidates } = require("./services/disambiguationService");

const {
  saveResult,
  getHistory,
  updateStatus
} = require("./services/storageService");

// ================= MIDDLEWARE =================
app.use(cors());
app.use(express.json());

// ================= ROOT =================
app.get("/", (req, res) => {
  res.send("Backend Alumni Tracker jalan 🚀");
});


// =====================================================
// ================= TRACK ==============================
// =====================================================
app.post("/track", async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Nama tidak boleh kosong"
      });
    }

    const alumni = await Alumni.findOne({
      name: { $regex: name, $options: "i" }
    });

    if (!alumni) {
      return res.status(404).json({
        message: "Alumni tidak ditemukan di database"
      });
    }

    const profile = prepareProfile(alumni.name);

    const queries = generateQueries(profile);

    const candidates = await searchCandidates(profile);

    const evaluated = processCandidates(candidates, profile);

    saveResult({
      input: name,
      results: evaluated
    });

    res.json({
      input: name,
      profile,
      queries,
      results: evaluated
    });

  } catch (error) {
    console.error("ERROR TRACK:", error);
    res.status(500).json({
      message: "Internal Server Error",
      error: error.message
    });
  }
});


// =====================================================
// ================= TRACK ALL ==========================
// =====================================================
app.get("/track-all", async (req, res) => {
  try {
    const alumniList = await Alumni.find();

    const results = [];

    for (const alumni of alumniList) {
      const profile = prepareProfile(alumni.name);

      const candidates = await searchCandidates(profile);

      results.push({
        alumni: alumni.name,
        results: processCandidates(candidates, profile)
      });
    }

    res.json(results);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error track all"
    });
  }
});


// =====================================================
// ================= VERIFY =============================
// =====================================================
app.post("/verify", (req, res) => {
  try {
    const { historyIndex, candidateIndex, status } = req.body;

    if (
      historyIndex === undefined ||
      candidateIndex === undefined ||
      !status
    ) {
      return res.status(400).json({
        message: "historyIndex, candidateIndex, dan status wajib diisi"
      });
    }

    const updated = updateStatus(historyIndex, candidateIndex, status);

    if (!updated) {
      return res.status(404).json({
        message: "Data tidak ditemukan"
      });
    }

    res.json({
      message: "Status berhasil diperbarui",
      data: updated
    });

  } catch (error) {
    res.status(500).json({
      message: "Server error"
    });
  }
});


// =====================================================
// ================= HISTORY ============================
// =====================================================
app.get("/history", (req, res) => {
  try {
    res.json(getHistory());
  } catch {
    res.status(500).json({
      message: "Gagal mengambil history"
    });
  }
});


// =====================================================
// ================= ALUMNI CRUD ========================
// =====================================================

// GET
app.get("/alumni", async (req, res) => {
  try {
    const data = await Alumni.find();
    res.json(data);
  } catch {
    res.status(500).json({
      message: "Error ambil data"
    });
  }
});

// CREATE
app.post("/alumni", async (req, res) => {
  try {
    const { name, program, year } = req.body;

    if (!name || !program || !year) {
      return res.status(400).json({
        message: "Nama, program, dan tahun wajib diisi"
      });
    }

    if (isNaN(year)) {
      return res.status(400).json({
        message: "Tahun harus angka"
      });
    }

    const newAlumni = new Alumni(req.body);
    const saved = await newAlumni.save();

    res.json({
      message: "Alumni berhasil ditambahkan",
      data: saved
    });

  } catch (error) {
    res.status(500).json({
      message: "Gagal tambah alumni"
    });
  }
});

// UPDATE
app.put("/alumni/:id", async (req, res) => {
  try {
    const updated = await Alumni.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({
        message: "Alumni tidak ditemukan"
      });
    }

    res.json({
      message: "Alumni berhasil diupdate",
      data: updated
    });

  } catch {
    res.status(500).json({
      message: "Gagal update"
    });
  }
});

// DELETE
app.delete("/alumni/:id", async (req, res) => {
  try {
    const deleted = await Alumni.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        message: "Alumni tidak ditemukan"
      });
    }

    res.json({
      message: "Alumni berhasil dihapus",
      data: deleted
    });

  } catch {
    res.status(500).json({
      message: "Gagal hapus"
    });
  }
});


// =====================================================
// 🔥 START SERVER (FIX UTAMA ADA DI SINI)
// =====================================================
const startServer = async () => {
  try {
    await connectDB(); // 🔥 WAJIB

    app.listen(3000, () => {
      console.log("Server running on http://localhost:3000");
    });

  } catch (error) {
    console.error("FAILED START SERVER:", error);
  }
};

startServer();