import os
from datetime import datetime, time, date
import pandas as pd
from flask import current_app
from models.project import Project
from models.task import Task


def parse_date_range(start_date, end_date):
    start_dt = None
    end_dt = None

    if start_date:
        start_dt = datetime.combine(datetime.strptime(start_date, "%Y-%m-%d").date(), time.min)

    if end_date:
        end_dt = datetime.combine(datetime.strptime(end_date, "%Y-%m-%d").date(), time.max)

    return start_dt, end_dt


def get_filtered_tasks(start_date=None, end_date=None):
    query = Task.query

    start_dt, end_dt = parse_date_range(start_date, end_date)

    if start_dt:
        query = query.filter(Task.created_at >= start_dt)

    if end_dt:
        query = query.filter(Task.created_at <= end_dt)

    return query.order_by(Task.created_at.desc()).all()


def get_kpi_summary_data(start_date=None, end_date=None):
    projects = Project.query.all()
    tasks = get_filtered_tasks(start_date, end_date)

    total_projects = len(projects)
    total_tasks = len(tasks)
    completed_tasks = sum(1 for task in tasks if task.status == "Done")
    in_progress_tasks = sum(1 for task in tasks if task.status == "In Progress")
    todo_tasks = sum(1 for task in tasks if task.status == "To Do")
    overdue_tasks = sum(1 for task in tasks if task.status != "Done" and task.deadline < date.today())

    completion_rate = round((completed_tasks / total_tasks) * 100, 2) if total_tasks else 0
    overdue_rate = round((overdue_tasks / total_tasks) * 100, 2) if total_tasks else 0

    return [
        {"metric": "Total Projects", "value": total_projects},
        {"metric": "Total Tasks", "value": total_tasks},
        {"metric": "Completed Tasks", "value": completed_tasks},
        {"metric": "In Progress Tasks", "value": in_progress_tasks},
        {"metric": "To Do Tasks", "value": todo_tasks},
        {"metric": "Overdue Tasks", "value": overdue_tasks},
        {"metric": "Completion Rate", "value": f"{completion_rate}%"},
        {"metric": "Overdue Rate", "value": f"{overdue_rate}%"},
    ]


def get_task_status_report_data(start_date=None, end_date=None):
    tasks = get_filtered_tasks(start_date, end_date)

    return [
        {
            "title": task.title,
            "project_name": task.project.name if task.project else None,
            "assignee": task.assignee,
            "status": task.status,
            "priority": task.priority,
            "deadline": task.deadline.strftime("%Y-%m-%d") if task.deadline else None,
            "created_at": task.created_at.strftime("%Y-%m-%d %H:%M:%S") if task.created_at else None,
            "completed_at": task.completed_at.strftime("%Y-%m-%d %H:%M:%S") if task.completed_at else None,
        }
        for task in tasks
    ]


def get_assignee_workload_report_data(start_date=None, end_date=None):
    tasks = get_filtered_tasks(start_date, end_date)

    workload = {}

    for task in tasks:
        assignee = task.assignee
        if assignee not in workload:
            workload[assignee] = {
                "assignee": assignee,
                "total_tasks": 0,
                "todo_tasks": 0,
                "in_progress_tasks": 0,
                "done_tasks": 0,
                "overdue_tasks": 0,
            }

        workload[assignee]["total_tasks"] += 1

        if task.status == "To Do":
            workload[assignee]["todo_tasks"] += 1
        elif task.status == "In Progress":
            workload[assignee]["in_progress_tasks"] += 1
        elif task.status == "Done":
            workload[assignee]["done_tasks"] += 1

        if task.status != "Done" and task.deadline < date.today():
            workload[assignee]["overdue_tasks"] += 1

    return list(workload.values())


def ensure_exports_folder():
    exports_dir = os.path.join(current_app.root_path, "exports")
    os.makedirs(exports_dir, exist_ok=True)
    return exports_dir


def export_kpi_summary_excel(start_date=None, end_date=None):
    data = get_kpi_summary_data(start_date, end_date)
    df = pd.DataFrame(data)

    exports_dir = ensure_exports_folder()
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    filepath = os.path.join(exports_dir, f"kpi_summary_{timestamp}.xlsx")

    with pd.ExcelWriter(filepath, engine="openpyxl") as writer:
        df.to_excel(writer, index=False, sheet_name="KPI Summary")

    return filepath


def export_task_status_excel(start_date=None, end_date=None):
    data = get_task_status_report_data(start_date, end_date)
    df = pd.DataFrame(data)

    exports_dir = ensure_exports_folder()
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    filepath = os.path.join(exports_dir, f"task_status_report_{timestamp}.xlsx")

    with pd.ExcelWriter(filepath, engine="openpyxl") as writer:
        df.to_excel(writer, index=False, sheet_name="Task Status")

    return filepath


def export_assignee_workload_excel(start_date=None, end_date=None):
    data = get_assignee_workload_report_data(start_date, end_date)
    df = pd.DataFrame(data)

    exports_dir = ensure_exports_folder()
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    filepath = os.path.join(exports_dir, f"assignee_workload_report_{timestamp}.xlsx")

    with pd.ExcelWriter(filepath, engine="openpyxl") as writer:
        df.to_excel(writer, index=False, sheet_name="Assignee Workload")

    return filepath