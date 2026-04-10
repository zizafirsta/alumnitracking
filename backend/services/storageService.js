const fs = require("fs");
const path = require("path");

// =============================
// PATH
// =============================
const historyPath = path.join(__dirname, "../data/history.json");
const alumniPath = path.join(__dirname, "../data/alumni.json");

// =============================
// HELPER READ
// =============================
function readJSON(filePath) {
  try {
    if (!fs.existsSync(filePath)) return [];

    const raw = fs.readFileSync(filePath, "utf-8");
    if (!raw) return [];

    return JSON.parse(raw);
  } catch (error) {
    console.error("READ ERROR:", error);
    return [];
  }
}

// =============================
// HELPER WRITE
// =============================
function writeJSON(filePath, data) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("WRITE ERROR:", error);
  }
}

// =============================
// HISTORY FUNCTIONS
// =============================

// SAVE RESULT
function saveResult(data) {
  const history = readJSON(historyPath);

  const newEntry = {
    input: data.input,
    results: data.results || [],
    date: new Date().toISOString()
  };

  // masuk ke depan (biar terbaru di atas)
  history.unshift(newEntry);

  // limit max 10
  if (history.length > 10) {
    history.pop();
  }

  writeJSON(historyPath, history);
}

// GET HISTORY
function getHistory() {
  return readJSON(historyPath);
}

// UPDATE STATUS (per kandidat)
function updateStatus(historyIndex, candidateIndex, newStatus) {
  const history = readJSON(historyPath);

  if (!history[historyIndex]) {
    console.log("History index tidak ditemukan");
    return null;
  }

  const entry = history[historyIndex];

  if (!entry.results[candidateIndex]) {
    console.log("Candidate index tidak ditemukan");
    return null;
  }

  entry.results[candidateIndex].status = newStatus;

  writeJSON(historyPath, history);

  return entry;
}

// =============================
// ALUMNI FUNCTIONS
// =============================

// GET ALL ALUMNI
function getAlumni() {
  return readJSON(alumniPath);
}

// ADD ALUMNI
function addAlumni(newAlumni) {
  const alumni = readJSON(alumniPath);

  const formatted = {
    name: newAlumni.name,
    department: newAlumni.department,
    year: Number(newAlumni.year),
    city: newAlumni.city || ""
  };

  alumni.push(formatted);

  writeJSON(alumniPath, alumni);

  return formatted;
}

// =============================
// EXPORT
// =============================
module.exports = {
  saveResult,
  getHistory,
  updateStatus,
  getAlumni,
  addAlumni,
  updateAlumni,
  deleteAlumni
};

function updateAlumni(index, newData) {
  const data = getAlumni();

  if (!data[index]) {
    return null;
  }

  data[index] = {
    ...data[index],
    ...newData
  };

  fs.writeFileSync(alumniPath, JSON.stringify(data, null, 2));

  return data[index];
}

function deleteAlumni(index) {
  const data = getAlumni();

  if (!data[index]) {
    return null;
  }

  const deleted = data.splice(index, 1);

  fs.writeFileSync(alumniPath, JSON.stringify(data, null, 2));

  return deleted[0];
}