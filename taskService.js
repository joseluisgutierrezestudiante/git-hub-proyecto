const priorities = ['alta', 'media', 'baja'];

function addTask(tasks, title, priority = 'media') {
  const cleanTitle = title.trim();
  const cleanPriority = priorities.includes(priority) ? priority : 'media';

  if (!cleanTitle) {
    return { success: false, message: 'La tarea no puede estar vacía.' };
  }

  const alreadyExists = tasks.some((task) => task.title.toLowerCase() === cleanTitle.toLowerCase());
  if (alreadyExists) {
    return { success: false, message: 'Esa tarea ya existe.' };
  }

  tasks.push({ title: cleanTitle, completed: false, priority: cleanPriority });
  return { success: true, message: `Tarea agregada: "${cleanTitle}"` };
}

function removeTask(tasks, index) {
  const [removed] = tasks.splice(index, 1);
  return removed;
}

function toggleTask(tasks, index) {
  tasks[index].completed = !tasks[index].completed;
  return tasks[index];
}

function editTask(tasks, index, title) {
  const cleanTitle = title.trim();
  if (!cleanTitle) {
    return { success: false, message: 'El nombre no puede estar vacío.' };
  }

  const duplicate = tasks.some((task, taskIndex) => (
    taskIndex !== index && task.title.toLowerCase() === cleanTitle.toLowerCase()
  ));
  if (duplicate) {
    return { success: false, message: 'Esa tarea ya existe.' };
  }

  tasks[index].title = cleanTitle;
  return { success: true, message: 'Tarea actualizada correctamente.' };
}

function searchTasks(tasks, query) {
  const text = query.trim().toLowerCase();
  return tasks.filter((task) => task.title.toLowerCase().includes(text));
}

function getStats(tasks) {
  const completed = tasks.filter((task) => task.completed).length;
  return {
    total: tasks.length,
    completed,
    pending: tasks.length - completed,
  };
}

module.exports = {
  addTask,
  removeTask,
  toggleTask,
  editTask,
  searchTasks,
  getStats,
  priorities,
};
