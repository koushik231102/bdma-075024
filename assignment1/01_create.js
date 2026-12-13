// Fictional gym. Run once. This script never drops existing data.
{
  const gym = db.getSiblingDB("bdma_gym");
  const existing = gym.getCollectionNames();
  if (existing.includes("members") || existing.includes("rawPayments") || existing.includes("payments")) {
    throw new Error("Collections already exist. Check your data before continuing to step 2.");
  }

  // Each member has one embedded profile.
  gym.createCollection("members");
  gym.members.insertMany([
    { _id: "M01", profile: { name: "Asha", area: "Saket" } },
    { _id: "M02", profile: { name: "Ravi", area: "Hauz Khas" } },
    { _id: "M03", profile: { name: "Neha", area: "Saket" } },
    { _id: "M04", profile: { name: "Aman", area: "Kalkaji" } },
    { _id: "M05", profile: { name: "Isha", area: "Kalkaji" } },
    { _id: "M06", profile: { name: "Dev",  area: "Hauz Khas" } }
  ]);

  // Each row is a receipt entry. Two entries can describe the same receipt.
  // Deliberate input mistakes are included for cleaning practice.
  gym.createCollection("rawPayments");
  gym.rawPayments.insertMany([
    { _id: 1, receipt: "R01", memberId: "M01", paidOn: ISODate("2026-10-01"), amount: 1000, method: "UPI" },
    { _id: 2, receipt: "R02", memberId: "M02", paidOn: ISODate("2026-10-03"), amount: 1500, method: "Cash" },
    { _id: 3, receipt: "R03", memberId: "M03", paidOn: ISODate("2026-10-05"), amount: "1200", method: "Card" },
    { _id: 4, receipt: "R04", memberId: "M04", paidOn: ISODate("2026-10-08"), amount: 1000, method: "upi" },
    { _id: 5, receipt: "R05", memberId: "M05", paidOn: "2026-10-10", amount: 1500, method: "UPI" },
    { _id: 6, receipt: "R06", memberId: "M06", paidOn: ISODate("2026-10-12"), amount: 1200 },
    { _id: 7, receipt: "R07", memberId: "M01", paidOn: ISODate("2026-11-01"), amount: 1000, method: "Cash" },
    { _id: 8, receipt: "R08", memberId: "M02", paidOn: ISODate("2026-11-03"), amount: 1500, method: "UPI" },
    { _id: 9, receipt: "R09", memberId: "M03", paidOn: ISODate("2026-11-05"), amount: 1200, method: "Card" },
    { _id: 10, receipt: "R10", memberId: "M04", paidOn: ISODate("2026-11-08"), amount: 1000, method: "UPI" },
    { _id: 11, receipt: "R08", memberId: "M02", paidOn: ISODate("2026-11-03"), amount: 1500, method: "UPI" },
    { _id: 12, receipt: "R11", memberId: "M05", paidOn: ISODate("2026-11-10"), amount: -1500, method: "Card" },
    { _id: 13, receipt: "R12", memberId: "M99", paidOn: ISODate("2026-11-12"), amount: 1200, method: "Cash" },
    { _id: 14, receipt: "R13", memberId: "M06", paidOn: ISODate("2026-12-02"), amount: 1200, method: "Cash" }
  ]);
  print("Members:", gym.members.countDocuments({}));
  print("Raw entries:", gym.rawPayments.countDocuments({}));
  printjson(gym.members.findOne({ _id: "M01" }));
  printjson(gym.rawPayments.findOne({ _id: 1 }));
}
