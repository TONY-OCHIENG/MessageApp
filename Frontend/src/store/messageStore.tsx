import { create } from "zustand";
import type { Message, MessageAction } from "../types/types";
import { devtools } from "zustand/middleware";

export const useMessage = create<MessageAction>()(
    devtools((set) => ({
        sendMessage: async (user_id: String, message: Message): Promise<void> => {
            try {
                
            } catch (error) {
                console.log(error)
            }            
        }
    }))
)