import express from 'express'
import { getMessages, getSingleuser, getusers, message } from '../controllers/actions.controller.js'
import { upload } from '../lib/multer.js'

const actionRoutes = express.Router()
actionRoutes.get("/users/:id",getusers)
actionRoutes.get("/singleUser/:id",getSingleuser)
actionRoutes.post("/message/:id",upload.single('filename'),message)
actionRoutes.get("/getMessage/:id",getMessages)
export default actionRoutes