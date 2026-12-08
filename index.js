const express = require('express')
const mongoose = require('mongoose')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const userModel = require('./Schema/userSchema')

const app = express()

app.use(express.json())

app.post("/register",(req,res)=>{
    let userCred = req.body
    try{
        bcrypt.hash(userCred.password,10,async(err,hpass)=>{
            if(hpass)
            {
                userCred.password = hpass;
                let data = await userModel.create(userCred);
                res.status(201).send({"message" : "registered successfully"})
            }
            else
            {
                console.log(err)
                res.send({"message" : "password could not be encrypted"})
            }
        })
    }
    catch(err)
    {
        console.log(err)
        res.send({"message" : "error while registering"})
    }
})


app.post("/login",async(req,res)=>{
    let userCred = req.body;
    try{
        let data = await userModel.findOne({email:userCred.email})
        if(!data)
        {
            res.send({"message":"user not found"})
        }
        else
        {
            bcrypt.compare(userCred.password,data.password,(err,success)=>{
                if(err)
                {
                    console.log(err)
                    res.send({"message":"error while checking password"})
                }
                else if(success)
                {
                    jwt.sign(userCred.email,"PetPals@123",(err,token)=>{
                        if(token)
                        {
                            res.send({"message":"user login successful","token":token})c
                        }
                        else
                        {
                            console.log(err)
                            res.send({"message":"token not generated"})
                        }
                    })
                }
                else
                {
                    res.send({"message":"incorrect password"})
                }
            })
        }
    }
    catch(err)
    {
        console.log(err);
        res.send({"message":"error while logging in"})
    }
})


mongoose.connect("mongodb://localhost:27017/PetPals")
.then(()=>{
    console.log("database is connected successfully")
})
.catch((err)=>{
    console.log(err)
})


app.listen(5000,()=>{
    console.log("server started at port number 5000");
})