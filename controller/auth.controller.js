const bcrypt = require("bcryptjs")
const uuid = require('uuid')
const { read_file, write_file } = require("../utils/fileSystem")
const sender_email = require("../utils/emailSender")
const jwt = require("jsonwebtoken")

const register = async (req, res) => {
  const { username, email, password } = req.body
  const user = read_file("auth.json")
  const foundedUser = user.find((item) => item.email === email)
  const otp = Array.from({ length: 6 }, () => Math.floor(Math.random() * 10)).join("")
  const otpTime = Date.now() + 120000

  if (foundedUser) {
    if (foundedUser.isVerified) {
      return res.status(400).json({
        message: "Bu email allaqachon ro'yxatdan o'tgan"
      })
    }
  }

  const hash = await bcrypt.hash(password, 12)
  if (foundedUser) {
    user.forEach((u) => {
      if (u.id === foundedUser.id) {
        u.otp = otp
        u.otpTime = otpTime
        u.password = hash
      }
    })

    write_file("auth.json", user)
    await sender_email(email, otp)

    return res.json({
      message: "Emaillingizga tasdiqlash kodi yuborildi"
    })
  }

  user.push({
    id: uuid.v4(),
    username,
    email,
    password: hash,
    otp,
    otpTime,
    role: "user",
    isVerified: false
  })

  write_file("auth.json", user)
  await sender_email(email, otp)
  res.json({ message: "Emaillingizga tqasdiqlash kodi yuborildi" })
}


const login = async (req, res) => {
  const { email, password } = req.body
  const user = read_file("auth.json")
  const foundedUser = user.find((item) => item.email === email)

  if (!foundedUser) {
    return res.status(404).json({
      message: "Foydalanuvchi topilmadi"
    })
  }

  if (!foundedUser.isVerified) {
    return res.status(400).json({
      message: "Avval emailingizni tasdiqlang"
    })
  }

  const isMatch = await bcrypt.compare(
    password,
    foundedUser.password
  )

  if (!isMatch) {
    return res.status(400).json({
      message: "Parol noto'g'ri"
    })
  }

  const payload = {
    id: foundedUser.id,
    email: foundedUser.email,
    role: foundedUser.role
  }

  const token = jwt.sign(
    payload,
    process.env.SECRET_KEY,
    { expiresIn: "10d" }
  )

  return res.json({
    message: "Muvaffaqiyatli login",
    token
  })
}

const verify = async (req, res) => {
  const { email, otp } = req.body
  const user = read_file("auth.json")
  const foundedUser = user.find((item) => item.email === email)

  if (!foundedUser) {
    return res.status(404).json({
      message: "Foydalanuvchi topilmadi"
    })
  }

  if (foundedUser.otp !== otp) {
    return res.status(400).json({
      message: "Tasdiqlash kodi xato"
    })
  }

  if (foundedUser.otpTime < Date.now()) {
    return res.status(400).json({
      message: "Tasdiqlash kodi eskirgan"
    })
  }

  user.forEach((item) => {
    if (item.id === foundedUser.id) {
      item.otp = ""
      item.otpTime = 0
      item.isVerified = true
    }
  })
  write_file("auth.json", user)

  const payload = { id: foundedUser.id, email: foundedUser.email, role: foundedUser.role }
  const token = jwt.sign(payload, process.env.SECRET_KEY, { expiresIn: "10d" })
  res.json({
    message: `Muvafaqqiyatli ${token}`
  })
}

module.exports = {
  register,
  login,
  verify
}
