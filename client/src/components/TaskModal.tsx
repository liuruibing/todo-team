import { useState, useEffect } from 'react'
import { Task, User, Comment } from '../types'
import { taskApi, userApi } from '../api'

interface TaskModalProps {
  task: Task | null
  onClose: () => void
  onUpdate: (task: Task) => void
}

export default function TaskModal({ task, onClose, onUpdate }: TaskModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('medium')
  const [status, setStatus] = useState('todo')
  const [assigneeId, setAssigneeId] = useState<number>()
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState('')
  const [users, setUsers] = useState<User[]>([])

  useEffect(() => {
    if (task) {
      setTitle(task.title)
      setDescription(task.description || '')
      setPriority(task.priority)
      setStatus(task.status)
      setAssigneeId(task.assigneeId)
    }
  }, [task])

  const handleSave = async () => {
    try {
      const res = await taskApi.update(task!.id, {
        title,
        description,
        priority,
        status,
        assigneeId,
      })
      onUpdate(res.data)
      onClose()
    } catch (error) {
      console.error('Failed to update task:', error)
    }
  }

  const handleDelete = async () => {
    if (!confirm('确定要删除这个任务吗？')) return
    try {
      await taskApi.delete(task!.id)
      onClose()
    } catch (error) {
      console.error('Failed to delete task:', error)
    }
  }

  if (!task) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
        <div className="flex justify-between items-start mb-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="text-xl font-bold w-full border-none focus:ring-2 focus:ring-blue-500 rounded px-2"
          />
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">状态</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full border rounded px-3 py-2"
            >
              <option value="todo">待办</option>
              <option value="in_progress">进行中</option>
              <option value="done">已完成</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">优先级</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full border rounded px-3 py-2"
            >
              <option value="low">低</option>
              <option value="medium">中</option>
              <option value="high">高</option>
              <option value="urgent">紧急</option>
            </select>
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">描述</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className="w-full border rounded px-3 py-2"
            placeholder="添加任务描述..."
          />
        </div>

        <div className="flex justify-between items-center pt-4 border-t">
          <button
            onClick={handleDelete}
            className="text-red-600 hover:text-red-800"
          >
            删除任务
          </button>
          <div className="space-x-2">
            <button
              onClick={onClose}
              className="px-4 py-2 border rounded hover:bg-gray-50"
            >
              取消
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              保存
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}