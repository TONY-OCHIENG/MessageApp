import express from 'express'
import { getChatList, getMessages, getSingleuser, getusers, message, readMessages } from '../controllers/actions.controller.js'
import { upload } from '../lib/multer.js'

const actionRoutes = express.Router()
actionRoutes.get("/users/:id",getusers)
actionRoutes.get("/singleUser/:id",getSingleuser)
actionRoutes.post("/message/:id",upload.single('filename'),message)
actionRoutes.get("/getMessage/:id",getMessages)
actionRoutes.get("/chatList/:id",getChatList)
actionRoutes.put("/readMessage/:id", readMessages)
export default actionRoutes