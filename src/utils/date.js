export function resolveFitbitDate(q) {
  if (!q || q === "today") {
    return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(q)) throw new Error("Invalid date format. Use YYYY-MM-DD.");
  return q;
}
