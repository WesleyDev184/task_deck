import { Button } from '@/components/ui/button'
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
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react'
import { useQueryState } from 'nuqs'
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

  const [currentPage, setCurrentPage] = useQueryState('page', {
    defaultValue: 1,
    parse: value => parseInt(value, 10) || 1,
    serialize: value => String(value),
  })

  const [searchQuery, setSearchQuery] = useQueryState('search', {
    defaultValue: '',
    parse: value => value || '',
    serialize: value => value || '',
  })

  const [inputValue, setInputValue] = useState(searchQuery)

  const pageSize = 20

  const { data: tasks } = useSuspenseQuery(
    TasksQuery({
      page: currentPage,
      size: pageSize,
      ...(searchQuery && { search: searchQuery }),
    }),
  )
  const updateTaskMutation = useUpdateTaskMutation()
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null)

  const handleSearch = useCallback(() => {
    setSearchQuery(inputValue)
    if (currentPage !== 1) {
      setCurrentPage(1)
    }
  }, [inputValue, setSearchQuery, setCurrentPage, currentPage])

  const handleClearSearch = useCallback(() => {
    setInputValue('')
    setSearchQuery('')
    if (currentPage !== 1) {
      setCurrentPage(1)
    }
  }, [setSearchQuery, setCurrentPage, currentPage])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        handleSearch()
      }
    },
    [handleSearch],
  )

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
    <div className='w-full h-full flex flex-col gap-3 sm:gap-6 p-3 sm:p-6 bg-secondary rounded-xl'>
      {/* Header */}
      <div className='flex flex-col items-start gap-3 sm:gap-4'>
        <div className='flex items-center gap-2 sm:gap-3'>
          <div className='h-3 w-3 sm:h-4 sm:w-4 rounded-full bg-primary'></div>
          <h1 className='text-lg sm:text-xl font-semibold'>
            Board de Tarefas - {userName}
          </h1>
        </div>
        <span className='text-xs sm:text-sm text-muted-foreground'>
          Gerencie suas tarefas de forma visual
        </span>

        {/* Search Field */}
        <div className='w-full max-w-md relative'>
          <div className='flex gap-2 items-center'>
            <div className='relative flex-1 flex items-center'>
              <input
                type='text'
                placeholder='Buscar tarefas...'
                value={inputValue}
                onChange={e => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                className='w-full pl-9 pr-9 py-2 rounded-md border border-input bg-background text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50'
              />
              {inputValue && (
                <button
                  onClick={handleClearSearch}
                  className='absolute right-3 text-muted-foreground hover:text-foreground transition-colors'
                  title='Limpar busca'
                >
                  <X className='w-4 h-4' />
                </button>
              )}
            </div>
            <Button
              size={'icon'}
              onClick={handleSearch}
              title='Buscar'
              className='shrink-0'
            >
              <Search className='w-4 h-4' />
            </Button>
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className='flex overflow-x-auto gap-3 sm:gap-4 flex-1 pb-2 justify-start sm:justify-center max-h-full min-h-0'>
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
            <div className='bg-card rounded-lg p-2.5 sm:p-3 shadow-2xl border border-ring scale-105 ring-2 ring-primary/50 w-72 sm:w-80 cursor-grabbing'>
              {(() => {
                const task = getTaskById(activeTaskId)
                if (!task) return null
                return <BoardCard task={task} />
              })()}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Pagination Controls */}
      <div className='flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-0 pt-3 sm:pt-4 border-t border-muted'>
        <div className='text-xs sm:text-sm text-muted-foreground text-center sm:text-left'>
          Página {currentPage} de {tasks?.totalPages || 1} • Total:{' '}
          {tasks?.total || 0} tarefas
        </div>

        <div className='flex items-center gap-2 flex-wrap justify-center'>
          <button
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className='flex items-center gap-1 px-2 sm:px-3 py-1.5 sm:py-2 rounded-md border border-input hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-xs sm:text-sm'
          >
            <ChevronLeft className='w-3 h-3 sm:w-4 sm:h-4' />
            <span className='hidden sm:inline'>Anterior</span>
          </button>

          <div className='flex items-center gap-1'>
            {Array.from(
              { length: Math.min(tasks?.totalPages || 1, 5) },
              (_, i) => {
                const totalPages = tasks?.totalPages || 1
                if (totalPages <= 5) return i + 1

                // Show first page, current page -1, current, current +1, and last page
                if (currentPage <= 3) return i + 1
                if (currentPage >= totalPages - 2) return totalPages - 4 + i
                return currentPage - 2 + i
              },
            ).map(page => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-md text-xs sm:text-sm font-medium transition-colors ${
                  currentPage === page
                    ? 'bg-primary text-primary-foreground'
                    : 'border border-input hover:bg-accent'
                }`}
              >
                {page}
              </button>
            ))}
          </div>

          <button
            onClick={() =>
              setCurrentPage(Math.min(tasks?.totalPages || 1, currentPage + 1))
            }
            disabled={currentPage === (tasks?.totalPages || 1)}
            className='flex items-center gap-1 px-2 sm:px-3 py-1.5 sm:py-2 rounded-md border border-input hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-xs sm:text-sm'
          >
            <span className='hidden sm:inline'>Próxima</span>
            <ChevronRight className='w-3 h-3 sm:w-4 sm:h-4' />
          </button>
        </div>
      </div>
    </div>
  )
}
