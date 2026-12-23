const express = require("express")
const cors = require("cors")
const { read_file } = require("./utils/fileSystem")
const productRouter = require("./router/products.routes")
const authRouter = require("./router/auth.routes")
require("dotenv").config()

const app = express()
app.use(cors())
app.use(express.json())
const PORT = process.env.PORT || 3000

app.use(productRouter)
app.use(authRouter)

app.listen(PORT, () => {
  console.log("My server is perfect " + PORT);
})