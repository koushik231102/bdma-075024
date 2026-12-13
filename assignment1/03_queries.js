// Read-only practice. Run after step 2.
{
  const gym = db.getSiblingDB("bdma_gym");
  if (gym.payments.countDocuments({}) !== 10) {
    throw new Error("Expected 10 cleaned payments. Review step 2.");
  }

  print("Q1. Members in Saket (embedded field)");
  printjson(gym.members.find(
    { "profile.area": "Saket" },
    { _id: 1, "profile.name": 1 }
  ).sort({ _id: 1 }).toArray());

  print("Q2. UPI receipts, highest amount first (INR)");
  printjson(gym.payments.find(
    { method: "UPI" },
    { _id: 0, receipt: 1, memberId: 1, amount: 1 }
  ).sort({ amount: -1, receipt: 1 }).toArray());

  print("Q3. Number of November receipts");
  print(gym.payments.countDocuments({
    paidOn: { $gte: ISODate("2026-11-01"), $lt: ISODate("2026-12-01") }
  }));

  print("Q4. November receipts with member names");
  printjson(gym.payments.aggregate([
    { $match: { paidOn: { $gte: ISODate("2026-11-01"), $lt: ISODate("2026-12-01") } } },
    { $lookup: {
      from: "members",
      localField: "memberId",
      foreignField: "_id",
      as: "member"
    } },
    { $unwind: "$member" },
    { $project: { _id: 0, receipt: 1, name: "$member.profile.name", amount: 1 } },
    { $sort: { receipt: 1 } }
  ]).toArray());

  print("Q5. Check total receipts and rupees across both months");
  printjson(gym.payments.aggregate([
    { $group: { _id: null, receipts: { $sum: 1 }, totalINR: { $sum: "$amount" } } }
  ]).toArray());
}
