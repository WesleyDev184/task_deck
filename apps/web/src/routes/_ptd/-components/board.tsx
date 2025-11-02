import type { Task } from '@/http/task/dto/task-dto'
import { TaskStatusEnum } from '@/http/task/enums/task-status.enum'
import { TasksQuery, useUpdateTaskMutation } from '@/http/task/task-query'
import { STATUS_COLORS } from '@/utils/color-state'
import { STATUS_LABELS } from '@/utils/label-convert'
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { useSuspenseQuery } from '@tanstack/react-query'
import { useCallback, useState } from 'react'
import { BoardCard } from './board-card'
import { BoardColumn } from './board-column'

interface BoardProps {
  userName: string
}

export function Board({ userName }: BoardProps) {
  const columns = Object.values(TaskStatusEnum).map(status => ({
    key: status,
    label: STATUS_LABELS[status],
  }))

  const { data: tasks } = useSuspenseQuery(TasksQuery({ page: 1, size: 20 }))
  const updateTaskMutation = useUpdateTaskMutation()
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {
        delay: 100, // Delay de 100ms antes de iniciar o drag
        tolerance: 8, // Tolerância de 8px de movimento
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 100,
        tolerance: 8,
      },
    }),
  )

  const getTasksByStatus = (status: TaskStatusEnum) => {
    return tasks?.data.filter(task => task.status === status) ?? []
  }

  const getTaskById = (taskId: string): Task | undefined => {
    return tasks?.data.find(t => t.id === taskId)
  }

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveTaskId(event.active.id as string)
  }, [])

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event
      setActiveTaskId(null)

      if (!over) {
        return
      }

      const taskId = active.id as string
      const newStatus = over.id as TaskStatusEnum

      const task = tasks?.data.find(t => t.id === taskId)

      if (task && task.status !== newStatus) {
        updateTaskMutation.mutate({
          id: taskId,
          data: { status: newStatus },
        })
      }
    },
    [tasks?.data, updateTaskMutation],
  )

  return (
    <div className='w-full h-full flex flex-col gap-6 p-6 bg-secondary rounded-xl'>
      {/* Header */}
      <div className='flex flex-col items-start gap-2'>
        <div className='flex items-center gap-3'>
          <div className='h-4 w-4 rounded-full bg-primary'></div>
          <h1 className='text-xl font-semibold'>
            Board de Tarefas - {userName}
          </h1>
        </div>
        <span className='text-sm text-muted-foreground'>
          Gerencie suas tarefas de forma visual
        </span>
      </div>

      {/* Kanban Board */}
      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className='flex overflow-x-auto gap-4 flex-1 pb-2 justify-center max-h-full'>
          {columns.map(column => {
            const tasksRes = getTasksByStatus(column.key as TaskStatusEnum)

            return (
              <BoardColumn
                key={column.key}
                id={column.key as TaskStatusEnum}
                label={column.label}
                colorDot={STATUS_COLORS[column.key as TaskStatusEnum]}
                count={tasksRes.length}
              >
                {tasksRes.map(task => (
                  <BoardCard key={task.id} task={task} />
                ))}
              </BoardColumn>
            )
          })}
        </div>
        <DragOverlay>
          {activeTaskId ? (
            <div className='bg-card rounded-lg p-3 shadow-2xl border border-ring scale-105 ring-2 ring-primary/50 w-80 cursor-grabbing'>
              {(() => {
                const task = getTaskById(activeTaskId)
                if (!task) return null
                return <BoardCard task={task} />
              })()}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  )
}
