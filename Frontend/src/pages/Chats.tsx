import { Lock, MessageCircle, Search, X } from "lucide-react"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { authStore } from '../store/authStore'
import Loader from '../components/Loader'
import { userStore } from "../store/userStore"
import MessageInput from "../components/MessageInput"
import ChatHeader from "../components/ChatHeader"
import { useMessage } from "../store/messageStore"
import ChatSection from "../components/ChatSection"
import { socket } from "../lib/Socket"

const FILE_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5000";

const Chats = () => {
    const [newChat, setNewChat] = useState<boolean>(false)
    const [selectedUser, setSelectedUser] = useState<string>("")
    const [user_id, setuser_id] = useState<string>("")
    const navigate = useNavigate()
    const { authenticateUser } = authStore()
    const { users, getusers, getsingleUser,user, } = userStore()
    const [checking, setChecking] = useState(true)
    const { sendMessage ,getMessage,chatList,chats,subscribeToMessage,readMessage} = useMessage()
    const onlineUsers = useMessage((s) => s.onlineuser)
    const setOnlineUsers = useMessage((s) => s.setonlineUser)
    const isOnline = onlineUsers.includes(String(selectedUser))

    useEffect(() => {
        if (!user_id) return

        socket.io.opts.query = { userId: user_id }
        socket.on("onlineUsers", setOnlineUsers) // listen before connecting
        socket.connect()

        return () => {
            socket.off("onlineUsers", setOnlineUsers)
            socket.disconnect()
            setOnlineUsers([])
        }
    }, [user_id, setOnlineUsers])


    useEffect(() => {
        let cancelled = false

        const handleAuthentication = async () => {
            const { success, user_id } = await authenticateUser()
            if (cancelled) return
            if (success && user_id) {
                setuser_id(user_id)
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

    const chooseSingleUser = (id: string) => {
        setSelectedUser(id)
        setNewChat(false)
    }

    useEffect(() => {
        chatList(user_id)
        // wait until we know who the logged-in user is
        if (user_id) getusers(user_id)
        if(selectedUser) getsingleUser(selectedUser)
    }, [user_id, getusers,getsingleUser,selectedUser])

    useEffect(() => {
        if (!user_id || !selectedUser) return;
        getMessage(user_id, selectedUser);
        subscribeToMessage(selectedUser)
        readMessage(selectedUser)
    }, [user_id, selectedUser,subscribeToMessage]);
    const handleSendMessage = async ({ text, files }: { text: string; files: File[] }) => {
        if (!selectedUser || !user_id) return
        const formData = new FormData()
        formData.append("receiver_id", String(selectedUser))
        formData.append("text", text)
        files.forEach((file) => formData.append("filename", file))
        // Adjust the URL to match your backend route.
        // Don't set Content-Type yourself; the browser adds the multipart boundary.
       await sendMessage(user_id,formData)
    }

    if (checking) return <Loader />
    return (
        <div className="flex h-full w-[100%]">
            <div className=" w-[20%] flex flex-col bg-white border-r border-r-gray-200">
                <div className="shadow-md p-2 rounded-md">
                    <div className="flex items-center gap-2">
                        <MessageCircle className="text-indigo-800" />
                        <h1 className="font-extrabold text-xl text-gray-800">Messages</h1>
                    </div>
                    <div className="flex gap-2 items-center mt-4 border border-gray-400 rounded-md p-2">
                        <Search className="h-4 w-4 text-gray-400" />
                        <input type="text" className="outline-none w-full text-gray-500" placeholder="Search conversations" />
                    </div>
                    <div className="flex gap-2 flex-1 flex-col lg:flex-row text-sm text-gray-600 mt-3">
                        <button className="p-1 rounded-full px-5 bg-indigo-200 cursor-pointer">All</button>
                        <button className="p-1 rounded-full px-5 border border-gray-400 cursor-pointer">Unread</button>
                        <button className="p-1 rounded-full px-5 border border-gray-400 cursor-pointer">Read</button>
                    </div>
                </div>
                <div className="p-2 h-full w-full overflow-auto scrollbar-none">
                  <ul>
                        {chats.map((chat) => {
                            const isSelected = String(selectedUser) === String(chat.user_id);
                            return (
                                <li
                                    key={chat.user_id}
                                    onClick={() => setSelectedUser(String(chat.user_id))}
                                    className={`${isSelected ? "bg-indigo-200" : "hover:bg-indigo-100 bg-stone-50"} mb-3 flex w-full cursor-pointer items-center gap-2 rounded-md p-1`}
                                >
                                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full">
                                        <img
                                            src={chat.profile ? `${FILE_BASE_URL}/images/${encodeURIComponent(chat.profile)}` : "/avatar.png"}
                                            alt=""
                                            className="h-full w-full object-cover"
                                        />
                                    </div>

                                    <div className="flex min-w-0 flex-1 flex-col">
                                        <div className="flex items-center justify-between">
                                            <h1 className="truncate text-xs  font-extrabold">
                                                {chat.firstName} {chat.lastName}
                                            </h1>
                                            <span className="ml-2 shrink-0 text-xs text-gray-600">
                                                {new Date(chat.last_time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <p className="w-full text-sm font-light truncate ">{chat.last_text}</p>
                                            <div className={`${chat.unread ? 'block' : 'hidden'} flex justify-center items-center text-white text-sm p-2 h-4 w-4 rounded-full bg-indigo-500`} >
                                                {chat.unread}
                                            </div>
                                        </div>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </div>
            <div className="w-full h-full">
                {
                    user.length > 0 ? user.map((item) => (
                        <div className="w-full h-full flex flex-col overflow-y-hidden">
                             <ChatHeader
                                firstName={item.firstName}
                                lastName={item.lastName}
                                profile={item.profile}
                                lastSeen={item.lastSeen}
                                isOnline={isOnline}
                            />
                            <div className="flex-1 w-full h-[50%] bg-stone-200 scrollbar-none overflow-y-auto">                                
                             <ChatSection userId={user_id} receiverId={selectedUser} />
                            </div>
                            <MessageInput onSend={handleSendMessage} />
                        </div>
                    ))                        
                        :
                        <div className="relative w-full h-full flex justify-center items-center">
                            <div className="flex flex-col items-center">
                                <img src="/chat-app-icon.png" alt="" className="h-40 w-40" />
                                <h1 className="text-2xl font-extrabold mt-2 text-gray-600">Select a conversation</h1>
                                <p className="text-gray-400 text-sm text-center">Choose a chat from the list and start chatting, or begin a <br />
                                    conversation with someone on your team
                                </p>
                                <button onClick={() => setNewChat(!newChat)} className="py-3 px-8 text-sm font-extrabold  rounded-md mt-4 text-white 
                                  cursor-pointer bg-indigo-500">Start a new chat</button>
                                <span className="flex gap-2 mt-4 items-center text-xs text-indigo-900 font-extrabold">
                                    <Lock className="text-indigo-600 h-4 w-4" />
                                    Your conversations are private
                                </span>
                            </div>
                            <div className={`${newChat ? 'block' : 'hidden'} absolute flex flex-col p-4 bg-white shadow-md rounded-md w-[50%] h-[70vh]`}>
                                <X onClick={() => setNewChat(!newChat)} className="absolute right-5 cursor-pointer text-gray-600 h-5 w-5" />
                                <hr className="mt-10 text-gray-400" />
                                <div className="w-full h-[90%] overflow-auto scrollbar-thin mt-4">
                                    <ul className="">
                                        {users.length > 0 ? (
                                            users.map((item) => (
                                                <li
                                                    onClick={() => chooseSingleUser(item.user_id)}
                                                    key={item.user_id}
                                                    className="flex items-center hover:bg-stone-200 gap-2 mb-2 bg-stone-50 p-2 rounded-md cursor-pointer"
                                                >
                                                    <div className="h-10 w-10 flex justify-center items-center rounded-full border overflow-hidden">
                                                        {item.profile ? (
                                                            <img src={item.profile} alt="" className="h-full w-full object-cover" />
                                                        ) : (
                                                            <img src="/avatar.png" alt="" className="h-full w-full object-cover" />
                                                        )}
                                                    </div>
                                                    {item.firstName} {item.lastName}
                                                </li>
                                            ))
                                        ) : (
                                            <div>No Active users</div>
                                        )}
                                    </ul>
                                </div>
                            </div>
                        </div>
                }
            </div>
        </div>
    )
}

export default Chats
