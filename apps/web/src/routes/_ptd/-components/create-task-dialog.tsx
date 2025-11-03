'use client'

import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/ui/date-picker'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import type { CreateTaskDto } from '@/http/task/dto/task-dto'
import { createTaskDtoSchema } from '@/http/task/dto/task-dto'
import { TaskPriorityEnum } from '@/http/task/enums/task-priority.enum'
import { TaskStatusEnum } from '@/http/task/enums/task-status.enum'
import { useCreateTaskMutation } from '@/http/task/task-query'
import { PRIORITY_LABELS, STATUS_LABELS } from '@/utils/label-convert'
import { zodResolver } from '@hookform/resolvers/zod'
import { parseAsBoolean, useQueryState } from 'nuqs'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { AssigneesSelect } from './assignees-select'

type CreateTaskDialogProps = {
  children?: React.ReactNode
  status?: TaskStatusEnum
}

export function CreateTaskDialog({ children, status }: CreateTaskDialogProps) {
  const queryKey = status ? `createTaskOpen-${status}` : 'createTaskOpen'
  const [open, setOpen] = useQueryState(
    queryKey,
    parseAsBoolean.withDefault(false),
  )

  const createTaskMutation = useCreateTaskMutation()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
    watch,
  } = useForm<CreateTaskDto>({
    resolver: zodResolver(createTaskDtoSchema),
    defaultValues: {
      title: '',
      description: '',
      dueAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      priority:
        TaskPriorityEnum.LOW as unknown as (typeof TaskPriorityEnum)[keyof typeof TaskPriorityEnum],
      status: (status ||
        TaskStatusEnum.TODO) as unknown as (typeof TaskStatusEnum)[keyof typeof TaskStatusEnum],
      assigneeIds: [],
    },
  })

  useEffect(() => {
    if (open) {
      const statusToSet = status || TaskStatusEnum.TODO
      setValue(
        'status',
        statusToSet as unknown as (typeof TaskStatusEnum)[keyof typeof TaskStatusEnum],
      )
    }
  }, [open, status, setValue])

  const onSubmit = async (data: CreateTaskDto) => {
    try {
      await createTaskMutation.mutateAsync({
        data,
      })
      await setOpen(false)
      reset({
        title: '',
        description: '',
        dueAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        priority:
          TaskPriorityEnum.LOW as unknown as (typeof TaskPriorityEnum)[keyof typeof TaskPriorityEnum],
        status: (status ||
          TaskStatusEnum.TODO) as unknown as (typeof TaskStatusEnum)[keyof typeof TaskStatusEnum],
        assigneeIds: [],
      })
    } catch (error) {
      toast.error('Erro ao criar tarefa')
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className='max-w-2xl max-h-[90vh] overflow-y-auto'>
        <DialogHeader>
          <DialogTitle>Criar Tarefa</DialogTitle>
          <DialogDescription>
            Atualize os detalhes da sua tarefa
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className='space-y-4 sm:space-y-6'
        >
          <FieldGroup>
            <FieldSeparator className='*:data-[slot=field-separator-content]:bg-card'>
              Informações Básicas
            </FieldSeparator>

            {/* Title */}
            <Field>
              <FieldLabel htmlFor='title'>Título</FieldLabel>
              <Input
                id='title'
                type='text'
                placeholder='Título da tarefa'
                {...register('title')}
              />
              {errors.title && <FieldError>{errors.title.message}</FieldError>}
            </Field>

            {/* Description */}
            <Field>
              <FieldLabel htmlFor='description'>Descrição</FieldLabel>
              <Textarea
                id='description'
                placeholder='Descrição detalhada da tarefa'
                {...register('description')}
              />
              {errors.description && (
                <FieldError>{errors.description.message}</FieldError>
              )}
            </Field>
          </FieldGroup>

          <FieldGroup>
            <FieldSeparator className='*:data-[slot=field-separator-content]:bg-card'>
              Detalhes da Tarefa
            </FieldSeparator>

            <Field>
              <DatePicker
                prefix='createTaskDueDate'
                value={watch('dueAt')}
                onChange={date =>
                  setValue('dueAt', (date ?? undefined) as Date)
                }
                useQueryState={false}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor='priority'>Prioridade</FieldLabel>
              <Select
                value={watch('priority') || ''}
                onValueChange={value => setValue('priority', value as any)}
              >
                <SelectTrigger id='priority'>
                  <SelectValue placeholder='Selecione uma prioridade' />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(TaskPriorityEnum).map(priority => (
                    <SelectItem key={priority} value={priority}>
                      {PRIORITY_LABELS[priority]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.priority && (
                <FieldError>{errors.priority.message}</FieldError>
              )}
            </Field>

            {/* Status */}
            <Field>
              <FieldLabel htmlFor='status'>Status</FieldLabel>
              <Select
                value={watch('status') || ''}
                onValueChange={value => setValue('status', value as any)}
                disabled={!!status}
              >
                <SelectTrigger id='status'>
                  <SelectValue placeholder='Selecione um status' />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(TaskStatusEnum).map(status => (
                    <SelectItem key={status} value={status}>
                      {STATUS_LABELS[status]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.status && (
                <FieldError>{errors.status.message}</FieldError>
              )}
            </Field>

            {/* Assignees */}
            <Field>
              <FieldLabel htmlFor='assignees'>Designados</FieldLabel>
              <AssigneesSelect
                selectedIds={watch('assigneeIds') || []}
                onChange={ids => setValue('assigneeIds', ids)}
              />
              {errors.assigneeIds && (
                <FieldError>{errors.assigneeIds.message}</FieldError>
              )}
            </Field>
          </FieldGroup>
        </form>

        <DialogFooter>
          <Button
            type='button'
            variant='outline'
            onClick={() => setOpen(false)}
          >
            Cancelar
          </Button>
          <Button
            type='submit'
            disabled={isSubmitting}
            onClick={handleSubmit(onSubmit)}
          >
            {isSubmitting ? 'Salvando...' : 'Salvar Alterações'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
