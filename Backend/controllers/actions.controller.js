import database from "../database/db.js"
import { getReceiverSocketId, io } from "../lib/socket.js"
export const getusers = (request,response) => {
    const { id } = request.params
    try {
        const getusers = "SELECT user_id,firstName, lastName, profile FROM users WHERE user_id != ?" 
        database.query(getusers,[id],(error,result) => {
            if (error) return response.status(500).json({success: false, message: "Internal server error"})
            if (result.length > 0) {
                return response.status(200).json({success: true, result: result})
            } else {
                return response.status(404).json({success: false, message: "users not found"})
            }
        })       
    } catch (error) {
        console.log("Error in getusers controller ",error.message)
        return response.status(500).json({success: false, message: "Internal server error"})
    }
}

export const getSingleuser = (request,response) => {
    const { id } = request.params
    try {
        const singleUser = "SELECT user_id,firstName,lastName,lastSeen,profile FROM users WHERE user_id = ?"
        database.query(singleUser,[id],(error,result) => {
            if (error) return response.status(500).json({success: false, message: "Internal server error"})
            if (result.length > 0) {
                return response.status(200).json({success: true, result: result})
            } else {
                return response.status(404).json({success: false, message: "user not found"})
            }
        })        
    } catch (error) {
        console.log("Error in getSingleuser controller ",error.message)
        return response.status(500).json({success: false, message: "Internal server error"})
    }
}

export const message = (request, response) => {
    const { id } = request.params;
    const { receiver_id, text } = request.body;
    const filename = request.file?.filename ?? null;

    if (!id || !receiver_id) {
        return response
        .status(400)
        .json({ success: false, message: "Both sender and receiver id are required" });
    }

    const addMessage =
        "INSERT INTO messages(sender_id, receiver_id, text, file) VALUES(?,?,?,?)";

    database.query(addMessage, [id, receiver_id, text, filename], (error, result) => {
        if (error) {
            console.log("Error in message controller", error.message);
            return response.status(500).json({ success: false, message: "Internal server error" });
        }

        // Build the object the client expects
       const newMessage = {
            id: result.insertId,
            sender_id: Number(id),
            receiver_id: Number(receiver_id),
            text,
            file: filename,
            is_read: 0,
            created_at: new Date().toISOString(),
        };

        // Emit to the receiver
        const receiverSocketId = getReceiverSocketId(receiver_id);
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("message", newMessage);
        }
        // Emit to the sender too (other tabs/devices)
        const senderSocketId = getReceiverSocketId(id);
        if (senderSocketId) {
            io.to(senderSocketId).emit("message", newMessage);
        }
        return response.status(200).json({ success: true, message: "Message sent" });
    });
};

export const getMessages = (request,response) => {
    const { id } = request.params
    const { receiver_id } = request.query
    if (!id || !receiver_id) {
        return response.status(400).json({success: false, message: "Error occured"})
    }

    try {
        const messages = `
            SELECT id,sender_id, receiver_id, text, file, is_read, created_at
            FROM messages
            WHERE (sender_id = ? AND receiver_id = ?)
            OR (sender_id = ? AND receiver_id = ?)
            ORDER BY created_at ASC
        `;

        database.query(messages, [id, receiver_id, receiver_id, id], (error, result) => {
            if (error) {
                console.log("Error in getMessage query ", error.message);
                return response.status(500).json({ success: false, message: "Internal server error" });
            }

            return response.status(200).json({ success: true, result: result });
        });
    } catch (error) {
        console.log("Error in getMessage Controller ", error.message);
        return response.status(500).json({ success: false, message: "Internal server error" });
    }
}

export const getChatList = (request,response) => {
    const { id } = request.params
    try {
        const chatList = `
            SELECT users.user_id,
                users.firstName,
                users.lastName,
                users.profile,
                last_msg.text       AS last_text,
                last_msg.file       AS last_file,
                last_msg.sender_id  AS last_sender_id,
                last_msg.created_at AS last_time,
                (SELECT COUNT(*)
                    FROM messages
                    WHERE sender_id = users.user_id
                    AND receiver_id = ?
                    AND is_read = FALSE) AS unread
            FROM users
            JOIN messages last_msg ON last_msg.id = (
                SELECT t.id
                FROM messages t
                WHERE (t.sender_id = ? AND t.receiver_id = users.user_id)
                OR (t.sender_id = users.user_id AND t.receiver_id = ?)
                ORDER BY t.created_at DESC, t.id DESC
                LIMIT 1
            )
            WHERE users.user_id <> ?
            ORDER BY last_msg.created_at DESC  
        `   
        database.query(chatList,[id,id,id,id], (error,result) => {
            if (error) return response.status(500).json({success: false, message: "Internal server error"})
            if (result.length > 0) {
                return response.status(200).json({success: true, result: result})
            } else {
                return response.status(404).json({success: false, result: result})
            }
        })     
    } catch (error) {
        console.log("Error in chat list controller ", error.message)
        return response.status(500).json({success: false, message: "Internal server error"})
    }
}

export const readMessages = (request,response) => {
    const { id } = request.params
    try {
        const readMessage = "UPDATE messages SET is_read = TRUE WHERE reciever_id = ?"
        database.query(readMessage, [id], (error, result) => {
            if (error) return response.status(500).json({success: false, message: "Internal server error"})
            return response.status(200).json({success: true})
        })        
    } catch (error) {
        console.log("Error in readMessage controller ", error.message)
        return response.status(500).json({success: false, message: "Internal server error"})
    }
}