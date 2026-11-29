import express from 'express'
import { getSingleuser, getusers } from '../controllers/actions.controller.js'

const actionRoutes = express.Router()
actionRoutes.get("/users/:id",getusers)
actionRoutes.get("/singleUser/:id",getSingleuser)
export default actionRoutes