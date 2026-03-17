import { useState, useEffect } from 'react'
import { boardApi, taskApi } from '../api'
import { Board, Task } from '../types'

interface BoardColumnProps {
  board: Board
  onTaskClick: (task: Task) => void
}

export default function BoardColumn({ board, onTaskClick }: BoardColumnProps) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadTasks()
  }, [board.id])

  const loadTasks = async () => {
    try {
      const res = await taskApi.list(board.id)
      setTasks(res.data)
    } catch (error) {
      console.error('Failed to load tasks:', error)
    } finally {
      setLoading(false)
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 border-red-300'
      case 'high': return 'bg-orange-100 border-orange-300'
      case 'medium': return 'bg-yellow-100 border-yellow-300'
      default: return 'bg-gray-100 border-gray-300'
    }
  }

  if (loading) {
    return <div className="w-72 bg-gray-100 rounded-lg p-4">加载中...</div>
  }

  return (
    <div className="w-72 bg-gray-100 rounded-lg p-4 flex-shrink-0">
      <h3 className="font-semibold text-gray-700 mb-3">{board.name}</h3>
      <div className="space-y-2 overflow-y-auto max-h-[calc(100vh-200px)]">
        {tasks.map((task) => (
          <div
            key={task.id}
            onClick={() => onTaskClick(task)}
            className={`bg-white p-3 rounded-lg shadow-sm border-l-4 cursor-pointer hover:shadow-md transition ${getPriorityColor(task.priority)}`}
          >
            <h4 className="font-medium text-gray-800">{task.title}</h4>
            {task.description && (
              <p className="text-sm text-gray-500 mt-1 line-clamp-2">{task.description}</p>
            )}
            <div className="flex items-center justify-between mt-2">
              {task.assignee && (
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                  {task.assignee.name}
                </span>
              )}
              {task.dueDate && (
                <span className="text-xs text-gray-400">
                  {new Date(task.dueDate).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>
        ))}
        <button className="w-full py-2 text-gray-500 hover:bg-gray-200 rounded text-sm">
          + 添加任务
        </button>
      </div>
    </div>
  )
}