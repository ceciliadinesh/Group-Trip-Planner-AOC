export const titleCase = (value) =>
  String(value || "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

export const inr = (value) => {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return "Not available";
  }
  return `₹${Number(value).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
};

export const getFeeLabel = (status) =>
  ({
    verified: "Verified entry fee",
    provisional: "Provisional fee — verify before visiting",
    no_ticket_expected: "No ticket expected — not verified free",
    closed: "Currently closed",
    unknown: "Entry fee not verified",
  })[status] || "Entry fee status not available";

export const getDestinationCost = (d) => {
  if (d.actual_entry_fee_per_person != null) return d.actual_entry_fee_per_person;
  if (d.cost_per_person != null) return d.cost_per_person;
  if (d.fee_status === "no_ticket_expected") return 0;
  return null;
};

export const getFeeWarnings = (warnings) => {
  if (!warnings) return [];
  if (Array.isArray(warnings)) {
    return warnings.map((w) =>
      typeof w === "string" ? w : w?.message || JSON.stringify(w)
    );
  }
  if (typeof warnings === "object") {
    const m = [];
    if (warnings.provisional_fees_used)
      m.push("Some destinations have provisional entry fees. Verify these prices before visiting.");
    if (warnings.no_ticket_expected_is_not_verified_free)
      m.push("Destinations marked 'No ticket expected' are budgeted at ₹0, but free admission has not necessarily been independently verified.");
    if (warnings.unknown_fee_destinations_excluded)
      m.push("Destinations with unknown entry fees are excluded from the plan.");
    if (warnings.closed_destinations_excluded)
      m.push("Closed destinations are excluded from the plan.");
    return m;
  }
  return [];
};

// Budget numbers used by several result components
export const getBudgetView = (data, fallbackMode) => {
  const total = Number(data.total_trip_group_cost || 0);
  const budget =
    data.budget_group != null
      ? Number(data.budget_group)
      : total + Number(data.remaining_budget_group || 0);
  return {
    selected: data.transport_mode || fallbackMode,
    total,
    budget,
    pct: budget > 0 ? Math.max(0, Math.min(100, (total / budget) * 100)) : 0,
  };
};
