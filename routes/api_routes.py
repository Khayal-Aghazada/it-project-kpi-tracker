from datetime import datetime, date
from flask import Blueprint, jsonify, request
from sqlalchemy import func
from models import db
from models.project import Project
from models.task import Task
from models.user import User
from services.kpi_service import calculate_dashboard_kpis

api_bp = Blueprint("api", __name__)


@api_bp.route("/dashboard/kpis", methods=["GET"])
def get_dashboard_kpis():
    return jsonify(calculate_dashboard_kpis())


@api_bp.route("/dashboard/charts/task-status", methods=["GET"])
def get_task_status_chart():
    tasks = Task.query.all()

    todo_count = sum(1 for task in tasks if task.status == "To Do")
    in_progress_count = sum(1 for task in tasks if task.status == "In Progress")
    done_count = sum(1 for task in tasks if task.status == "Done")

    return jsonify([
        {"status": "To Do", "count": todo_count},
        {"status": "In Progress", "count": in_progress_count},
        {"status": "Done", "count": done_count}
    ])


@api_bp.route("/dashboard/charts/tasks-per-project", methods=["GET"])
def get_tasks_per_project_chart():
    rows = (
        db.session.query(
            Project.name.label("project_name"),
            func.count(Task.id).label("task_count")
        )
        .outerjoin(Task, Project.id == Task.project_id)
        .group_by(Project.id, Project.name)
        .order_by(Project.name.asc())
        .all()
    )

    return jsonify([
        {"project_name": row.project_name, "task_count": row.task_count}
        for row in rows
    ])


@api_bp.route("/dashboard/charts/tasks-per-assignee", methods=["GET"])
def get_tasks_per_assignee_chart():
    rows = (
        db.session.query(
            Task.assignee.label("assignee"),
            func.count(Task.id).label("task_count")
        )
        .group_by(Task.assignee)
        .order_by(Task.assignee.asc())
        .all()
    )

    return jsonify([
        {"assignee": row.assignee, "task_count": row.task_count}
        for row in rows
    ])


@api_bp.route("/dashboard/overdue-tasks", methods=["GET"])
def get_overdue_tasks():
    overdue_tasks = (
        Task.query
        .filter(Task.status != "Done", Task.deadline < date.today())
        .order_by(Task.deadline.asc())
        .all()
    )

    return jsonify([task.to_dict() for task in overdue_tasks])


@api_bp.route("/users", methods=["GET"])
def get_users():
    users = User.query.order_by(User.name.asc()).all()
    return jsonify([user.to_dict() for user in users])


@api_bp.route("/projects", methods=["GET"])
def get_projects():
    projects = Project.query.order_by(Project.id.desc()).all()
    return jsonify([project.to_dict() for project in projects])


@api_bp.route("/projects", methods=["POST"])
def create_project():
    data = request.get_json()

    required_fields = ["name", "description", "start_date", "end_date", "owner"]
    for field in required_fields:
        if field not in data or data[field] in [None, ""]:
            return jsonify({"error": f"{field} is required"}), 400

    try:
        start_date_value = datetime.strptime(data["start_date"], "%Y-%m-%d").date()
        end_date_value = datetime.strptime(data["end_date"], "%Y-%m-%d").date()
    except ValueError:
        return jsonify({"error": "Invalid date format"}), 400

    if end_date_value < start_date_value:
        return jsonify({"error": "End date must be after start date"}), 400

    project = Project(
        name=data["name"].strip(),
        description=data["description"].strip(),
        start_date=start_date_value,
        end_date=end_date_value,
        owner=data["owner"].strip()
    )

    db.session.add(project)
    db.session.commit()

    return jsonify({"message": "Project created successfully", "project": project.to_dict()}), 201


@api_bp.route("/tasks", methods=["GET"])
def get_tasks():
    status = request.args.get("status")
    priority = request.args.get("priority")
    project_id = request.args.get("project_id")

    query = Task.query

    if status and status != "All":
        query = query.filter(Task.status == status)

    if priority and priority != "All":
        query = query.filter(Task.priority == priority)

    if project_id and project_id != "All":
        query = query.filter(Task.project_id == int(project_id))

    tasks = query.order_by(Task.id.desc()).all()
    return jsonify([task.to_dict() for task in tasks])


@api_bp.route("/tasks", methods=["POST"])
def create_task():
    data = request.get_json()

    required_fields = ["title", "description", "status", "priority", "deadline", "assignee", "project_id"]
    for field in required_fields:
        if field not in data or data[field] in [None, ""]:
            return jsonify({"error": f"{field} is required"}), 400

    project = Project.query.get(data["project_id"])
    if not project:
        return jsonify({"error": "Project not found"}), 404

    try:
        deadline_value = datetime.strptime(data["deadline"], "%Y-%m-%d").date()
    except ValueError:
        return jsonify({"error": "Invalid deadline format"}), 400

    valid_statuses = ["To Do", "In Progress", "Done"]
    valid_priorities = ["Low", "Medium", "High"]

    if data["status"] not in valid_statuses:
        return jsonify({"error": "Invalid task status"}), 400

    if data["priority"] not in valid_priorities:
        return jsonify({"error": "Invalid task priority"}), 400

    completed_at = datetime.utcnow() if data["status"] == "Done" else None

    task = Task(
        title=data["title"].strip(),
        description=data["description"].strip(),
        status=data["status"],
        priority=data["priority"],
        deadline=deadline_value,
        assignee=data["assignee"].strip(),
        project_id=int(data["project_id"]),
        completed_at=completed_at
    )

    db.session.add(task)
    db.session.commit()

    return jsonify({"message": "Task created successfully", "task": task.to_dict()}), 201


@api_bp.route("/tasks/<int:task_id>/status", methods=["PUT"])
def update_task_status(task_id):
    task = Task.query.get(task_id)
    if not task:
        return jsonify({"error": "Task not found"}), 404

    data = request.get_json()
    new_status = data.get("status")

    valid_statuses = ["To Do", "In Progress", "Done"]
    if new_status not in valid_statuses:
        return jsonify({"error": "Invalid status"}), 400

    task.status = new_status

    if new_status == "Done" and not task.completed_at:
        task.completed_at = datetime.utcnow()
    elif new_status != "Done":
        task.completed_at = None

    db.session.commit()

    return jsonify({"message": "Task status updated successfully", "task": task.to_dict()})