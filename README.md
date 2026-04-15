# IT Project Management & KPI Tracker

A web-based dashboard for managing IT projects, tracking tasks, and
analyzing performance through KPIs and reports.

## Features

-   Project management (create and track projects)
-   Task management with status updates (To Do / In Progress / Done)
-   KPI dashboard (completion rate, overdue tasks, workload
    distribution)
-   Interactive charts (task status, tasks per project, tasks per
    assignee)
-   Reports center with:
    -   KPI summary report
    -   Task status report
    -   Assignee workload report
-   Excel export for all reports
-   Date-based filtering for reporting

## Tech Stack

-   Python (Flask)
-   SQLite
-   Pandas (Excel export)
-   DevExpress (DevExtreme UI components)
-   HTML / CSS / JavaScript

## Setup

``` bash
pip install -r requirements.txt
python seed_data.py
python app.py
```

Then open:

http://127.0.0.1:5000

## Purpose

This project simulates an internal IT project management tool used to
plan tasks, track progress, analyze KPIs, and generate structured
reports for decision-making and project coordination.
