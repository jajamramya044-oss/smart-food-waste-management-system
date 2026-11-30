// Rule-based recommendations using simple JavaScript conditions.
// This is NOT machine learning and does not call any AI service.

const HOUR = 3600000;

export function hoursLeft(donation) {
  return (new Date(donation.expiryTime).getTime() - Date.now()) / HOUR;
}

export function isExpired(donation) {
  return hoursLeft(donation) <= 0;
}

// Rule 1: Available food that expires within 3 hours is "urgent"
export function getUrgentDonations(donations) {
  return donations
    .filter((d) => d.status === "Available")
    .filter((d) => hoursLeft(d) > 0 && hoursLeft(d) <= 3)
    .sort((a, b) => new Date(a.expiryTime) - new Date(b.expiryTime));
}

// Rule 2: Give each donation points for an NGO
//   +2 if food type matches the NGO preference (or the NGO accepts "Any")
//   +1 if quantity is within the NGO capacity
//   +1 if the food is urgent (expires within 3 hours)
// Donations with 3 or more points are recommended.
export function recommendForNgo(donations, ngo) {
  const results = [];

  donations.forEach((d) => {
    if (d.status !== "Available" || isExpired(d)) return;

    let score = 0;
    const reasons = [];

    if (ngo.foodPreference === "Any" || ngo.foodPreference === d.foodType) {
      score += 2;
      reasons.push("Matches your food type (" + d.foodType + ")");
    }
    if (d.quantity <= ngo.capacity) {
      score += 1;
      reasons.push("Quantity (" + d.quantity + ") fits your capacity");
    }
    if (hoursLeft(d) <= 3) {
      score += 1;
      reasons.push("Expires soon - collect quickly");
    }

    if (score >= 3) results.push({ donation: d, score, reasons });
  });

  return results.sort((a, b) => b.score - a.score);
}
