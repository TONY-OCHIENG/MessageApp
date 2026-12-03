import { create } from "zustand";
import type { Message, MessageAction } from "../types/types";
import { devtools } from "zustand/middleware";
import axios from "axios";
import toast from "react-hot-toast";
import { apiClient } from "../lib/ClientURL";

export const useMessage = create<MessageAction>()(
    devtools((set) => ({
        sendMessage: async (user_id: String, message: Message): Promise<void> => {
            try {
                 await apiClient.post(`/api/v1/message/${user_id}`,message)
            } catch (error) {
                 const message = axios.isAxiosError(error)
                    ? error.response?.data?.message ?? 'Message failed'
                    : 'Something went wrong'
                toast.error(message)
            }            
        }
    }))
)