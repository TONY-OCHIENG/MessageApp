import { create } from "zustand";
import type { Message, MessageAction } from "../types/types";
import { devtools } from "zustand/middleware";
import axios from "axios";
import toast from "react-hot-toast";

export const useMessage = create<MessageAction>()(
    devtools((set) => ({
        sendMessage: async (user_id: String, message: Message): Promise<void> => {
            try {
                
            } catch (error) {
                 const message = axios.isAxiosError(error)
                    ? error.response?.data?.message ?? 'Message failed'
                    : 'Something went wrong'
                toast.error(message)
            }            
        }
    }))
)