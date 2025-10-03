import 'dotenv/config'
import express from 'express'
import cors from  'cors'
import connectDB from './configs/mongodb.js';
import userRouter from './routes/userroutes.js';

//add config
const PORT = process.env.PORT || 4000;

const app=express();

//add middleware
app.use(express.json());
app.use(cors());
await connectDB()

//api routes
app.get('/',(req, res)=>res.send("api is working"));
app.use('/api/user', userRouter)
app.listen(PORT, ()=>console.log("server is running"+ PORT))

