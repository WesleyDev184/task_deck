import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { AxiosInstance } from '../axios-instance'

export const useCreateTaskCommentMutation = (taskId: string) => {
  const queryClient = useQueryClient()

  return useMutation<void, Error, string>({
    mutationFn: async (comment: string) => {
      await AxiosInstance.post(`/tasks/${taskId}/comments`, {
        content: comment,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['task', taskId],
      })

      toast.success('Comentário adicionado com sucesso!')
    },
  })
}
