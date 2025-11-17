"use client"

import { useState, useEffect } from "react"
import { Plus, Bell, Check, Trash2, Edit2, X, Calendar, Clock } from "lucide-react"

type Reminder = {
  id: string
  title: string
  description: string
  date: string
  time: string
  color: string
  completed: boolean
  notified: boolean
}

const COLORS = [
  { name: "Azul", value: "from-blue-500 to-blue-600", bg: "bg-blue-500" },
  { name: "Verde", value: "from-green-500 to-green-600", bg: "bg-green-500" },
  { name: "Roxo", value: "from-purple-500 to-purple-600", bg: "bg-purple-500" },
  { name: "Rosa", value: "from-pink-500 to-pink-600", bg: "bg-pink-500" },
  { name: "Laranja", value: "from-orange-500 to-orange-600", bg: "bg-orange-500" },
  { name: "Vermelho", value: "from-red-500 to-red-600", bg: "bg-red-500" },
  { name: "Amarelo", value: "from-yellow-500 to-yellow-600", bg: "bg-yellow-500" },
  { name: "Ciano", value: "from-cyan-500 to-cyan-600", bg: "bg-cyan-500" },
]

export default function Home() {
  const [reminders, setReminders] = useState<Reminder[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all")
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    color: COLORS[0].value,
  })

  // Carregar lembretes do localStorage
  useEffect(() => {
    const saved = localStorage.getItem("reminders")
    if (saved) {
      setReminders(JSON.parse(saved))
    }
    
    // Solicitar permissão para notificações
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission()
    }
  }, [])

  // Salvar lembretes no localStorage
  useEffect(() => {
    if (reminders.length > 0) {
      localStorage.setItem("reminders", JSON.stringify(reminders))
    }
  }, [reminders])

  // Verificar notificações
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date()
      
      reminders.forEach((reminder) => {
        if (!reminder.completed && !reminder.notified) {
          const reminderDate = new Date(`${reminder.date}T${reminder.time}`)
          const timeDiff = reminderDate.getTime() - now.getTime()
          
          // Notificar 5 minutos antes
          if (timeDiff > 0 && timeDiff <= 5 * 60 * 1000) {
            if ("Notification" in window && Notification.permission === "granted") {
              new Notification("🔔 Lembrete da Agenda", {
                body: `${reminder.title} - ${reminder.description}`,
                icon: "/icon.svg",
              })
              
              setReminders((prev) =>
                prev.map((r) =>
                  r.id === reminder.id ? { ...r, notified: true } : r
                )
              )
            }
          }
        }
      })
    }, 30000) // Verificar a cada 30 segundos

    return () => clearInterval(interval)
  }, [reminders])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.title || !formData.date || !formData.time) return

    if (editingId) {
      setReminders((prev) =>
        prev.map((r) =>
          r.id === editingId
            ? { ...r, ...formData, notified: false }
            : r
        )
      )
      setEditingId(null)
    } else {
      const newReminder: Reminder = {
        id: Date.now().toString(),
        ...formData,
        completed: false,
        notified: false,
      }
      setReminders((prev) => [...prev, newReminder])
    }

    setFormData({
      title: "",
      description: "",
      date: "",
      time: "",
      color: COLORS[0].value,
    })
    setShowForm(false)
  }

  const handleEdit = (reminder: Reminder) => {
    setFormData({
      title: reminder.title,
      description: reminder.description,
      date: reminder.date,
      time: reminder.time,
      color: reminder.color,
    })
    setEditingId(reminder.id)
    setShowForm(true)
  }

  const handleDelete = (id: string) => {
    setReminders((prev) => prev.filter((r) => r.id !== id))
  }

  const toggleComplete = (id: string) => {
    setReminders((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, completed: !r.completed } : r
      )
    )
  }

  const cancelForm = () => {
    setShowForm(false)
    setEditingId(null)
    setFormData({
      title: "",
      description: "",
      date: "",
      time: "",
      color: COLORS[0].value,
    })
  }

  const filteredReminders = reminders
    .filter((r) => {
      if (filter === "active") return !r.completed
      if (filter === "completed") return r.completed
      return true
    })
    .sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.time}`)
      const dateB = new Date(`${b.date}T${b.time}`)
      return dateA.getTime() - dateB.getTime()
    })

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-4 sm:p-6 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-2">
            <Bell className="w-8 h-8 text-blue-600" />
            <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Minha Agenda
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400">
            Organize seus lembretes com estilo
          </p>
        </div>

        {/* Filtros */}
        <div className="flex flex-wrap gap-2 mb-6 justify-center">
          <button
            onClick={() => setFilter("all")}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              filter === "all"
                ? "bg-blue-600 text-white shadow-lg"
                : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:shadow-md"
            }`}
          >
            Todos ({reminders.length})
          </button>
          <button
            onClick={() => setFilter("active")}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              filter === "active"
                ? "bg-green-600 text-white shadow-lg"
                : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:shadow-md"
            }`}
          >
            Ativos ({reminders.filter((r) => !r.completed).length})
          </button>
          <button
            onClick={() => setFilter("completed")}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              filter === "completed"
                ? "bg-purple-600 text-white shadow-lg"
                : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:shadow-md"
            }`}
          >
            Concluídos ({reminders.filter((r) => r.completed).length})
          </button>
        </div>

        {/* Botão Adicionar */}
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="w-full mb-6 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-2xl font-semibold flex items-center justify-center gap-2 hover:shadow-2xl hover:scale-105 transition-all duration-300"
          >
            <Plus className="w-5 h-5" />
            Novo Lembrete
          </button>
        )}

        {/* Formulário */}
        {showForm && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-6 mb-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">
                {editingId ? "Editar Lembrete" : "Novo Lembrete"}
              </h2>
              <button
                onClick={cancelForm}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Título *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="Ex: Reunião importante"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Descrição
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                  placeholder="Detalhes do lembrete..."
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Data *
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) =>
                      setFormData({ ...formData, date: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Hora *
                  </label>
                  <input
                    type="time"
                    value={formData.time}
                    onChange={(e) =>
                      setFormData({ ...formData, time: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Cor do Lembrete
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                  {COLORS.map((color) => (
                    <button
                      key={color.value}
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, color: color.value })
                      }
                      className={`h-12 rounded-xl ${color.bg} hover:scale-110 transition-all duration-200 ${
                        formData.color === color.value
                          ? "ring-4 ring-gray-400 dark:ring-gray-500 scale-110"
                          : ""
                      }`}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-semibold hover:shadow-xl hover:scale-105 transition-all duration-300"
                >
                  {editingId ? "Salvar Alterações" : "Criar Lembrete"}
                </button>
                <button
                  type="button"
                  onClick={cancelForm}
                  className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 transition-all"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Lista de Lembretes */}
        <div className="space-y-4">
          {filteredReminders.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-2xl shadow-lg">
              <Bell className="w-16 h-16 mx-auto text-gray-400 mb-4" />
              <p className="text-gray-500 dark:text-gray-400 text-lg">
                {filter === "all"
                  ? "Nenhum lembrete ainda. Crie seu primeiro!"
                  : filter === "active"
                  ? "Nenhum lembrete ativo"
                  : "Nenhum lembrete concluído"}
              </p>
            </div>
          ) : (
            filteredReminders.map((reminder) => (
              <div
                key={reminder.id}
                className={`bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden ${
                  reminder.completed ? "opacity-60" : ""
                }`}
              >
                <div className={`h-2 bg-gradient-to-r ${reminder.color}`} />
                <div className="p-5">
                  <div className="flex items-start gap-4">
                    <button
                      onClick={() => toggleComplete(reminder.id)}
                      className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                        reminder.completed
                          ? "bg-green-500 border-green-500"
                          : "border-gray-300 dark:border-gray-600 hover:border-green-500"
                      }`}
                    >
                      {reminder.completed && (
                        <Check className="w-4 h-4 text-white" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      <h3
                        className={`text-lg font-semibold mb-1 ${
                          reminder.completed
                            ? "line-through text-gray-500"
                            : "text-gray-800 dark:text-gray-200"
                        }`}
                      >
                        {reminder.title}
                      </h3>
                      {reminder.description && (
                        <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">
                          {reminder.description}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-3 text-sm text-gray-500 dark:text-gray-400">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {new Date(reminder.date).toLocaleDateString("pt-BR")}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {reminder.time}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(reminder)}
                        className="p-2 hover:bg-blue-100 dark:hover:bg-blue-900 text-blue-600 rounded-lg transition-colors"
                        title="Editar"
                      >
                        <Edit2 className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(reminder.id)}
                        className="p-2 hover:bg-red-100 dark:hover:bg-red-900 text-red-600 rounded-lg transition-colors"
                        title="Excluir"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
