// Compare one-payment orders only. A split voucher/card order has no single method.
{
  const shop = db.getSiblingDB("bdma_olist");
  const source = [
    { $match: { order_status: "delivered", order_purchase_timestamp: { $gte: "2018-01-01", $lt: "2018-07-01" } } },
    { $lookup: { from: "payments", localField: "order_id", foreignField: "order_id", as: "pay" } },
    { $project: { parts: { $size: "$pay" }, first: { $first: "$pay" } } }
  ];
  const onePayment = [
    { $match: { parts: 1 } },
    { $project: {
      method: "$first.payment_type",
      amount: { $toDecimal: "$first.payment_value" },
      n: { $toInt: "$first.payment_installments" }
    } },
    { $match: { amount: { $gt: 0 }, n: { $gte: 1 }, method: { $in: ["credit_card","debit_card","boleto","voucher"] } } },
    { $set: { band: { $cond: [{ $lt: ["$amount",100] }, "A: under R$100", "B: R$100 or more"] } } }
  ];
  print("Payment coverage, method counts and credit card instalment rates");
  printjson(shop.orders.aggregate([
    ...source,
    { $facet: {
      coverage: [
        { $group: { _id: { $cond: [{ $gt: ["$parts",1] }, "multiple", { $cond: [{ $eq: ["$parts",1] }, "single", "missing"] }] }, orders: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ],
      totals: [...onePayment, { $group: { _id: null, orders: { $sum: 1 }, paidBRL: { $sum: "$amount" } } }],
      methods: [...onePayment,
        { $group: { _id: { band: "$band", method: "$method" }, orders: { $sum: 1 }, paidBRL: { $sum: "$amount" } } },
        { $sort: { "_id.band": 1, orders: -1 } }
      ],
      cards: [...onePayment, { $match: { method: "credit_card" } },
        { $group: { _id: "$band", cards: { $sum: 1 }, instalments: { $sum: { $cond: [{ $gt: ["$n",1] }, 1, 0] } } } },
        { $set: { instalmentPct: { $round: [{ $multiply: [100, { $divide: ["$instalments","$cards"] }] }, 2] } } },
        { $sort: { _id: 1 } }
      ]
    } }
  ]).toArray());
}
