const jwt = require("jsonwebtoken")

const authorazition = (req, res, next) => {
  const auth = req.headers.authorization

  if (!auth) {
    return res.status(400).json({
      message: "Bearer token topilmadi"
    })
  }

  const [bearer, token] = auth.split(" ")
  if (bearer !== "Bearer" || !token) {
    return res.status(400).json({
      message: "Bearer token topilmadi yoki token xato"
    })
  }

  try {
    const decode = jwt.verify(token, process.env.SECRET_KEY)
    req.user = decode
  } catch (error) {
    res.status(400).json({
      message: error.message,
    })
  }

  next()

}

const checkAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "Siz admin emassiz"
    })
  }

  next()
}

module.exports = {
  authorazition, checkAdmin
}