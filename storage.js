const fs = require('fs');
const path = require('path');

const tasksPath = path.join(__dirname, 'tasks.json');

function loadTasks() {
  try {
    const data = fs.readFileSync(tasksPath, 'utf8');
    const tasks = JSON.parse(data);

    if (!Array.isArray(tasks)) {
      return [];
    }

    return tasks
      .filter((task) => typeof task === 'string' || task?.title)
      .map((task) => typeof task === 'string'
        ? { title: task, completed: false, priority: 'media' }
        : {
          title: task.title,
          completed: Boolean(task.completed),
          priority: task.priority || 'media',
        });
  } catch (error) {
    if (error.code !== 'ENOENT') {
      console.error('No se pudo leer tasks.json. Se iniciará una lista vacía.');
    }
    return [];
  }
}

function saveTasks(tasks) {
  try {
    fs.writeFileSync(tasksPath, JSON.stringify(tasks, null, 2) + '\n', 'utf8');
    return true;
  } catch (error) {
    console.error('No se pudieron guardar las tareas:', error.message);
    return false;
  }
}

module.exports = { loadTasks, saveTasks };
