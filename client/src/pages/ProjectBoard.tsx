import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { projectApi, taskApi } from '../api'
import BoardColumn from '../components/BoardColumn'
import TaskModal from '../components/TaskModal'
import { Task, Board as BoardType } from '../types'

interface ProjectDetail {
  id: number
  name: string
  key: string
  boards: (BoardType & { tasks: Task[] })[]
}

export default function ProjectBoard() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [project, setProject] = useState<ProjectDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [showTaskModal, setShowTaskModal] = useState(false)

  useEffect(() => {
    loadProject()
  }, [id])

  const loadProject = async () => {
    try {
      const res = await projectApi.get(Number(id))
      setProject(res.data)
    } catch (error) {
      console.error('Failed to load project:', error)
      navigate('/projects')
    } finally {
      setLoading(false)
    }
  }

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task)
    setShowTaskModal(true)
  }

  const handleTaskUpdate = (updatedTask: Task) => {
    setProject((prev) => {
      if (!prev) return prev
      return {
        ...prev,
        boards: prev.boards.map((board) => ({
          ...board,
          tasks: board.tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t)),
        })),
      }
    })
  }

  const handleCreateTask = async (boardId: number, title: string) => {
    try {
      await taskApi.create({ boardId, title })
      loadProject()
    } catch (error) {
      console.error('Failed to create task:', error)
    }
  }

  if (loading) return <div>加载中...</div>
  if (!project) return null

  return (
    <div>
      <div className="mb-6">
        <button onClick={() => navigate('/projects')} className="text-blue-600 hover:underline mb-2">
          ← 返回项目列表
        </button>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          {project.name}
          <span className="bg-blue-100 text-blue-700 text-sm px-2 py-1 rounded">{project.key}</span>
        </h2>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {project.boards.map((board) => (
          <BoardColumn
            key={board.id}
            board={board}
            onTaskClick={handleTaskClick}
            onCreateTask={(title) => handleCreateTask(board.id, title)}
          />
        ))}
      </div>

      {showTaskModal && selectedTask && (
        <TaskModal
          task={selectedTask}
          onClose={() => setShowTaskModal(false)}
          onUpdate={handleTaskUpdate}
        />
      )}
    </div>
  )
}
