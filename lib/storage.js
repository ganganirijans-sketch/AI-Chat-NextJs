const USER_KEY  = "gpt_user";


export function getUser() {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function setUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearUser() {
  localStorage.removeItem(USER_KEY);
}

// ── Chats ─────────────────────────────────────────────

function getChatsKey(){
  const user = getUser();
  console.log(getUser())
  if(!user) return null;
  return `gpt_chats_${user.name}`;
}
export function getAllChats() {
  if (typeof window === "undefined") return [];
  const key = getChatsKey();
  if (!key) return [];
  const raw = localStorage.getItem(key);
  if (!raw) return [];
  return JSON.parse(raw).sort((a, b) => b.updatedAt - a.updatedAt);
}

export function getChatById(id) {
  return getAllChats().find((c) => c.id === id) || null;
}


export function saveChat(chat) {
  const key = getChatsKey();
  if (!key) return [];

  const chats = getAllChats()
  const idx = chats.findIndex((c) => c.id === chat.id);
  if (idx >= 0) chats[idx] = chat;
  else chats.push(chat);
  
  localStorage.setItem(key, JSON.stringify(chats));
}

export function deleteChat(id) {
  const key = getChatsKey();
  if (!key) return [];
  const chats = getAllChats().filter((c) => c.id !== id);
  localStorage.setItem(key, JSON.stringify(chats));
}

export function createChat(id, firstMessage) {
  const title = 'New Chat';
  const chat = {
    id,
    title,
    messages: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  saveChat(chat);
  return chat;
}

export function addMessageToChat(chatId, message) {
  const chat = getChatById(chatId);
  if (!chat) return null;
  chat.messages.push(message);
  chat.updatedAt = Date.now();
  saveChat(chat);
  return chat;
}

export function clearAllChats() {
  const key = getChatsKey();
  if (!key) return;
  localStorage.removeItem(key);
}
