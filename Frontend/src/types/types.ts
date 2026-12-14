

export interface RegistrationDetails{
    firstName: string,
    lastName: string,
    email: string,
    password: string,
    confirmPassword: string
}

export interface LoginDetails{
    email: string,
    password: string
}

export interface Response{
    success: boolean,
    message: string
}

export interface ResponseAuth{
  success: boolean,
  user_id: string
}

export interface Registration{
    loader: boolean
    setLoader: (value: boolean) => void
    registerAccount: (details: RegistrationDetails) => Promise<Response>,
    loginAccount: (details: LoginDetails) => Promise<Response>
    authenticateUser: () => Promise<ResponseAuth>
}

export interface UserDetails{
    firstName: string,
    lastName: string,
    profile: string,
    user_id: string,
}

export interface Singleuser{
    user_id: string,
    firstName: string,
    lastName: string,
    profile: string,
    lastSeen: string,
    isOnline: boolean
}

export interface User{
    users: UserDetails[],
    user: Singleuser[],
    loading: boolean,
    error: string | null,
    getusers: (user_id: string) => Promise<void>,
    getsingleUser: (user_id: string) => Promise<void>
}

export interface Message {
    id: string,
    sender_id: string,
    reciever_id: string,
    text: string,   // can be null in the DB
    file: string,   // can be null in the DB
    created_at: string,
    is_read: boolean,
}
export interface Chats{
    firstName: string,
    lastName: string,
    user_id: string,
    profile: string,
    unread: string,
    last_text: string,
    last_time: string 
}
export interface MessageAction{
    onlineuser: String[],
    message: Message[],
    chats: Chats[],
    setonlineUser: (id: String[]) => void,
    chatList: (sender_id: String) => Promise<void>,
    readMessage: (reciever_id: string) => Promise<void>,
    sendMessage: (sender_id: String,message: FormData) => Promise<void>,
    getMessage: (sender_id: string, receiver_id: string) => Promise<void>,
    subscribeToMessage: (recieverID: String) => void,
    unsubscribeToMessage:() => void
}



