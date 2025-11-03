import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { EmailsQuery } from '@/http/auth/auth.query'
import type { Task } from '@/http/task/dto/task-dto'
import { TaskPriorityEnum } from '@/http/task/enums/task-priority.enum'
import { TaskStatusEnum } from '@/http/task/enums/task-status.enum'
import { PRIORITY_COLORS, STATUS_COLORS } from '@/utils/color-state'
import { PRIORITY_LABELS, STATUS_LABELS } from '@/utils/label-convert'
import { cn } from '@/utils/utils'
import { useSuspenseQuery } from '@tanstack/react-query'

type TaskInformationProps = {
  task: Task
  inSheet?: boolean
}

export function TaskInformation({
  task,
  inSheet = false,
}: TaskInformationProps) {
  const assigneesIds = [...task?.assignees.map(assignee => assignee.userId)]
  const { data: emailMap } = useSuspenseQuery(EmailsQuery(assigneesIds))

  const containerClasses = inSheet
    ? 'space-y-4 sm:space-y-6 max-w-full'
    : 'col-span-1 overflow-hidden bg-muted rounded-lg max-w-full h-full'

  const innerClasses = inSheet
    ? 'space-y-4 sm:space-y-6 overflow-y-auto max-w-full'
    : 'border rounded-lg p-3 sm:p-6 space-y-4 sm:space-y-6 h-full overflow-y-auto max-w-full'

  return (
    <div className={containerClasses}>
      <div className={innerClasses}>
        {/* Description */}
        <div className='max-w-full'>
          <h3 className='font-semibold mb-2 text-sm sm:text-base'>
            Description
          </h3>
          <p className='text-xs sm:text-sm text-muted-foreground wrap-break-word whitespace-pre-wrap'>
            {task.description}
          </p>
        </div>

        {/* Status */}
        <div>
          <h3 className='font-semibold mb-2 text-sm sm:text-base'>Status</h3>
          <div
            className={`text-xs sm:text-sm w-max px-2 py-0.5 rounded-md font-medium ${STATUS_COLORS[task.status as TaskStatusEnum]}`}
          >
            {STATUS_LABELS[task.status as TaskStatusEnum]}
          </div>
        </div>

        {/* Priority */}
        <div>
          <h3 className='font-semibold mb-2 text-sm sm:text-base'>Priority</h3>
          <div
            className={`text-xs sm:text-sm w-max px-2 py-0.5 rounded-md font-medium ${PRIORITY_COLORS[task.priority as TaskPriorityEnum]}`}
          >
            {PRIORITY_LABELS[task.priority as TaskPriorityEnum]}
          </div>
        </div>

        {/* Due Date */}
        <div>
          <h3 className='font-semibold mb-2 text-sm sm:text-base'>
            {new Date(task.dueAt) < new Date() ? 'Expirada em' : 'Expira em'}
          </h3>
          <p
            className={cn(
              'text-xs sm:text-sm',
              new Date(task.dueAt) < new Date()
                ? 'text-destructive'
                : 'text-muted-foreground',
            )}
          >
            {new Date(task.dueAt).toLocaleDateString('pt-BR', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>

        {/* Assignees */}
        <div className='max-w-full'>
          <h3 className='font-semibold mb-3 text-sm sm:text-base'>Assignees</h3>
          <div className='flex flex-col gap-2 w-full'>
            {assigneesIds && assigneesIds.length > 0 ? (
              assigneesIds.map(userId => {
                const email = emailMap[userId]
                const username = email?.split('@')[0] || 'Unknown'
                const initials = username.slice(0, 2).toUpperCase()

                return (
                  <div key={userId} className='flex items-center gap-2 min-w-0'>
                    <Avatar
                      className='h-6 w-6 sm:h-8 sm:w-8 text-primary text-xs font-medium shrink-0'
                      title={email}
                    >
                      <AvatarFallback className='bg-card'>
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <span className='text-xs sm:text-sm text-muted-foreground truncate min-w-0'>
                      {email}
                    </span>
                  </div>
                )
              })
            ) : (
              <p className='text-xs sm:text-sm text-muted-foreground'>
                No assignees
              </p>
            )}
          </div>
        </div>

        {/* Created */}
        <div>
          <h3 className='font-semibold mb-2'>Created</h3>
          <p className='text-sm text-muted-foreground'>
            {new Date(task.createdAt).toLocaleDateString('pt-BR', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>

        {/* Updated */}
        <div>
          <h3 className='font-semibold mb-2'>Updated</h3>
          <p className='text-sm text-muted-foreground'>
            {new Date(task.updatedAt).toLocaleDateString('pt-BR', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>
      </div>
    </div>
  )
}
