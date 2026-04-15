function formatDateForApi(value) {
    if (!value) return "";
    const date = new Date(value);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function getDateFilters() {
    const startDateValue = $("#reportStartDate").dxDateBox("instance").option("value");
    const endDateValue = $("#reportEndDate").dxDateBox("instance").option("value");

    return {
        start_date: formatDateForApi(startDateValue),
        end_date: formatDateForApi(endDateValue)
    };
}

function buildQueryString(params) {
    const query = new URLSearchParams();
    Object.keys(params).forEach(key => {
        if (params[key]) {
            query.append(key, params[key]);
        }
    });
    return query.toString();
}

async function fetchJson(url) {
    const response = await fetch(url);
    return await response.json();
}

function initDateFilters() {
    $("#reportStartDate").dxDateBox({
        type: "date",
        displayFormat: "yyyy-MM-dd",
        value: null
    });

    $("#reportEndDate").dxDateBox({
        type: "date",
        displayFormat: "yyyy-MM-dd",
        value: null
    });

    $("#loadReportsButton").dxButton({
        text: "Load Reports",
        type: "default",
        onClick: async function () {
            await loadReports();
        }
    });
}

function initExportButtons() {
    $("#exportKpiButton").dxButton({
        text: "Export KPI Excel",
        type: "success",
        onClick: function () {
            const query = buildQueryString(getDateFilters());
            window.location.href = `/api/reports/export/kpi-summary?${query}`;
        }
    });

    $("#exportTaskStatusButton").dxButton({
        text: "Export Task Status Excel",
        type: "success",
        onClick: function () {
            const query = buildQueryString(getDateFilters());
            window.location.href = `/api/reports/export/task-status?${query}`;
        }
    });

    $("#exportAssigneeWorkloadButton").dxButton({
        text: "Export Assignee Workload Excel",
        type: "success",
        onClick: function () {
            const query = buildQueryString(getDateFilters());
            window.location.href = `/api/reports/export/assignee-workload?${query}`;
        }
    });
}

async function loadReports() {
    const filters = getDateFilters();
    const query = buildQueryString(filters);

    const [kpiData, taskStatusData, assigneeWorkloadData] = await Promise.all([
        fetchJson(`/api/reports/kpi-summary?${query}`),
        fetchJson(`/api/reports/task-status?${query}`),
        fetchJson(`/api/reports/assignee-workload?${query}`)
    ]);

    $("#kpiSummaryGrid").dxDataGrid({
        dataSource: kpiData,
        keyExpr: "metric",
        showBorders: true,
        paging: { pageSize: 10 },
        columns: [
            { dataField: "metric", caption: "Metric" },
            { dataField: "value", caption: "Value" }
        ]
    });

    $("#taskStatusGrid").dxDataGrid({
        dataSource: taskStatusData,
        keyExpr: "created_at",
        showBorders: true,
        paging: { pageSize: 10 },
        searchPanel: { visible: true },
        columns: [
            { dataField: "title", caption: "Task" },
            { dataField: "project_name", caption: "Project" },
            { dataField: "assignee", caption: "Assignee" },
            { dataField: "status", caption: "Status" },
            { dataField: "priority", caption: "Priority" },
            { dataField: "deadline", caption: "Deadline" },
            { dataField: "created_at", caption: "Created At" },
            { dataField: "completed_at", caption: "Completed At" }
        ]
    });

    $("#assigneeWorkloadGrid").dxDataGrid({
        dataSource: assigneeWorkloadData,
        keyExpr: "assignee",
        showBorders: true,
        paging: { pageSize: 10 },
        searchPanel: { visible: true },
        columns: [
            { dataField: "assignee", caption: "Assignee" },
            { dataField: "total_tasks", caption: "Total Tasks" },
            { dataField: "todo_tasks", caption: "To Do" },
            { dataField: "in_progress_tasks", caption: "In Progress" },
            { dataField: "done_tasks", caption: "Done" },
            { dataField: "overdue_tasks", caption: "Overdue Tasks" }
        ]
    });
}

async function initPage() {
    initDateFilters();
    initExportButtons();
    await loadReports();
}

document.addEventListener("DOMContentLoaded", initPage);