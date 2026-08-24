const readline = require('readline');
const { loadTasks, saveTasks } = require('./storage');
const {
  addTask: createTask,
  removeTask: deleteTask,
  toggleTask,
  editTask: updateTask,
  searchTasks: findTasks,
  getStats,
} = require('./taskService');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function showMenu() {
  console.log('\n=== Mi lista de tareas ===');
  console.log('1) Ver tareas');
  console.log('2) Agregar tarea');
  console.log('3) Eliminar tarea');
  console.log('4) Marcar tarea como completada');
  console.log('5) Editar tarea');
  console.log('6) Buscar tareas');
  console.log('7) Ver estadísticas');
  console.log('8) Salir');
}

function listTasks(tasks) {
  console.log('\nTareas actuales:');
  if (!tasks.length) {
    console.log('  (sin tareas aún)');
    return;
  }
  tasks.forEach((task, index) => {
    const status = task.completed ? 'x' : ' ';
    console.log(`  ${index + 1}. [${status}] [${task.priority}] ${task.title}`);
  });
}

function getTaskIndex(input, tasks) {
  const index = parseInt(input, 10) - 1;
  return Number.isNaN(index) || index < 0 || index >= tasks.length ? -1 : index;
}

function addTask(tasks, callback) {
  rl.question('Nombre de la tarea: ', (taskName) => {
    rl.question('Prioridad (alta/media/baja): ', (priorityInput) => {
      const result = createTask(tasks, taskName, priorityInput.trim().toLowerCase());
      console.log(result.message);
      if (result.success && saveTasks(tasks)) {
        console.log('Cambios guardados.');
      }
      callback(tasks);
    });
  });
}

function removeTask(tasks, callback) {
  if (!tasks.length) {
    console.log('No hay tareas para eliminar.');
    return callback(tasks);
  }

  listTasks(tasks);
  rl.question('Número de la tarea a eliminar: ', (input) => {
    const index = getTaskIndex(input, tasks);
    if (index === -1) {
      console.log('Número inválido, intenta de nuevo.');
      return callback(tasks);
    }
    rl.question(`¿Eliminar "${tasks[index].title}"? (s/n): `, (answer) => {
      if (answer.trim().toLowerCase() !== 's') {
        console.log('Eliminación cancelada.');
        return callback(tasks);
      }
      const removed = deleteTask(tasks, index);
      if (saveTasks(tasks)) {
        console.log(`Tarea eliminada: "${removed.title}"`);
      }
      callback(tasks);
    });
  });
}

function completeTask(tasks, callback) {
  if (!tasks.length) {
    console.log('No hay tareas para completar.');
    return callback(tasks);
  }

  listTasks(tasks);
  rl.question('Número de la tarea: ', (input) => {
    const index = getTaskIndex(input, tasks);
    if (index === -1) {
      console.log('Número inválido, intenta de nuevo.');
      return callback(tasks);
    }

    const task = toggleTask(tasks, index);
    if (saveTasks(tasks)) {
      const state = task.completed ? 'completada' : 'pendiente';
      console.log(`Tarea marcada como ${state}: "${task.title}"`);
    }
    callback(tasks);
  });
}

function editTask(tasks, callback) {
  if (!tasks.length) {
    console.log('No hay tareas para editar.');
    return callback(tasks);
  }

  listTasks(tasks);
  rl.question('Número de la tarea a editar: ', (input) => {
    const index = getTaskIndex(input, tasks);
    if (index === -1) {
      console.log('Número inválido, intenta de nuevo.');
      return callback(tasks);
    }
    rl.question('Nuevo nombre: ', (newTitle) => {
      const result = updateTask(tasks, index, newTitle);
      console.log(result.message);
      if (result.success && saveTasks(tasks)) {
        console.log('Cambios guardados.');
      }
      callback(tasks);
    });
  });
}

function searchTasks(tasks, callback) {
  rl.question('Texto a buscar: ', (query) => {
    const matches = findTasks(tasks, query);
    if (!matches.length) {
      console.log('No se encontraron tareas.');
    } else {
      console.log('\nResultados:');
      matches.forEach((task, index) => {
        const status = task.completed ? 'x' : ' ';
        console.log(`  ${index + 1}. [${status}] [${task.priority}] ${task.title}`);
      });
    }
    callback(tasks);
  });
}

function showStats(tasks, callback) {
  const stats = getStats(tasks);
  console.log(`\nTotal: ${stats.total}`);
  console.log(`Completadas: ${stats.completed}`);
  console.log(`Pendientes: ${stats.pending}`);
  callback(tasks);
}

function main() {
  const tasks = loadTasks();
  showMenu();
  rl.question('Elige una opción: ', (option) => {
    switch (option.trim()) {
      case '1':
        listTasks(tasks);
        return main();
      case '2':
        return addTask(tasks, main);
      case '3':
        return removeTask(tasks, main);
      case '4':
        return completeTask(tasks, main);
      case '5':
        return editTask(tasks, main);
      case '6':
        return searchTasks(tasks, main);
      case '7':
        return showStats(tasks, main);
      case '8':
        console.log('¡Hasta luego!');
        rl.close();
        break;
      default:
        console.log('Opción inválida. Intenta otra vez.');
        return main();
    }
  });
}

main();
