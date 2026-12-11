import { create } from "zustand";
import type { Chats, Message, MessageAction } from "../types/types";
import { devtools } from "zustand/middleware";
import axios from "axios";
import toast from "react-hot-toast";
import { apiClient } from "../lib/ClientURL";
import { io } from "socket.io-client";
import { socket } from "../lib/Socket";
const FILE_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5000";

export const useMessage = create<MessageAction>()(
    devtools((set) => ({
        message: [],
        chats: [],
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
        subscribeToMessage: () => {
            socket.off("newMessage"); // avoid duplicate listeners
            socket.on("newMessage", (newMessage: Message) => {
                console.log(newMessage);
                set((state) => {
                if (state.message.some((c) => c.id === newMessage.id)) return state;
                return { message: [...state.message, newMessage] };
                });
            });
        },
        unsubscribeToMessage: () => {
            socket.off("newMessage");
        }
    }))
)