function safeLower(text) {
  return (text || "").toString().toLowerCase();
}

// ================= PDDIKTI =================
function verifyWithPDDIKTI(candidate, profile) {
  const nameMatch = safeLower(candidate.name).includes(
    safeLower(profile.original)
  );

  const companyMatch = safeLower(candidate.company).includes("muhammadiyah");

  return nameMatch && companyMatch;
}

// ================= CROSS VALIDATION =================
function crossValidate(candidate, profile) {
  let score = 0;

  // multi-source
  if ((candidate.source || []).length >= 2) score += 10;

  // program cocok
  if (
    profile.keywords.some(k =>
      safeLower(k) === safeLower(candidate.program)
    )
  ) {
    score += 5;
  }

  // program tidak cocok
  if (
    candidate.program &&
    !profile.keywords.some(k =>
      safeLower(k) === safeLower(candidate.program)
    )
  ) {
    score -= 5;
  }

  return score;
}

// ================= SCORE =================
function calculateScore(candidate, profile) {
  let score = 0;

  // nama cocok
  if (
    profile.variations.some(name =>
      safeLower(candidate.name).includes(safeLower(name))
    )
  ) score += 40;

  // company / keyword
  if (
    profile.keywords.some(k =>
      safeLower(candidate.company).includes(safeLower(k))
    )
  ) score += 20;

  // program cocok
  if (
    profile.keywords.some(k =>
      safeLower(k) === safeLower(candidate.program)
    )
  ) score += 15;

  // lokasi cocok (Malang biasanya index ke-2)
  if (
    safeLower(candidate.location) ===
    safeLower(profile.keywords[2])
  ) {
    score += 10;
  }

  // tambahan cross validation
  score += crossValidate(candidate, profile);

  return score;
}

// ================= STATUS =================
function assignStatus(score, pddikti_verified) {
  if (score >= 80 && pddikti_verified) return "Highly Verified";
  if (score >= 70) return "Identified";
  if (score >= 40) return "Need Verification";
  return "Not Relevant";
}

// ================= NOT FOUND =================
function isNotFound(candidates) {
  if (!candidates || candidates.length === 0) return true;

  return candidates.every(c => c.score < 40);
}

// ================= MAIN =================
function processCandidates(candidates, profile) {
  const processed = (candidates || []).map(candidate => {
    const score = calculateScore(candidate, profile);
    const pddikti_verified = verifyWithPDDIKTI(candidate, profile);

    return {
      ...candidate,
      score,
      pddikti_verified,
      status: assignStatus(score, pddikti_verified)
    };
  });

  // kondisi not found (ilmiah)
  if (isNotFound(processed)) {
    return [
      {
        name: profile.original,
        score: 0,
        status: "Not Found",
        pddikti_verified: false,
        source: []
      }
    ];
  }

  // filter hasil relevan
  return processed.filter(p => p.score >= 40);
}

// ================= EXPORT =================
module.exports = {
  processCandidates
};