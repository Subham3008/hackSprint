const express = require("express")
const cors = require("cors");
const cookieParser = require("cookie-parser")

require("dotenv").config()

const authRouter = require("./routes/auth.route")
const profileRouter = require("./routes/profile.route")
const projectRouter = require("./routes/project.route")
const blogRouter = require("./routes/blog.route");



const app = express()
app.use(express.json())
app.use(cookieParser())
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}))

app.use("/api/auth", authRouter)

app.use("/api/profiles", profileRouter)

app.use("/api/projects", projectRouter)

app.use("/api/blogs", blogRouter);



module.exports = app