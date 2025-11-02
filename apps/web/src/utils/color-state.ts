import { NotificationCategoryEnum } from '@/http/notification/dto/notification.dto'
import { TaskPriorityEnum } from '@/http/task/enums/task-priority.enum'
import { TaskStatusEnum } from '@/http/task/enums/task-status.enum'

export const STATUS_COLORS: Record<TaskStatusEnum, string> = {
  [TaskStatusEnum.TODO]: 'bg-primary',
  [TaskStatusEnum.IN_PROGRESS]: 'bg-orange-500',
  [TaskStatusEnum.DONE]: 'bg-emerald-500',
  [TaskStatusEnum.REVIEW]: 'bg-blue-500',
}

export const PRIORITY_COLORS: Record<TaskPriorityEnum, string> = {
  [TaskPriorityEnum.LOW]: 'bg-emerald-200 text-emerald-700',
  [TaskPriorityEnum.MEDIUM]: 'bg-yellow-200 text-yellow-700',
  [TaskPriorityEnum.HIGH]: 'bg-red-200 text-red-700',
  [TaskPriorityEnum.URGENT]: 'bg-purple-200 text-purple-700',
}

export const CATEGORY_COLORS: Record<NotificationCategoryEnum, string> = {
  [NotificationCategoryEnum.ASSIGNMENT]:
    'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  [NotificationCategoryEnum.CHANGE_STATUS]:
    'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  [NotificationCategoryEnum.NEW_COMMENT]:
    'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  [NotificationCategoryEnum.GENERAL_UPDATE]:
    'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
}
