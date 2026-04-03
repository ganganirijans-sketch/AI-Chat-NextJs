'use client'
import { createContext, useContext, useCallback, useState, useEffect } from "react";
import { getAllChats, getUser } from "@/lib/storage";

const ChatContext = createContext(null);

export const ChatProvider = ({ children }) => {
    const [chats, setChats] = useState([]);
    const [currentUser, setCurrentUser] = useState(null);

    const refreshChats = useCallback(() => {
        const user = getUser()
        setCurrentUser(user);
        setChats(user ? getAllChats() : []);
    }, []);

    useEffect(() => {
        refreshChats();
    }, [refreshChats]);

    return (
        <ChatContext.Provider value={{ chats, refreshChats, currentUser }}>
            {children}
        </ChatContext.Provider>
    );
}

export function useChats() {
    const context = useContext(ChatContext);
    if (!context) {
        throw new Error("useChat must be used within a ChatProvider");
    }
    return context;
}

