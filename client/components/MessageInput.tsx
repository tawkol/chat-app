"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Send, ImageIcon, Loader2 } from "lucide-react";
import { useSocket } from "@/contexts/SocketContext";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useRef, useState } from "react";
import { api } from "@/lib/api";

const messageSchema = z.object({
  content: z
    .string()
    .min(1, "Message cannot be empty")
    .max(1000, "Message is too long"),
});

type MessageFormData = z.infer<typeof messageSchema>;

interface MessageInputProps {
  conversationId: string;
  onSendMessage: (content: string) => void;
}

export function MessageInput({
  conversationId,
  onSendMessage,
}: Readonly<MessageInputProps>) {
  const { startTyping, stopTyping } = useSocket();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<MessageFormData>({
    resolver: zodResolver(messageSchema),
    defaultValues: { content: "" },
  });

  const content = watch("content");

  const onSubmit = async (data: MessageFormData) => {
    try {
      onSendMessage(data.content);
      reset();
      stopTyping(conversationId);
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  const handleInputChange = () => {
    if (content?.trim()) {
      startTyping(conversationId);
    } else {
      stopTyping(conversationId);
    }
  };

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file");
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5MB");
      return;
    }

    setIsUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      formData.append("conversationId", conversationId);

      await api.post("/messages/image", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      // Clear the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error) {
      console.error("Failed to upload image:", error);
      alert("Failed to upload image. Please try again.");
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleImageButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="p-4 border-t bg-background">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex items-end space-x-2"
      >
        <div className="flex-1 space-y-2">
          {errors.content && (
            <p className="text-sm text-destructive">{errors.content.message}</p>
          )}
          <div className="relative">
            <Textarea
              {...register("content")}
              placeholder="Type a message..."
              className="min-h-[40px] max-h-[120px] resize-none pr-12"
              onChange={handleInputChange}
            />
            <div className="absolute right-2 top-2 flex items-center space-x-1">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                title="Send image"
                onClick={handleImageButtonClick}
                disabled={isUploadingImage}
              >
                {isUploadingImage ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ImageIcon className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </div>
        <Button
          type="submit"
          size="sm"
          disabled={isSubmitting || isUploadingImage}
          className="h-10 w-10 p-0"
        >
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}
