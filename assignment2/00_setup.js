// Creates empty collections only. Existing collections are preserved.
{
  const shop = db.getSiblingDB("bdma_olist");
  for (const name of ["orders", "customers", "payments"]) {
    if (!shop.getCollectionNames().includes(name)) shop.createCollection(name);
    print(name, shop[name].countDocuments({}));
  }
}
