import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { User } from "@/types";

export function useUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const searchUsers = async (query: string = "") => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(
        `/users?search=${encodeURIComponent(query)}`
      );
      setUsers(response.data.users);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  const createConversation = async (participantId: string) => {
    try {
      const response = await api.post("/conversations", {
        participantId: participantId,
      });
      return response.data.conversation;
    } catch (err: any) {
      console.error("Create conversation error:", err);
      throw new Error(
        err.response?.data?.message || "Failed to create conversation"
      );
    }
  };

  useEffect(() => {
    searchUsers();
  }, []);

  return {
    users,
    loading,
    error,
    searchUsers,
    createConversation,
  };
}
