import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { EmailsQuery } from '@/http/auth/auth.query'
import type { TaskCommentDto } from '@/http/task/dto/task-dto'
import { useCreateTaskCommentMutation } from '@/http/task/task-comment-query'
import { useSuspenseQuery } from '@tanstack/react-query'
import { useState } from 'react'

type CommentsSectionProps = {
  comments?: TaskCommentDto[]
  taskId: string
}

export function CommentsSection({ comments, taskId }: CommentsSectionProps) {
  const [commentContent, setCommentContent] = useState('')
  const assigneesIds = Array.from(
    new Set(comments?.map(comment => comment.authorId) || []),
  )
  const { data: emailMap } = useSuspenseQuery(EmailsQuery(assigneesIds))

  const createComment = useCreateTaskCommentMutation(taskId)

  const handleCreateComment = async () => {
    if (!commentContent.trim()) {
      return
    }

    await createComment.mutateAsync(commentContent)
    setCommentContent('')
  }

  return (
    <div>
      <h2 className='text-lg font-semibold mb-3'>
        Comments ({comments?.length ?? 0})
      </h2>
      {/* Add Comment Form */}
      <div className='my-6 pt-6 border-t'>
        <div className='space-y-3'>
          <Textarea
            placeholder='Add a comment...'
            value={commentContent}
            onChange={e => setCommentContent(e.target.value)}
            disabled={createComment.isPending}
            className='resize-none'
            rows={1}
          />
          <Button
            onClick={handleCreateComment}
            disabled={!commentContent.trim() || createComment.isPending}
            className='w-full'
          >
            {createComment.isPending ? 'Adding comment...' : 'Add Comment'}
          </Button>
        </div>
      </div>

      <div className='space-y-3'>
        {comments && comments.length > 0 ? (
          comments.map(comment => (
            <div key={comment.id} className='border rounded-lg p-4'>
              <p className='text-sm text-muted-foreground mb-2'>
                {emailMap[comment.authorId]} •{' '}
                {new Date(comment.createdAt).toLocaleDateString('pt-BR')}
              </p>
              <p>{comment.content}</p>
            </div>
          ))
        ) : (
          <p className='text-muted-foreground'>No comments yet</p>
        )}
      </div>
    </div>
  )
}
