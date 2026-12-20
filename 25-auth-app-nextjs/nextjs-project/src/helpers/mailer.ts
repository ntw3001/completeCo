import nodemailer from 'nodemailer'
import User from '@/models/userModel'
import bcryptjs from 'bcryptjs'

type SendEmailProps = {
  email: string
  emailType: string
  userId: string
}

export const sendEmail = async({email, emailType, userId}: SendEmailProps) => {
  try {
    const hashedToken = bcryptjs.hash(userId.toString(), 10)

    if (emailType === "VERIFY") {
      await User.findByIdAndUpdate(userId,
        {verifyToken: hashedToken,
          verifyTokenExpiry: Date.now() + 3600000},
        // {new: true, runValidators: true}
      )
    } else if (emailType ==="RESET") {
      await User.findByIdAndUpdate(userId,
        {forgotPasswordToken: hashedToken,
          forgotPasswordTokenExpiry: Date.now() + 3600000},
        // {new: true, runValidators: true}
      )
    }

    const transporter = nodemailer.createTransport({
      host: "sandbox.smtp.mailtrap.io",
      port: 2525,
      auth: {
        user: process.env.MAILTRAP_USER,
        pass: process.env.MAILTRAP_PASS
      }
    });

    const mailOptions = {
      from: 'hitesh@gmail.com',
      to: email,
      subject: emailType === 'VERIFY' ? "Verify your email" : "Reset your password",
      html: `<p>Click <a href="${process.env.DOMAIN}/verifyemail?token=${hashedToken}">here</a> to ${emailType === "VERIFY" ? "verify your email" : "reset your password"}
      or copy and paste the link below in your browser.
      <br> ${process.env.domain}/verifyemail?token=${hashedToken}</p>`
    }

    const mailResponse = await transporter.sendMail(mailOptions)

    return mailResponse

  } catch (error) {
  throw new Error(
    error instanceof Error ? error.message : 'Something went wrong'
  )
}
}
