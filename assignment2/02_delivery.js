// Compare delivery days, ignoring the time of day. Keep the imported data intact.
{
  const shop = db.getSiblingDB("bdma_olist");
  const source = [
    { $match: { order_status: "delivered", order_purchase_timestamp: { $gte: "2018-01-01", $lt: "2018-07-01" } } },
    { $lookup: { from: "customers", localField: "customer_id", foreignField: "customer_id", as: "buyer" } },
    { $project: {
      state: { $first: "$buyer.customer_state" },
      bought: { $dateFromString: { dateString: "$order_purchase_timestamp", onError: null } },
      arrived: { $dateFromString: { dateString: "$order_delivered_customer_date", onError: null } },
      promised: { $dateFromString: { dateString: "$order_estimated_delivery_date", onError: null } }
    } }
  ];
  const valid = { $match: {
    state: /^[A-Z]{2}$/, bought: { $type: "date" }, arrived: { $type: "date" }, promised: { $type: "date" },
    $expr: { $and: [{ $gte: ["$arrived","$bought"] }, { $gte: ["$promised","$bought"] }] }
  } };
  const late = { $gt: [
    { $dateToString: { date: "$arrived", format: "%Y-%m-%d" } },
    { $dateToString: { date: "$promised", format: "%Y-%m-%d" } }
  ] };

  print("Delivery checks and ranked states");
  const result = shop.orders.aggregate([
    ...source,
    { $facet: {
      missingState: [{ $match: { state: null } }, { $count: "rows" }],
      validOrders: [valid, { $count: "rows" }],
      lateOrders: [valid, { $match: { $expr: late } }, { $count: "rows" }],
      allStates: [valid, { $group: { _id: "$state", orders: { $sum: 1 }, late: { $sum: { $cond: [late, 1, 0] } } } },
        { $project: { orders: 1, late: 1, latePct: { $round: [{ $multiply: [100, { $divide: ["$late","$orders"] }] }, 2] } } },
        { $sort: { latePct: -1, orders: -1, _id: 1 } }],
      // The priority list below filters the same state totals.
    } }
  ]).toArray()[0];
  result.priority = result.allStates.filter(s => s.orders >= 500).slice(0, 5);
  printjson(result);
}
