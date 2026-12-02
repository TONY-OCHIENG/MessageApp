import express from 'express'
import { getSingleuser, getusers, message } from '../controllers/actions.controller.js'

const actionRoutes = express.Router()
actionRoutes.get("/users/:id",getusers)
actionRoutes.get("/singleUser/:id",getSingleuser)
actionRoutes.post("/message/:id",message)
export default actionRoutes