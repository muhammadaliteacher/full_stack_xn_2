const { Router } = require("express")
const { get_all_products, add_product, get_one_product, update_product, delete_product, } = require("../controller/products.controller")
const { authorazition, checkAdmin } = require("../middleware/authorazition")

const productRouter = Router()

productRouter.get("/get_all_products", get_all_products)
productRouter.get("/get_one_product/:id", get_one_product)
productRouter.post("/add_product", authorazition, checkAdmin, add_product)
productRouter.put("/update_product/:id", authorazition, checkAdmin, update_product)
productRouter.delete("/delete_product/:id", authorazition, checkAdmin, delete_product)

module.exports = productRouter