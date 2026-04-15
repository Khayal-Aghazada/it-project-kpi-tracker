async function fetchJson(url) {
    const response = await fetch(url);
    return await response.json();
}

function renderKpiCards(kpis) {
    const container = document.getElementById("kpiCards");

    const items = [
        { title: "Total Projects", value: kpis.total_projects, className: "kpi-blue" },
        { title: "Total Tasks", value: kpis.total_tasks, className: "kpi-purple" },
        { title: "Completed Tasks", value: kpis.completed_tasks, className: "kpi-green" },
        { title: "In Progress Tasks", value: kpis.in_progress_tasks, className: "kpi-orange" },
        { title: "To Do Tasks", value: kpis.todo_tasks, className: "kpi-blue" },
        { title: "Overdue Tasks", value: kpis.overdue_tasks, className: "kpi-red" },
        { title: "Completion Rate", value: `${kpis.completion_rate}%`, className: "kpi-teal" },
        { title: "Overdue Rate", value: `${kpis.overdue_rate}%`, className: "kpi-red" }
    ];

    container.innerHTML = items.map(item => `
        <div class="kpi-card ${item.className}">
            <div class="title">${item.title}</div>
            <div class="value">${item.value}</div>
        </div>
    `).join("");
}

function getStatusBadge(status) {
    const key = status.toLowerCase().replace(/\s/g, "");
    return `<span class="status-badge status-${key}">${status}</span>`;
}

function getPriorityBadge(priority) {
    const key = priority.toLowerCase();
    return `<span class="priority-badge priority-${key}">${priority}</span>`;
}

function createTaskStatusChart(data) {
    $("#taskStatusChart").dxPieChart({
        dataSource: data,
        palette: ["#2563eb", "#ea580c", "#16a34a"],
        type: "doughnut",
        innerRadius: 0.6,
        legend: {
            visible: true,
            horizontalAlignment: "center",
            verticalAlignment: "bottom"
        },
        series: [{
            argumentField: "status",
            valueField: "count",
            label: {
                visible: true,
                connector: { visible: true }
            }
        }],
        tooltip: {
            enabled: true
        }
    });
}

function createTasksPerProjectChart(data) {
    $("#tasksPerProjectChart").dxChart({
        dataSource: data,
        series: [{
            argumentField: "project_name",
            valueField: "task_count",
            type: "bar",
            name: "Tasks"
        }],
        argumentAxis: {
            label: {
                overlappingBehavior: "stagger",
                wordWrap: "breakWord"
            }
        },
        legend: { visible: false },
        tooltip: { enabled: true }
    });
}

function createTasksPerAssigneeChart(data) {
    $("#tasksPerAssigneeChart").dxChart({
        dataSource: data,
        series: [{
            argumentField: "assignee",
            valueField: "task_count",
            type: "bar",
            name: "Tasks"
        }],
        argumentAxis: {
            label: {
                overlappingBehavior: "stagger",
                wordWrap: "breakWord"
            }
        },
        legend: { visible: false },
        tooltip: { enabled: true }
    });
}

async function loadDashboard() {
    const [kpis, projects, tasks, taskStatusData, tasksPerProjectData, tasksPerAssigneeData, overdueTasks] = await Promise.all([
        fetchJson("/api/dashboard/kpis"),
        fetchJson("/api/projects"),
        fetchJson("/api/tasks"),
        fetchJson("/api/dashboard/charts/task-status"),
        fetchJson("/api/dashboard/charts/tasks-per-project"),
        fetchJson("/api/dashboard/charts/tasks-per-assignee"),
        fetchJson("/api/dashboard/overdue-tasks")
    ]);

    renderKpiCards(kpis);
    createTaskStatusChart(taskStatusData);
    createTasksPerProjectChart(tasksPerProjectData);
    createTasksPerAssigneeChart(tasksPerAssigneeData);

    $("#overdueTasksGrid").dxDataGrid({
        dataSource: overdueTasks,
        keyExpr: "id",
        showBorders: true,
        paging: { pageSize: 8 },
        searchPanel: { visible: true },
        columns: [
            { dataField: "title", caption: "Task" },
            { dataField: "project_name", caption: "Project" },
            { dataField: "assignee", caption: "Assignee" },
            {
                dataField: "priority",
                caption: "Priority",
                cellTemplate(container, options) {
                    container.append(getPriorityBadge(options.value));
                }
            },
            { dataField: "deadline", caption: "Deadline" }
        ]
    });

    $("#projectsGrid").dxDataGrid({
        dataSource: projects,
        keyExpr: "id",
        showBorders: true,
        paging: { pageSize: 8 },
        searchPanel: { visible: true },
        headerFilter: { visible: true },
        columns: [
            { dataField: "name", caption: "Project Name" },
            { dataField: "description", caption: "Description" },
            { dataField: "start_date", caption: "Start Date" },
            { dataField: "end_date", caption: "End Date" },
            { dataField: "owner", caption: "Owner" }
        ]
    });

    $("#tasksGrid").dxDataGrid({
        dataSource: tasks,
        keyExpr: "id",
        showBorders: true,
        paging: { pageSize: 8 },
        searchPanel: { visible: true },
        headerFilter: { visible: true },
        columns: [
            { dataField: "title", caption: "Task" },
            { dataField: "project_name", caption: "Project" },
            { dataField: "assignee", caption: "Assignee" },
            {
                dataField: "status",
                caption: "Status",
                cellTemplate(container, options) {
                    container.append(getStatusBadge(options.value));
                }
            },
            {
                dataField: "priority",
                caption: "Priority",
                cellTemplate(container, options) {
                    container.append(getPriorityBadge(options.value));
                }
            },
            { dataField: "deadline", caption: "Deadline" }
        ]
    });
}

document.addEventListener("DOMContentLoaded", loadDashboard);