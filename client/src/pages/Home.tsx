export default function Home() {
  return (
    <div className="text-center">
      <h2 className="text-4xl font-bold text-gray-900 mb-4">欢迎使用 Todo Team</h2>
      <p className="text-gray-600 mb-8">团队协作任务管理平台</p>
      <div className="space-x-4">
        <a href="/login" className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
          登录
        </a>
        <a href="/register" className="inline-block bg-gray-200 text-gray-900 px-6 py-2 rounded-lg hover:bg-gray-300">
          注册
        </a>
      </div>
    </div>
  )
}