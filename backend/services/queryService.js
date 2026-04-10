function generateQueries(profile) {
  if (!profile) return [];

  const queries = [];

  const names = profile.variations || [];
  const affiliation = profile.affiliation_keywords || [];
  const context = profile.context_keywords || [];

  const department = context[0] || "";
  const city = context[1] || "";

  names.forEach(name => {
    // =============================
    // 1. Nama + Universitas
    // =============================
    queries.push(`${name} Universitas Muhammadiyah Malang`);

    // =============================
    // 2. Nama + Jurusan + UMM
    // =============================
    if (department) {
      queries.push(`${name} ${department} UMM`);
    }

    // =============================
    // 3. Nama + Google Scholar
    // =============================
    queries.push(`${name} site:scholar.google.com`);

    // =============================
    // 4. Nama + ORCID
    // =============================
    queries.push(`${name} ORCID`);

    // =============================
    // 5. Nama + Field + Kota
    // =============================
    if (department || city) {
      queries.push(`${name} ${department} ${city}`.trim());
    }
  });

  // =============================
  // REMOVE DUPLICATES
  // =============================
  const uniqueQueries = [...new Set(queries)];

  return uniqueQueries;
}

module.exports = { generateQueries };