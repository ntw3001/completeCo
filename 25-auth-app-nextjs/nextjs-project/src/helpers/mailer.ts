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
    const hashedToken = await bcryptjs.hash(userId.toString(), 10)
        console.log('Token type:', typeof hashedToken)
        console.log('Token:', hashedToken)

    if (emailType === "VERIFY") {
      await User.findByIdAndUpdate(userId,
        {verifyToken: hashedToken,
          verifyTokenExpiry: Date.now() + 3600000},
        // {new: true, runValidators: true}
      )
          console.log('Verification token saved to database')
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
      <br> ${process.env.DOMAIN}/verifyemail?token=${hashedToken}</p>`
    }

        console.log('Attempting to send email through Mailtrap')
    const mailResponse = await transporter.sendMail(mailOptions)
        console.log('Email sent:', mailResponse.messageId)

    return mailResponse

  } catch (error) {
  throw new Error(
    error instanceof Error ? error.message : 'Something went wrong'
  )
}


}
