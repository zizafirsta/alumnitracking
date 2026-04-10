function prepareProfile(alumni) {
  if (!alumni || !alumni.name) {
    return null;
  }

  const name = alumni.name.trim();

  // =============================
  // NAME VARIATIONS
  // =============================
  const nameParts = name.split(" ");

  const variations = [
    name, // full name
    nameParts[0], // first name
    nameParts.length > 1
      ? `${nameParts[0][0]}. ${nameParts[nameParts.length - 1]}`
      : name, // abbreviated
    nameParts.reverse().join(" ") // reversed
  ];

  // =============================
  // AFFILIATION KEYWORDS
  // =============================
  const affiliation_keywords = [
    "Universitas Muhammadiyah Malang",
    "UMM",
    alumni.department || ""
  ].filter(Boolean);

  // =============================
  // CONTEXT KEYWORDS
  // =============================
  const context_keywords = [
    alumni.department || "",
    alumni.city || "",
    Number(alumni.year) || 0
  ];

  // =============================
  // FINAL PROFILE
  // =============================
  return {
    name,
    variations,
    affiliation_keywords,
    context_keywords
  };
}

module.exports = { prepareProfile };