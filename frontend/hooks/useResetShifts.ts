import { resetShifts } from "@/lib/api/shift";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useResetShifts() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: resetShifts,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shift"] });
    },
  });
}
