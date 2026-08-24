const fs = require('fs');
const path = require('path');
const readline = require('readline');

const tasksPath = path.join(__dirname, 'tasks.json');

function loadTasks() {
  try {
    const data = fs.readFileSync(tasksPath, 'utf8');
    const tasks = JSON.parse(data);
    return Array.isArray(tasks)
      ? tasks.map((task) => typeof task === 'string'
        ? { title: task, completed: false, priority: 'media' }
        : {
          title: task.title,
          completed: Boolean(task.completed),
          priority: task.priority || 'media',
        })
      : [];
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
    if (!taskName.trim()) {
      console.log('Tarea vacía, intenta de nuevo.');
      return callback(tasks);
    }
    const title = taskName.trim();
    if (tasks.some((task) => task.title.toLowerCase() === title.toLowerCase())) {
      console.log('Esa tarea ya existe.');
      return callback(tasks);
    }

    rl.question('Prioridad (alta/media/baja): ', (priorityInput) => {
      const priority = priorityInput.trim().toLowerCase();
      if (!['alta', 'media', 'baja'].includes(priority)) {
        console.log('Prioridad inválida. Se usará media.');
      }
      tasks.push({
        title,
        completed: false,
        priority: ['alta', 'media', 'baja'].includes(priority) ? priority : 'media',
      });
      if (saveTasks(tasks)) {
        console.log(`Tarea agregada: "${title}"`);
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
      const removed = tasks.splice(index, 1);
      if (saveTasks(tasks)) {
        console.log(`Tarea eliminada: "${removed[0].title}"`);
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

    tasks[index].completed = !tasks[index].completed;
    if (saveTasks(tasks)) {
      const state = tasks[index].completed ? 'completada' : 'pendiente';
      console.log(`Tarea marcada como ${state}: "${tasks[index].title}"`);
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
      const title = newTitle.trim();
      if (!title) {
        console.log('El nombre no puede estar vacío.');
        return callback(tasks);
      }
      tasks[index].title = title;
      if (saveTasks(tasks)) {
        console.log('Tarea actualizada correctamente.');
      }
      callback(tasks);
    });
  });
}

function searchTasks(tasks, callback) {
  rl.question('Texto a buscar: ', (query) => {
    const matches = tasks.filter((task) => task.title.toLowerCase().includes(query.trim().toLowerCase()));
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
  const completed = tasks.filter((task) => task.completed).length;
  console.log(`\nTotal: ${tasks.length}`);
  console.log(`Completadas: ${completed}`);
  console.log(`Pendientes: ${tasks.length - completed}`);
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
        console.log('¡Listo! Termina el ejercicio y usa Git para guardar cambios.');
        rl.close();
        break;
      default:
        console.log('Opción inválida. Intenta otra vez.');
        return main();
    }
  });
}

main();
