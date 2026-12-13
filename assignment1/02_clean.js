// Compare the same checks before and after cleaning this fixed sample.
{
  const gym = db.getSiblingDB("bdma_gym");
  const raw = gym.rawPayments;
  const clean = gym.payments;
  if (raw.countDocuments({}) !== 14 || gym.members.countDocuments({}) !== 6) {
    throw new Error("Expected 14 raw entries and 6 members. Check step 1.");
  }

  function check(rows, gym) {
    print("Entries:", rows.countDocuments({}));
    print("Duplicate receipts:");
    printjson(rows.aggregate([
      { $group: { _id: "$receipt", copies: { $sum: 1 }, rowIds: { $push: "$_id" } } },
      { $match: { copies: { $gt: 1 } } }
    ]).toArray());

    // Show both the count and the source row numbers.
    function issue(label, filter) {
      const ids = rows.distinct("_id", filter);
      print(label, ids.length, JSON.stringify(ids));
    }
    issue("Missing required field", { $or: [
      { receipt: null }, { memberId: null }, { amount: null }, { paidOn: null }, { method: null }
    ] });
    issue("Amount stored incorrectly", { amount: { $not: { $type: "int" } } });
    issue("Non-positive amount", { amount: { $lte: 0 } });
    issue("Date stored incorrectly", { paidOn: { $not: { $type: "date" } } });
    issue("Outside Oct-Nov 2026", { $or: [
      { paidOn: { $lt: ISODate("2026-10-01") } },
      { paidOn: { $gte: ISODate("2026-12-01") } }
    ] });
    issue("Unexpected method", { method: { $nin: [null, "Cash", "Card", "UPI", "Unknown"] } });
    issue("Unmatched member", { memberId: { $nin: gym.members.distinct("_id") } });
  }

  print("BEFORE");
  check(raw, gym);
  print("Compare the two copies of R08:");
  printjson(raw.find({ receipt: "R08" }).sort({ _id: 1 }).toArray());

  if (!gym.getCollectionNames().includes("payments")) {
    gym.createCollection("payments");
    clean.insertMany(raw.find({}).toArray());

    // Fix only the known mistakes. Do not guess a missing payment method.
    print("R03 amount converted:", clean.updateOne({ _id: 3 }, { $set: { amount: 1200 } }).modifiedCount);
    print("R04 spelling fixed:", clean.updateOne({ _id: 4 }, { $set: { method: "UPI" } }).modifiedCount);
    print("R05 date converted:", clean.updateOne({ _id: 5 }, { $set: { paidOn: ISODate("2026-10-10") } }).modifiedCount);
    print("R06 missing method labelled:", clean.updateOne({ _id: 6 }, { $set: { method: "Unknown" } }).modifiedCount);

    // Exclude these rows only from the working copy. All originals remain in rawPayments.
    print("Extra R08 copy:", clean.deleteOne({ _id: 11 }).deletedCount);
    print("Negative receipt:", clean.deleteOne({ _id: 12 }).deletedCount);
    print("No matching member:", clean.deleteOne({ _id: 13 }).deletedCount);
    print("Outside study period:", clean.deleteOne({ _id: 14 }).deletedCount);
    clean.createIndex({ receipt: 1 }, { unique: true });
  } else {
    print("Existing payments preserved. Rechecking only.");
  }
  print("AFTER");
  check(clean, gym);
  print("Original entries retained:", raw.countDocuments({}));
}

