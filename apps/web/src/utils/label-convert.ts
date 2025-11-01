import { TaskPriorityEnum } from '@/http/task/enums/task-priority.enum'
import { TaskStatusEnum } from '@/http/task/enums/task-status.enum'

export const PRIORITY_LABELS: Record<TaskPriorityEnum, string> = {
  [TaskPriorityEnum.LOW]: 'Baixa',
  [TaskPriorityEnum.MEDIUM]: 'Média',
  [TaskPriorityEnum.HIGH]: 'Alta',
  [TaskPriorityEnum.URGENT]: 'Urgente',
}

export const STATUS_LABELS: Record<TaskStatusEnum, string> = {
  [TaskStatusEnum.TODO]: 'A Fazer',
  [TaskStatusEnum.IN_PROGRESS]: 'Em Progresso',
  [TaskStatusEnum.REVIEW]: 'Revisão',
  [TaskStatusEnum.DONE]: 'Concluído',
}
