# Mi lista de tareas

Mini aplicación de consola hecha con Node.js para administrar tareas. Permite agregar, consultar, editar, buscar, completar y eliminar tareas. La información se guarda localmente en `tasks.json`.

## Requisitos

- Node.js 18 o superior

## Uso

```bash
npm start
```

Desde el menú puedes:

1. Ver las tareas actuales.
2. Agregar una tarea.
3. Eliminar una tarea por su número.
4. Marcar una tarea como completada o pendiente.
5. Editar una tarea.
6. Buscar tareas por texto.
7. Ver estadísticas.
8. Salir.

Para comprobar la sintaxis del programa:

```bash
npm run check
```

## Subir a GitHub

Después de crear un repositorio vacío en GitHub, ejecuta desde esta carpeta:

```bash
git init
git add .
git commit -m "feat: preparar lista de tareas"
git branch -M main
git remote add origin URL_DE_TU_REPOSITORIO
git push -u origin main
```
