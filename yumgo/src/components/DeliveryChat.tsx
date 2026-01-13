import { getSocket } from "@/lib/socket";
import { IMessage } from "@/models/message.model";
import axios from "axios";
import { Loader2, Send, Sparkle } from "lucide-react";
import mongoose from "mongoose";
import { AnimatePresence } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
type props = {
    orderId: mongoose.Types.ObjectId;
    deliveryBoyId: mongoose.Types.ObjectId;
};
const DeliveryChat = ({ orderId, deliveryBoyId }: props) => {
    const [loading, setLoading] = useState(false);
    const [newMessage, setNewMessage] = useState("");
    const [messages, setMessages] = useState<IMessage[]>([]);
    const chatBoxRef = useRef<HTMLDivElement>(null);
    const [suggestions, setSuggestions] = useState([]);
    useEffect((): any => {
        const socket = getSocket();
        socket.emit("join-room", orderId);
        socket.on("send-message", (message) => {
            if (message.roomId === orderId) {
                setMessages((prev): any => [...prev!, message]);
            }
        });
        return () => socket.off("send-message");
    }, []);

    const sendMessage = () => {
        const socket = getSocket();
        const message = {
            roomId: orderId,
            text: newMessage,
            senderId: deliveryBoyId,
            time: new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
            }),
        };
        socket.emit("send-message", message);

        setNewMessage("");
    };

    useEffect(() => {
        chatBoxRef.current?.scrollTo({
            top: chatBoxRef.current.scrollHeight,
            behavior: "smooth",
        });
    }, [messages]);

    useEffect(() => {
        const getAllMessages = async () => {
            try {
                const result = await axios.post("/api/chat/messages", { roomId: orderId });
                setMessages(result.data);
            } catch (error) {
                console.log(error);
            }
        };
        getAllMessages();
    }, []);
    const getSuggestion = async () => {
        setLoading(true);
        try {
            const lastMessage = messages?.filter((m) => m.senderId !== deliveryBoyId).at(-1);
            const result = await axios.post("/api/chat/ai-suggestions", {
                messages: lastMessage?.text,
                role: "delivery_boy",
            });
            setSuggestions(result.data);
            setLoading(false);
        } catch (error) {
            setLoading(false);
            console.log(error);
        }
    };
    return (
        <div className="bg-white rounded-3xl shadow-lg border p-4 h-107.5 flex flex-col ">
            <div className="flex justify-between items-center mb-3">
                <span className="font-semibold text-gray-700 text-sm">Quick Replies</span>
                <motion.button
                    whileTap={{ scale: 0.9 }}
                    className="px-3 py-1 text-xs flex items-center gap-1 bg-purple-100 text-purple-700 rounded-full shadow-sm border border-purple-200 cursor-pointer"
                    onClick={getSuggestion}
                    disabled={loading}
                >
                    <Sparkle size={14} />
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "AI Suggest"}
                </motion.button>
            </div>
            <div className="flex gap-2 flex-wrap mb-3">
                {suggestions.map((s, i) => (
                    <motion.div
                        key={i}
                        whileTap={{ scale: 0.92 }}
                        className="px-3 py-1 text-xs bg-green-50 border border-green-200 text-green-700 rounded-full cursor-pointer"
                        onClick={() => setNewMessage(s)}
                    >
                        {s}
                    </motion.div>
                ))}
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-3" ref={chatBoxRef}>
                <AnimatePresence>
                    {messages?.map((msg, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className={`flex ${msg.senderId == deliveryBoyId ? "justify-end" : "justify-start"}`}
                        >
                            <div
                                className={`px-4 py-2 max-w-[75%] rounded-2xl shadow ${
                                    msg.senderId === deliveryBoyId
                                        ? "bg-green-600 text-white rounded-br-none"
                                        : "bg-gray-100 text-gray-800 rounded-bl-none"
                                }`}
                            >
                                <p className="">{msg.text}</p>
                                <p className="text-[10px] opacity-70 mt-1 text-right">{msg.time}</p>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
            <div className="flex gap-2 mt-3 border-t pt-3">
                <input
                    type="text"
                    placeholder="Type a Message..."
                    className="flex-1 bg-gray-100 px-4 py-2 rounded-xl outline-none focus:ring-2 focus:ring-green-500"
                    onChange={(e) => setNewMessage(e.target.value)}
                    value={newMessage}
                />
                <button
                    className="bg-green-600 hover:bg-green-700 p-3 rounded-xl text-white cursor-pointer"
                    onClick={sendMessage}
                >
                    <Send size={18} />
                </button>
            </div>
        </div>
    );
};

export default DeliveryChat;
