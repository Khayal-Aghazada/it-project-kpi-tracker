from flask import Blueprint, render_template

page_bp = Blueprint("pages", __name__)

@page_bp.route("/")
def dashboard():
    return render_template("dashboard.html")

@page_bp.route("/projects")
def projects():
    return render_template("projects.html")

@page_bp.route("/tasks")
def tasks():
    return render_template("tasks.html")

@page_bp.route("/reports")
def reports():
    return render_template("reports.html")