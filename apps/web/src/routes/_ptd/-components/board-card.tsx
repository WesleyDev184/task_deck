import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from '@/components/ui/context-menu'
import { EmailsQuery } from '@/http/auth/auth.query'
import type { Task } from '@/http/task/dto/task-dto'
import { TaskPriorityEnum } from '@/http/task/enums/task-priority.enum'
import { TaskStatusEnum } from '@/http/task/enums/task-status.enum'
import {
  useDeleteTaskMutation,
  useUpdateTaskMutation,
} from '@/http/task/task-query'
import { PRIORITY_COLORS, STATUS_COLORS } from '@/utils/color-state'
import { PRIORITY_LABELS, STATUS_LABELS } from '@/utils/label-convert'
import { cn } from '@/utils/utils'
import { useDraggable } from '@dnd-kit/core'
import { useSuspenseQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { ChartBarIncreasingIcon, Pen, SwatchBook, Trash } from 'lucide-react'

interface BoardCardProps {
  task: Task
}

export function BoardCard({ task }: BoardCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    isDragging: isNodeDragging,
  } = useDraggable({
    id: task.id,
  })
  const priority = task.priority as TaskPriorityEnum
  const priorityColor = PRIORITY_COLORS[priority]
  const priorityLabel = PRIORITY_LABELS[priority]
  const deleteTaskMutation = useDeleteTaskMutation()
  const updateTaskMutation = useUpdateTaskMutation()
  const assigneesIds = [...task?.assignees.map(assignee => assignee.userId)]
  const { data: emailMap } = useSuspenseQuery(EmailsQuery(assigneesIds))

  const handleDeleteTask = () => {
    deleteTaskMutation.mutate(task.id)
  }

  const handleUpdateStatus = (status: TaskStatusEnum) => {
    updateTaskMutation.mutate({ id: task.id, data: { status } })
  }

  const handleUpdatePriority = (priority: TaskPriorityEnum) => {
    updateTaskMutation.mutate({ id: task.id, data: { priority } })
  }

  return (
    <ContextMenu>
      <ContextMenuTrigger>
        <Link to={'/task/$taskId'} params={{ taskId: task.id }}>
          <div
            ref={setNodeRef}
            {...listeners}
            {...attributes}
            className={cn(
              'bg-card rounded-lg p-2.5 sm:p-3 shadow border',
              isNodeDragging
                ? 'invisible'
                : 'border-border hover:shadow-md hover:border-ring cursor-grab active:cursor-grabbing',
            )}
          >
            <h3 className='font-semibold text-xs sm:text-sm mb-1.5 sm:mb-2 line-clamp-2 text-foreground'>
              {task.title}
            </h3>

            <p className='text-xs text-muted-foreground mb-2 sm:mb-3 line-clamp-2'>
              {task.description}
            </p>

            <div className='flex items-center justify-between gap-2 mt-2'>
              <span
                className={`text-xs px-1.5 sm:px-2 py-0.5 rounded-md font-medium ${priorityColor}`}
              >
                {priorityLabel}
              </span>

              <div className='ml-auto flex -space-x-2'>
                {task.assignees.slice(0, 2).map(assignee => {
                  const email = emailMap[assignee.userId]
                  const username = email?.split('@')[0] || 'Unknown'
                  const initials = username.slice(0, 2).toUpperCase()
                  return (
                    <Avatar
                      key={assignee.userId}
                      className='h-6 w-6 sm:h-8 sm:w-8 text-primary border-2 border-card'
                    >
                      <AvatarFallback className='text-xs'>
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                  )
                })}
                {task.assignees.length > 2 && (
                  <div className='h-6 w-6 sm:h-8 sm:w-8 text-primary rounded-full bg-muted border-2 border-card flex items-center justify-center text-xs font-medium'>
                    +{task.assignees.length - 2}
                  </div>
                )}
              </div>
            </div>
          </div>
        </Link>
      </ContextMenuTrigger>
      <ContextMenuContent className='w-48'>
        <ContextMenuSub>
          <ContextMenuSubTrigger inset>
            <SwatchBook className='mr-2 h-4 w-4 text-primary' />
            Status
          </ContextMenuSubTrigger>
          <ContextMenuSubContent className='w-44'>
            <ContextMenuItem
              disabled={task.status === TaskStatusEnum.TODO}
              onClick={() => handleUpdateStatus(TaskStatusEnum.TODO)}
            >
              <div
                className={cn(
                  STATUS_COLORS[TaskStatusEnum.TODO],
                  'h-3 w-3 rounded-full',
                )}
              />
              {STATUS_LABELS[TaskStatusEnum.TODO]}
            </ContextMenuItem>
            <ContextMenuItem
              disabled={task.status === TaskStatusEnum.IN_PROGRESS}
              onClick={() => handleUpdateStatus(TaskStatusEnum.IN_PROGRESS)}
            >
              <div
                className={cn(
                  STATUS_COLORS[TaskStatusEnum.IN_PROGRESS],
                  'h-3 w-3 rounded-full',
                )}
              />
              {STATUS_LABELS[TaskStatusEnum.IN_PROGRESS]}
            </ContextMenuItem>
            <ContextMenuItem
              disabled={task.status === TaskStatusEnum.REVIEW}
              onClick={() => handleUpdateStatus(TaskStatusEnum.REVIEW)}
            >
              <div
                className={cn(
                  STATUS_COLORS[TaskStatusEnum.REVIEW],
                  'h-3 w-3 rounded-full',
                )}
              />
              {STATUS_LABELS[TaskStatusEnum.REVIEW]}
            </ContextMenuItem>
            <ContextMenuItem
              disabled={task.status === TaskStatusEnum.DONE}
              onClick={() => handleUpdateStatus(TaskStatusEnum.DONE)}
            >
              <div
                className={cn(
                  STATUS_COLORS[TaskStatusEnum.DONE],
                  'h-3 w-3 rounded-full',
                )}
              />
              {STATUS_LABELS[TaskStatusEnum.DONE]}
            </ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuSub>
          <ContextMenuSubTrigger inset>
            <ChartBarIncreasingIcon className='mr-2 h-4 w-4 text-emerald-500' />
            Prioridade
          </ContextMenuSubTrigger>
          <ContextMenuSubContent className='w-44'>
            <ContextMenuItem
              disabled={task.priority === TaskPriorityEnum.LOW}
              onClick={() => handleUpdatePriority(TaskPriorityEnum.LOW)}
            >
              <div
                className={cn(
                  PRIORITY_COLORS[TaskPriorityEnum.LOW],
                  'h-3 w-3 rounded-full',
                )}
              />
              {PRIORITY_LABELS[TaskPriorityEnum.LOW]}
            </ContextMenuItem>
            <ContextMenuItem
              disabled={task.priority === TaskPriorityEnum.MEDIUM}
              onClick={() => handleUpdatePriority(TaskPriorityEnum.MEDIUM)}
            >
              <div
                className={cn(
                  PRIORITY_COLORS[TaskPriorityEnum.MEDIUM],
                  'h-3 w-3 rounded-full',
                )}
              />
              {PRIORITY_LABELS[TaskPriorityEnum.MEDIUM]}
            </ContextMenuItem>
            <ContextMenuItem
              disabled={task.priority === TaskPriorityEnum.HIGH}
              onClick={() => handleUpdatePriority(TaskPriorityEnum.HIGH)}
            >
              <div
                className={cn(
                  PRIORITY_COLORS[TaskPriorityEnum.HIGH],
                  'h-3 w-3 rounded-full',
                )}
              />
              {PRIORITY_LABELS[TaskPriorityEnum.HIGH]}
            </ContextMenuItem>
            <ContextMenuItem
              disabled={task.priority === TaskPriorityEnum.URGENT}
              onClick={() => handleUpdatePriority(TaskPriorityEnum.URGENT)}
            >
              <div
                className={cn(
                  PRIORITY_COLORS[TaskPriorityEnum.URGENT],
                  'h-3 w-3 rounded-full',
                )}
              />
              {PRIORITY_LABELS[TaskPriorityEnum.URGENT]}
            </ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuSeparator />
        <ContextMenuItem inset asChild>
          <Link
            to={'/task/$taskId'}
            params={{ taskId: task.id }}
            search={{
              editTaskOpen: 'true',
            }}
            className='w-full'
          >
            <Pen className='mr-2 h-4 w-4 text-yellow-500' />
            Editar
          </Link>
        </ContextMenuItem>

        <ContextMenuItem inset asChild>
          <button
            type='button'
            className='w-full'
            disabled={deleteTaskMutation.isPending}
            onClick={handleDeleteTask}
          >
            <Trash className='mr-2 h-4 w-4 text-destructive' />
            {deleteTaskMutation.isPending ? 'Deletando...' : 'Deletar'}
          </button>
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}
