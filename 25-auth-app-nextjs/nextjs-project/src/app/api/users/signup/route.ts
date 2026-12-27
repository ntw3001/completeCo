import { connect } from '@/dbConfig/dbConfig'
import User from '@/models/userModel'
import { NextRequest, NextResponse } from 'next/server'
import bcryptjs from 'bcryptjs'
import { sendEmail } from "@/helpers/mailer"

export async function POST(request: NextRequest){
  try {
    await connect()
        console.log('Database:', User.db.name)
        console.log('Collection:', User.collection.name)
        console.log('Connection:', User.db.host)
    const reqBody = await request.json()
    const {username, email, password} = reqBody
        console.log(reqBody)

    const user = await User.findOne({email})
        console.log('Found user:', user)

    if(user) {
      return NextResponse.json({error: 'user already exists'}, {status: 400})
    }

    const salt = await bcryptjs.genSalt(10)
    const hashedPassword = await bcryptjs.hash (password, salt)

    const newUser = new User({
      username,
      email,
      password: hashedPassword,
    })

    const savedUser = await newUser.save()
    console.log(savedUser)

    await sendEmail({email, emailType: "VERIFY",
      userId: savedUser._id
    })

    return NextResponse.json({
      message: 'User created successfully',
      success: true,
      savedUser,
    })

  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'An unknown error occurred' },
      {status: 500}
    )
  }
}
