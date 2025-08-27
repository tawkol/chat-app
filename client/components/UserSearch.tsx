"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Search, Plus, User } from "lucide-react";
import { useUsers } from "@/hooks/useUsers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

const searchSchema = z.object({
  query: z.string().min(1, "Please enter a search term"),
});

type SearchFormData = z.infer<typeof searchSchema>;

interface UserSearchProps {
  onSelectUser: (userId: string) => void;
  onClose: () => void;
  open: boolean;
}

export function UserSearch({ onSelectUser, onClose, open }: UserSearchProps) {
  const { users, loading, searchUsers, createConversation } = useUsers();
  const [creating, setCreating] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SearchFormData>({
    resolver: zodResolver(searchSchema),
    defaultValues: { query: "" },
  });

  const query = watch("query");

  const onSubmit = (data: SearchFormData) => {
    searchUsers(data.query);
  };

  const handleCreateConversation = async (userId: string) => {
    setCreating(userId);
    try {
      const conversation = await createConversation(userId);
      onSelectUser(conversation.id);
      onClose();
    } catch (error) {
      console.error("Failed to create conversation:", error);
    } finally {
      setCreating(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Start a New Chat
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                {...register("query")}
                type="text"
                placeholder="Search users..."
                className="pl-10"
              />
            </div>
            {errors.query && (
              <p className="text-sm text-destructive">{errors.query.message}</p>
            )}
          </form>

          <ScrollArea className="h-[300px]">
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
              </div>
            ) : users.length > 0 ? (
              <div className="space-y-2">
                {users.map((user) => (
                  <div
                    key={user.id}
                    className="flex items-center justify-between p-3 hover:bg-muted/50 rounded-md transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        <Avatar>
                          <AvatarImage src={user.avatar} alt={user.username} />
                          <AvatarFallback>
                            <User className="h-4 w-4" />
                          </AvatarFallback>
                        </Avatar>
                        {user.isOnline && (
                          <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-background rounded-full"></div>
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{user.username}</p>
                        <p className="text-sm text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                      {user.isOnline && (
                        <Badge variant="secondary" className="text-xs">
                          Online
                        </Badge>
                      )}
                    </div>
                    <Button
                      onClick={() => handleCreateConversation(user.id)}
                      disabled={creating === user.id}
                      size="sm"
                      variant="ghost"
                    >
                      {creating === user.id ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                      ) : (
                        <Plus className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                ))}
              </div>
            ) : query ? (
              <div className="text-center py-8 text-muted-foreground">
                <User className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No users found for &quot;{query}&quot;</p>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Search className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>Enter a search term to find users</p>
              </div>
            )}
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}
