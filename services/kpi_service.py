from datetime import date
from models.project import Project
from models.task import Task


def calculate_dashboard_kpis():
    projects = Project.query.all()
    tasks = Task.query.all()

    total_projects = len(projects)
    total_tasks = len(tasks)
    completed_tasks = sum(1 for task in tasks if task.status == "Done")
    in_progress_tasks = sum(1 for task in tasks if task.status == "In Progress")
    todo_tasks = sum(1 for task in tasks if task.status == "To Do")
    overdue_tasks = sum(1 for task in tasks if task.status != "Done" and task.deadline < date.today())

    completion_rate = round((completed_tasks / total_tasks) * 100, 2) if total_tasks else 0
    overdue_rate = round((overdue_tasks / total_tasks) * 100, 2) if total_tasks else 0

    return {
        "total_projects": total_projects,
        "total_tasks": total_tasks,
        "completed_tasks": completed_tasks,
        "in_progress_tasks": in_progress_tasks,
        "todo_tasks": todo_tasks,
        "overdue_tasks": overdue_tasks,
        "completion_rate": completion_rate,
        "overdue_rate": overdue_rate
    }