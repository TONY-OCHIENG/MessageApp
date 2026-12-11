import { useEffect, useState } from 'react'
import { Outlet, useNavigate } from "react-router-dom"
import { authStore } from '../store/authStore'
import Loader from '../components/Loader'
import { Bot, MessageCircle, Users2Icon } from 'lucide-react'
import { io } from 'socket.io-client';
const FILE_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5000";

const Chat = () => {
  const navigate = useNavigate()
  const { authenticateUser } = authStore()
  const [checking, setChecking] = useState(true)
  const [userId, setUserId] = useState<String | null>(null)
  
  useEffect(() => {
    const socket = io(`${FILE_BASE_URL}`)
    socket.on('connect',() => {
      console.log("user connected")
    })
  },[])
  useEffect(() => {
    let cancelled = false

    const handleAuthentication = async () => {
      const { success, user_id } = await authenticateUser()
      if (cancelled) return

      if (success) {
        setUserId(user_id)
      } else {
        navigate('/login')
      }
      setChecking(false)
    }

    handleAuthentication()
    return () => {
      cancelled = true
    }
  }, [authenticateUser, navigate])

  if (checking) return <Loader/>
  return (
    <div className='flex overflow-hidden bg-stone-100 fixed w-full h-full'>
      <div className='relative bg-white flex items-center gap-5 flex-col p-4 h-[100vh] w-[6%] border-r border-r-gray-200'>
        <MessageCircle className='text-indigo-600 cursor-pointer mt-4 h-10 w-10 bg-indigo-200 p-2 rounded-md'>
          <title>Chats</title>
        </MessageCircle>
        <Users2Icon className='text-indigo-600 cursor-pointer h-10 w-10 bg-indigo-200 p-2 rounded-md'>
          <title>Goup chat</title>
        </Users2Icon>
        <Bot className='text-indigo-600 h-10 w-10 cursor-pointer bg-indigo-200 p-2 rounded-md'>
          <title>AI chat</title>
        </Bot>
        <div title='Profile' className='absolute h-10 w-10 border rounded-full bottom-2 cursor-pointer'></div>
      </div>
      <div className='w-[94%]'>
        <Outlet/>
      </div>      
    </div>
  )
}

export default Chat
