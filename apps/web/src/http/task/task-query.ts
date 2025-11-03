import {
  queryOptions,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'
import { toast } from 'sonner'
import { AxiosInstance } from '../axios-instance'
import type { PaginatedResponseDto, PaginationDto } from '../generics'
import type { CreateTaskDto, Task, UpdateTaskDto } from './dto/task-dto'

export function TasksQuery(params: PaginationDto) {
  return queryOptions<PaginatedResponseDto<Task>>({
    queryKey: ['tasks', params.page, params.size, params.search],
    queryFn: async () => {
      const response = await AxiosInstance.get<PaginatedResponseDto<Task>>(
        '/tasks',
        {
          params,
        },
      )
      return response.data
    },
  })
}

export function TaskQuery(id: string) {
  return queryOptions<Task>({
    queryKey: ['task', id],
    queryFn: async () => {
      const response = await AxiosInstance.get<Task>(`/tasks/${id}`)
      return response.data
    },
  })
}

export function useDeleteTaskMutation() {
  const queryClient = useQueryClient()

  return useMutation<void, Error, string>({
    mutationFn: async (id: string) => {
      await AxiosInstance.delete(`/tasks/${id}`)
    },
    onSuccess: (_, id: string) => {
      queryClient.removeQueries({
        queryKey: ['task', id],
      })

      queryClient.invalidateQueries({
        queryKey: ['tasks'],
      })

      toast.success('Tarefa deletada com sucesso!')
    },
  })
}

// cria a task
export function useCreateTaskMutation() {
  return useMutation<void, Error, { data: CreateTaskDto }>({
    mutationFn: async ({ data }) => {
      await AxiosInstance.post('/tasks', data)
    },
    onSuccess: () => {
      toast.success('Tarefa criada com sucesso!')
    },
  })
}

// atualiza a task
export function useUpdateTaskMutation() {
  const queryClient = useQueryClient()

  type Context = {
    previousTasks: PaginatedResponseDto<Task> | undefined
    previousTask: Task | undefined
  }

  return useMutation<void, Error, { id: string; data: UpdateTaskDto }, Context>(
    {
      mutationFn: async ({ id, data }) => {
        await AxiosInstance.patch(`/tasks/${id}`, data)
      },
      onMutate: async ({ id, data }) => {
        await queryClient.cancelQueries({
          queryKey: ['tasks'],
        })
        await queryClient.cancelQueries({
          queryKey: ['task', id],
        })

        const previousTasks = queryClient.getQueryData<
          PaginatedResponseDto<Task>
        >(['tasks'])
        const previousTask = queryClient.getQueryData<Task>(['task', id])

        queryClient.setQueryData(['task', id], (old: Task | undefined) => {
          if (!old) return old
          return {
            ...old,
            ...data,
            updatedAt: new Date(),
          }
        })

        queryClient.setQueryData(
          ['tasks'],
          (old: PaginatedResponseDto<Task> | undefined) => {
            if (!old) return old
            return {
              ...old,
              data: old.data.map(task =>
                task.id === id
                  ? {
                      ...task,
                      ...data,
                      updatedAt: new Date(),
                    }
                  : task,
              ),
            }
          },
        )

        return { previousTasks, previousTask }
      },

      onError: (_, { id }, context) => {
        if (context?.previousTasks) {
          queryClient.setQueryData(['tasks'], context.previousTasks)
        }
        if (context?.previousTask) {
          queryClient.setQueryData(['task', id], context.previousTask)
        }

        toast.error('Erro ao atualizar tarefa. Tente novamente.')
      },

      onSuccess: (_, { id }) => {
        queryClient.invalidateQueries({
          queryKey: ['task', id],
        })

        queryClient.invalidateQueries({
          queryKey: ['tasks'],
        })
      },
    },
  )
}
