const fs = require('fs');
const path = require('path');
const readline = require('readline');

const tasksPath = path.join(__dirname, 'tasks.json');

function loadTasks() {
  try {
    const data = fs.readFileSync(tasksPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

function saveTasks(tasks) {
  fs.writeFileSync(tasksPath, JSON.stringify(tasks, null, 2), 'utf8');
}

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function showMenu() {
  console.log('\n=== Ejercicio GitHub: Mi Repositorio ===');
  console.log('1) Ver tareas');
  console.log('2) Agregar tarea');
  console.log('3) Eliminar tarea');
  console.log('4) Salir');
}

function listTasks(tasks) {
  console.log('\nTareas actuales:');
  if (!tasks.length) {
    console.log('  (sin tareas aún)');
    return;
  }
  tasks.forEach((task, index) => {
    console.log(`  ${index + 1}. ${task}`);
  });
}

function addTask(tasks, callback) {
  rl.question('Nombre de la tarea: ', (taskName) => {
    if (!taskName.trim()) {
      console.log('Tarea vacía, intenta de nuevo.');
      return callback(tasks);
    }
    tasks.push(taskName.trim());
    saveTasks(tasks);
    console.log(`Tarea agregada: "${taskName.trim()}"`);
    callback(tasks);
  });
}

function removeTask(tasks, callback) {
  if (!tasks.length) {
    console.log('No hay tareas para eliminar.');
    return callback(tasks);
  }

  listTasks(tasks);
  rl.question('Número de la tarea a eliminar: ', (input) => {
    const index = parseInt(input, 10) - 1;
    if (Number.isNaN(index) || index < 0 || index >= tasks.length) {
      console.log('Número inválido, intenta de nuevo.');
      return callback(tasks);
    }
    const removed = tasks.splice(index, 1);
    saveTasks(tasks);
    console.log(`Tarea eliminada: "${removed[0]}"`);
    callback(tasks);
  });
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
