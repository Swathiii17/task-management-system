require("dotenv").config();
const express=require("express");
const connectDB=require("./config/db");
const taskRoutes=require("./routes/taskRoutes");
const {notFound,errorHandler}=require("./middleware/errorMiddleware");
const app=express();
app.use(express.json());
app.get("/",(req,res)=>res.status(200).json({success:true,message:"Task Management API is running",endpoints:{tasks:"/api/tasks",statistics:"/api/tasks/stats"}}));
app.use("/api/tasks",taskRoutes);
app.use(notFound);
app.use(errorHandler);
const PORT=process.env.PORT||5000;
async function startServer() {
  try {
    await connectDB();
    app.listen(PORT,()=>console.log(`Server running at http://localhost:${PORT}`));
  } catch(error) {
    console.error("Unable to start server:",error.message);
    process.exit(1);
  }
}
startServer();
