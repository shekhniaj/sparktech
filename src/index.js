import dotenv from "dotenv/config"
import connectDB from "./db/dbConnection.js"
import { app } from "./app.js"

const port = process.env.PORT || 3000

const startServer = async () => {
  try {
    await connectDB()

    app.listen(port, () => {
      console.log(`server running on port ${port}`)
    })
  } catch (error) {
    console.log("mongo DB connection failed", error.message)
    process.exit(1)
  }
}

startServer()