from flask import Blueprint, jsonify, request, send_file
from services.report_service import (
    get_kpi_summary_data,
    get_task_status_report_data,
    get_assignee_workload_report_data,
    export_kpi_summary_excel,
    export_task_status_excel,
    export_assignee_workload_excel
)

report_bp = Blueprint("reports", __name__)


@report_bp.route("/kpi-summary", methods=["GET"])
def kpi_summary():
    start_date = request.args.get("start_date")
    end_date = request.args.get("end_date")
    return jsonify(get_kpi_summary_data(start_date, end_date))


@report_bp.route("/task-status", methods=["GET"])
def task_status_report():
    start_date = request.args.get("start_date")
    end_date = request.args.get("end_date")
    return jsonify(get_task_status_report_data(start_date, end_date))


@report_bp.route("/assignee-workload", methods=["GET"])
def assignee_workload_report():
    start_date = request.args.get("start_date")
    end_date = request.args.get("end_date")
    return jsonify(get_assignee_workload_report_data(start_date, end_date))


@report_bp.route("/export/kpi-summary", methods=["GET"])
def export_kpi_summary():
    start_date = request.args.get("start_date")
    end_date = request.args.get("end_date")
    filepath = export_kpi_summary_excel(start_date, end_date)
    return send_file(filepath, as_attachment=True)


@report_bp.route("/export/task-status", methods=["GET"])
def export_task_status():
    start_date = request.args.get("start_date")
    end_date = request.args.get("end_date")
    filepath = export_task_status_excel(start_date, end_date)
    return send_file(filepath, as_attachment=True)


@report_bp.route("/export/assignee-workload", methods=["GET"])
def export_assignee_workload():
    start_date = request.args.get("start_date")
    end_date = request.args.get("end_date")
    filepath = export_assignee_workload_excel(start_date, end_date)
    return send_file(filepath, as_attachment=True)