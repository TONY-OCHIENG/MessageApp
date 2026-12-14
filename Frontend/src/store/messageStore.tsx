import { create } from "zustand";
import type { MessageAction } from "../types/types";
import { devtools } from "zustand/middleware";
import axios from "axios";
import toast from "react-hot-toast";
import { apiClient } from "../lib/ClientURL";
import { socket } from "../lib/Socket";


export const useMessage = create<MessageAction>()(
    devtools((set) => ({
        message: [],
        chats: [],
        onlineuser: [],
        setonlineUser: (ids) => set({ onlineuser: ids }),
        chatList: async (user_id: String): Promise<void> => {
            try {
                const response = await apiClient.get(`/api/v1/chatList/${user_id}`)
                const { result } = await response.data
                set({chats: result})
            } catch (error) {
                console.error("Failed to get chats", error);
                set({ message: [] });
            }
        },
        sendMessage: async (user_id: String, message: FormData): Promise<void> => {
            try {
                 const response = await apiClient.post(`/api/v1/message/${user_id}`,message)
                 const { success } = await response.data
                 console.log(success)
            } catch (error) {
                 const message = axios.isAxiosError(error)
                    ? error.response?.data?.message ?? 'Message failed'
                    : 'Something went wrong'
                toast.error(message)
            }            
        },
        getMessage: async (sender_id: string, receiver_id: string): Promise<void> => {
            try {
                const response = await apiClient.get(`/api/v1/getMessage/${sender_id}`, {
                    params: { receiver_id },
                })
                const { result } = await response.data
                set({ message: result });
            } catch (error) {
                console.error("Failed to get messages", error);
                set({ message: [] });
            }
        },
        readMessage: async (reciever_id: String): Promise<void> => {
            try {
                const response = await apiClient.put(`/api/v1/readMessage/${reciever_id}`)
                console.log(response)
            } catch (error) {
                console.log("Failed to read message",error)
            }
        },
        subscribeToMessage: (receiverId: String) => {
                socket.off("message");
                socket.on("message", (msg) => {
                    const partner = String(receiverId);
                    if (String(msg.sender_id) !== partner && String(msg.receiver_id) !== partner) return;

                    set((state) => {
                        if (state.message.some((m) => m.id === msg.id)) return state;
                        return { message: [...state.message, msg] };
                    });
                });
            },
            unsubscribeToMessage: () => {
                socket.off("message");
            }
    }))
)