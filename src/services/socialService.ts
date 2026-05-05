import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { 
  collection, 
  addDoc, 
  query, 
  orderBy, 
  onSnapshot, 
  serverTimestamp, 
  doc, 
  updateDoc, 
  increment,
  limit,
  deleteDoc
} from "firebase/firestore";
import { Post, Group, GroupMessage } from "../types";

// --- FEED ---

export const createPost = async (userId: string, userName: string, content: string, userPhoto?: string) => {
  try {
    return await addDoc(collection(db, "posts"), {
      userId,
      userName,
      userPhoto: userPhoto || null,
      content,
      likes: 0,
      type: 'user',
      timestamp: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, "posts");
  }
};

export const fetchPosts = (callback: (posts: Post[]) => void) => {
  const path = "posts";
  const q = query(collection(db, path), orderBy("timestamp", "desc"), limit(50));
  return onSnapshot(q, (snapshot) => {
    const posts = snapshot.docs.map(d => ({ 
      id: d.id, 
      ...d.data(),
      timestamp: d.data().timestamp?.toDate() || new Date()
    } as Post));
    callback(posts);
  }, (err) => {
    handleFirestoreError(err, OperationType.LIST, path);
  });
};

export const likePost = async (postId: string) => {
  try {
    const postRef = doc(db, "posts", postId);
    await updateDoc(postRef, { likes: increment(1) });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `posts/${postId}`);
  }
};

// --- GROUPS ---

export const createGroup = async (userId: string, name: string) => {
  try {
    return await addDoc(collection(db, "groups"), {
      name,
      creatorId: userId,
      memberCount: 1,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, "groups");
  }
};

export const fetchGroups = (callback: (groups: Group[]) => void) => {
  const path = "groups";
  const q = query(collection(db, path), orderBy("updatedAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const groups = snapshot.docs.map(d => ({ 
      id: d.id, 
      ...d.data(),
      updatedAt: d.data().updatedAt?.toDate() || new Date()
    } as Group));
    callback(groups);
  }, (err) => {
    handleFirestoreError(err, OperationType.LIST, path);
  });
};

export const sendGroupMessage = async (groupId: string, userId: string, userName: string, content: string) => {
  try {
    const groupRef = doc(db, "groups", groupId);
    await updateDoc(groupRef, { 
      updatedAt: serverTimestamp(),
      lastMessage: content 
    });
    
    return await addDoc(collection(db, "groups", groupId, "messages"), {
      userId,
      userName,
      content,
      timestamp: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `groups/${groupId}/messages`);
  }
};

export const fetchGroupMessages = (groupId: string, callback: (messages: GroupMessage[]) => void) => {
  const path = `groups/${groupId}/messages`;
  const q = query(collection(db, "groups", groupId, "messages"), orderBy("timestamp", "asc"));
  return onSnapshot(q, (snapshot) => {
    const messages = snapshot.docs.map(d => ({ 
      id: d.id, 
      ...d.data(),
      timestamp: d.data().timestamp?.toDate() || new Date()
    } as GroupMessage));
    callback(messages);
  }, (err) => {
    handleFirestoreError(err, OperationType.LIST, path);
  });
};
