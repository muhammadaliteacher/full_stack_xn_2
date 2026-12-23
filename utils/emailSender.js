const nodemailer = require("nodemailer")

const sender_email = async (email, otp) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: "salimovg532@gmail.com",
      pass: process.env.PASS,
    }
  })

  await transporter.sendMail({
    subject: "Lesson",
    from: "salimovg532@gmail.com",
    to: email,
    html: `<h1>Tasdiqlash kodi ${otp}</h1>`
  })
}

module.exports = sender_email
