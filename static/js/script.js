// AJAX функции для работы с API
class GruvboxAPI {
    static async getTasks() {
        const response = await fetch('/api/tasks');
        return await response.json();
    }

    static async createTask(taskData) {
        const response = await fetch('/api/tasks', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(taskData)
        });
        return await response.json();
    }

    static async updateTask(taskId, updates) {
        const response = await fetch(`/api/tasks/${taskId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(updates)
        });
        return await response.json();
    }

    static async deleteTask(taskId) {
        const response = await fetch(`/api/tasks/${taskId}`, {
            method: 'DELETE'
        });
        return await response.json();
    }

    static async getUsers() {
        const response = await fetch('/api/users');
        return await response.json();
    }

    static async createUser(userData) {
        const response = await fetch('/api/users', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData)
        });
        return await response.json();
    }
}

// Обработчики событий
document.addEventListener('DOMContentLoaded', function() {
    // Загрузка задач при открытии страницы
    if (window.location.pathname === '/tasks') {
        loadTasks();
    }

    // Обработчик формы создания задачи
    const taskForm = document.getElementById('taskForm');
    if (taskForm) {
        taskForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const formData = new FormData(this);
            const taskData = {
                title: formData.get('title'),
                description: formData.get('description'),
                priority: parseInt(formData.get('priority')),
                user_id: parseInt(formData.get('user_id'))
            };

            try {
                await GruvboxAPI.createTask(taskData);
                this.reset();
                loadTasks(); // Перезагружаем список задач
                showAlert('Задача успешно создана!', 'success');
            } catch (error) {
                showAlert('Ошибка при создании задачи', 'error');
            }
        });
    }

    // Обработчик формы создания пользователя
    const userForm = document.getElementById('userForm');
    if (userForm) {
        userForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const formData = new FormData(this);
            const userData = {
                username: formData.get('username'),
                email: formData.get('email'),
                full_name: formData.get('full_name')
            };

            try {
                await GruvboxAPI.createUser(userData);
                this.reset();
                showAlert('Пользователь успешно создан!', 'success');
            } catch (error) {
                showAlert('Ошибка при создании пользователя', 'error');
            }
        });
    }
});

async function loadTasks() {
    try {
        const tasks = await GruvboxAPI.getTasks();
        const taskList = document.getElementById('taskList');
        if (taskList) {
            taskList.innerHTML = tasks.map(task => `
                <div class="task-item ${task.completed ? 'completed' : ''}">
                    <div class="task-info">
                        <h4>${task.title}</h4>
                        <p>${task.description || 'Без описания'}</p>
                        <span class="priority-badge priority-${task.priority}">
                            Приоритет: ${task.priority}
                        </span>
                    </div>
                    <div class="task-actions">
                        <button onclick="toggleTask(${task.id}, ${!task.completed})"
                                class="btn ${task.completed ? 'btn-warning' : 'btn-success'}">
                            ${task.completed ? 'Вернуть' : 'Завершить'}
                        </button>
                        <button onclick="deleteTask(${task.id})" class="btn btn-danger">
                            Удалить
                        </button>
                    </div>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Ошибка загрузки задач:', error);
    }
}

async function toggleTask(taskId, completed) {
    try {
        await GruvboxAPI.updateTask(taskId, { completed });
        loadTasks();
        showAlert('Задача обновлена!', 'success');
    } catch (error) {
        showAlert('Ошибка при обновлении задачи', 'error');
    }
}

async function deleteTask(taskId) {
    if (confirm('Вы уверены, что хотите удалить эту задачу?')) {
        try {
            await GruvboxAPI.deleteTask(taskId);
            loadTasks();
            showAlert('Задача удалена!', 'success');
        } catch (error) {
            showAlert('Ошибка при удалении задачи', 'error');
        }
    }
}

function showAlert(message, type) {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;

    document.body.prepend(alertDiv);

    setTimeout(() => {
        alertDiv.remove();
    }, 3000);
}