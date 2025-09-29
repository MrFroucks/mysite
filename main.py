from fastapi import FastAPI, Depends, HTTPException, Request
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from sqlalchemy.orm import Session
from typing import List

from database import engine, get_db
from models import Base, User, Task
from crud import (
    create_user, get_users, create_task, get_tasks,
    update_task, delete_task, UserCreate, TaskCreate, TaskUpdate
)

# Создание таблиц
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Gruvbox FastAPI App",
    description="Красивое приложение с Gruvbox-стилем и SQLite",
    version="1.0.0"
)

# Монтирование статических файлов и шаблонов
app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")


# Web routes
@app.get("/")
async def read_root(request: Request, db: Session = Depends(get_db)):
    # Статистика для главной страницы
    total_tasks = db.query(Task).count()
    completed_tasks = db.query(Task).filter(Task.completed == True).count()
    total_users = db.query(User).filter(User.is_active == True).count()
    high_priority_tasks = db.query(Task).filter(Task.priority == 3).count()

    stats = {
        "total_tasks": total_tasks,
        "completed_tasks": completed_tasks,
        "total_users": total_users,
        "high_priority_tasks": high_priority_tasks
    }

    return templates.TemplateResponse("index.html", {"request": request, "stats": stats})


@app.get("/tasks")
async def read_tasks(request: Request):
    return templates.TemplateResponse("tasks.html", {"request": request})


@app.get("/users")
async def read_users(request: Request, db: Session = Depends(get_db)):
    users = get_users(db)
    return templates.TemplateResponse("users.html", {"request": request, "users": users})


# API routes
@app.get("/api/users", response_model=List[dict])
async def api_get_users(db: Session = Depends(get_db)):
    users = get_users(db)
    return [{"id": user.id, "username": user.username, "email": user.email,
             "full_name": user.full_name, "is_active": user.is_active,
             "created_at": user.created_at} for user in users]


@app.post("/api/users")
async def api_create_user(user: UserCreate, db: Session = Depends(get_db)):
    return create_user(db=db, user=user)


@app.get("/api/tasks", response_model=List[dict])
async def api_get_tasks(completed: bool = None, db: Session = Depends(get_db)):
    tasks = get_tasks(db, completed=completed)
    return [{"id": task.id, "title": task.title, "description": task.description,
             "completed": task.completed, "priority": task.priority,
             "user_id": task.user_id, "created_at": task.created_at} for task in tasks]


@app.post("/api/tasks")
async def api_create_task(task: TaskCreate, db: Session = Depends(get_db)):
    return create_task(db=db, task=task)


@app.put("/api/tasks/{task_id}")
async def api_update_task(task_id: int, task_update: TaskUpdate, db: Session = Depends(get_db)):
    task = update_task(db=db, task_id=task_id, task_update=task_update)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task


@app.delete("/api/tasks/{task_id}")
async def api_delete_task(task_id: int, db: Session = Depends(get_db)):
    task = delete_task(db=db, task_id=task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": "Task deleted successfully"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", reload=True)