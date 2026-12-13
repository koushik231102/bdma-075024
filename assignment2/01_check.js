// Run after importing the three CSVs as strings into bdma_olist.
{
  const shop = db.getSiblingDB("bdma_olist");
  for (const [name, expected] of [["orders",99441], ["customers",99441], ["payments",103886]]) {
    const n = shop[name].countDocuments({});
    print(name, n);
    if (n !== expected) throw new Error("Check the import for " + name + ". Do not import twice.");
  }

  // A repeated order_id is allowed in payments only when the sequence differs.
  shop.orders.createIndex({ order_id: 1 }, { unique: true });
  shop.customers.createIndex({ customer_id: 1 }, { name: "unique_customer", unique: true });
  shop.payments.createIndex({ order_id: 1, payment_sequential: 1 }, { unique: true });
  print("Unique keys verified");

  print("Invalid order/customer keys or purchase timestamps:", shop.orders.countDocuments({ $or: [
    { order_id: { $not: /^[a-f0-9]{32}$/ } }, { customer_id: { $not: /^[a-f0-9]{32}$/ } },
    { order_purchase_timestamp: { $not: /^20[0-9]{2}-[0-9]{2}-[0-9]{2} / } }
  ] }));
  print("Invalid state codes:", shop.customers.countDocuments({ customer_state: { $not: /^[A-Z]{2}$/ } }));
  print("Unexpected statuses:", shop.orders.countDocuments({ order_status: { $nin:
    ["delivered","approved","processing","canceled","unavailable","invoiced","shipped","created"] } }));
  print("Payment categories and source exceptions");
  printjson(shop.payments.aggregate([
    { $group: { _id: "$payment_type", rows: { $sum: 1 },
      zeroInstalments: { $sum: { $cond: [{ $eq: [{ $toInt: "$payment_installments" }, 0] }, 1, 0] } },
      nonPositive: { $sum: { $cond: [{ $lte: [{ $toDecimal: "$payment_value" }, 0] }, 1, 0] } }
    } },
    { $sort: { _id: 1 } }
  ]).toArray());

  print("Payment rows with no matching order (empty means none)");
  printjson(shop.payments.aggregate([
    { $lookup: { from: "orders", localField: "order_id", foreignField: "order_id", as: "sale" } },
    { $match: { sale: { $size: 0 } } }, { $count: "unmatched" }
  ]).toArray());
  const period = { $gte: "2018-01-01", $lt: "2018-07-01" };
  print("All H1 purchases:", shop.orders.countDocuments({ order_purchase_timestamp: period }));
  print("Delivered H1 purchases:", shop.orders.countDocuments({ order_purchase_timestamp: period, order_status: "delivered" }));
}

