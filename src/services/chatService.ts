import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  serverTimestamp, 
  doc, 
  updateDoc, 
  getDocs,
  deleteDoc
} from "firebase/firestore";
import { Message, ChatSession } from "../types";

export const createChatSession = async (userId: string, title: string) => {
  try {
    const docRef = await addDoc(collection(db, "chat_sessions"), {
      userId,
      title,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, "chat_sessions");
  }
};

export const saveMessage = async (sessionId: string, userId: string, role: "user" | "assistant", content: string, aiModel?: string) => {
  try {
    const sessionRef = doc(db, "chat_sessions", sessionId);
    await updateDoc(sessionRef, { updatedAt: serverTimestamp() });
    
    const messagesRef = collection(db, "chat_sessions", sessionId, "messages");
    return await addDoc(messagesRef, {
      sessionId,
      userId,
      role,
      content,
      aiModel: aiModel || null,
      timestamp: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `chat_sessions/${sessionId}/messages`);
  }
};

export const fetchUserSessions = (userId: string, callback: (sessions: ChatSession[]) => void) => {
  const path = "chat_sessions";
  const q = query(
    collection(db, path),
    where("userId", "==", userId)
  );
  
  return onSnapshot(q, (snapshot) => {
    const sessions = snapshot.docs.map(d => ({ 
      id: d.id, 
      ...d.data(),
      createdAt: d.data().createdAt?.toDate() || new Date(),
      updatedAt: d.data().updatedAt?.toDate() || new Date()
    } as ChatSession));
    
    // Sort in memory to avoid requiring a composite index
    sessions.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
    
    callback(sessions);
  }, (err) => {
    handleFirestoreError(err, OperationType.LIST, path);
  });
};

export const fetchSessionMessages = (sessionId: string, callback: (messages: Message[]) => void) => {
  const path = `chat_sessions/${sessionId}/messages`;
  const q = query(
    collection(db, "chat_sessions", sessionId, "messages"),
    orderBy("timestamp", "asc")
  );
  
  return onSnapshot(q, (snapshot) => {
    const messages = snapshot.docs.map(d => ({ 
      id: d.id, 
      ...d.data(),
      timestamp: d.data().timestamp?.toDate() || new Date()
    } as Message));
    callback(messages);
  }, (err) => {
    handleFirestoreError(err, OperationType.LIST, path);
  });
};

export const deleteSession = async (sessionId: string) => {
  try {
    await deleteDoc(doc(db, "chat_sessions", sessionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `chat_sessions/${sessionId}`);
  }
};

export const deleteAllUserSessions = async (userId: string) => {
  try {
    const q = query(collection(db, "chat_sessions"), where("userId", "==", userId));
    const snapshot = await getDocs(q);
    const deletePromises = snapshot.docs.map(d => deleteDoc(d.ref));
    await Promise.all(deletePromises);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `chat_sessions`);
  }
};
