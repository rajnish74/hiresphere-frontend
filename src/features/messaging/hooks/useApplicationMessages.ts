import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { messagingService } from "@/services/messagingService";
import { getErrorMessage } from "@/lib/errors";
import type {
  ApplicationMessageDTO,
  MessageThreadDTO,
} from "@/types/messaging";

const threadKey = (applicationId: number) =>
  ["application", "messages", applicationId] as const;

export function useApplicationMessages(applicationId: number) {
  return useQuery<MessageThreadDTO>({
    queryKey: threadKey(applicationId),
    queryFn: () => messagingService.getThread(applicationId),
    enabled: applicationId > 0,
  });
}

export function useSendApplicationMessage(applicationId: number) {
  const queryClient = useQueryClient();
  return useMutation<ApplicationMessageDTO, Error, string>({
    mutationFn: (body: string) =>
      messagingService.sendMessage(applicationId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: threadKey(applicationId) });
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Could not send message."));
    },
  });
}
