let projectsCache = [];
let usersCache = [];
let currentStatusFilter = "All";
let currentPriorityFilter = "All";
let currentProjectFilter = "All";

async function fetchJson(url, options = {}) {
    const response = await fetch(url, options);
    return await response.json();
}

function getStatusBadge(status) {
    const key = status.toLowerCase().replace(/\s/g, "");
    return `<span class="status-badge status-${key}">${status}</span>`;
}

function getPriorityBadge(priority) {
    const key = priority.toLowerCase();
    return `<span class="priority-badge priority-${key}">${priority}</span>`;
}

async function loadTasks() {
    const query = new URLSearchParams({
        status: currentStatusFilter,
        priority: currentPriorityFilter,
        project_id: currentProjectFilter
    });

    const tasks = await fetchJson(`/api/tasks?${query.toString()}`);

    $("#tasksGrid").dxDataGrid({
        dataSource: tasks,
        keyExpr: "id",
        showBorders: true,
        paging: { pageSize: 10 },
        searchPanel: { visible: true },
        headerFilter: { visible: true },
        editing: {
            mode: "row",
            allowUpdating: true,
            allowAdding: false,
            allowDeleting: false
        },
        columns: [
            { dataField: "title", caption: "Task", allowEditing: false },
            { dataField: "project_name", caption: "Project", allowEditing: false },
            { dataField: "assignee", caption: "Assignee", allowEditing: false },
            {
                dataField: "status",
                caption: "Status",
                lookup: {
                    dataSource: ["To Do", "In Progress", "Done"]
                },
                cellTemplate(container, options) {
                    container.append(getStatusBadge(options.value));
                }
            },
            {
                dataField: "priority",
                caption: "Priority",
                allowEditing: false,
                cellTemplate(container, options) {
                    container.append(getPriorityBadge(options.value));
                }
            },
            { dataField: "deadline", caption: "Deadline", allowEditing: false }
        ],
        onRowUpdating: async function (e) {
            const newStatus = e.newData.status || e.oldData.status;

            const result = await fetchJson(`/api/tasks/${e.oldData.id}/status`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus })
            });

            if (result.error) {
                DevExpress.ui.notify(result.error, "error", 3000);
                return;
            }

            DevExpress.ui.notify("Task status updated successfully", "success", 3000);
            await loadTasks();
        }
    });
}

async function loadReferenceData() {
    projectsCache = await fetchJson("/api/projects");
    usersCache = await fetchJson("/api/users");
}

function initFilters() {
    $("#statusFilter").dxSelectBox({
        dataSource: ["All", "To Do", "In Progress", "Done"],
        value: "All",
        onValueChanged: async function (e) {
            currentStatusFilter = e.value;
            await loadTasks();
        }
    });

    $("#priorityFilter").dxSelectBox({
        dataSource: ["All", "Low", "Medium", "High"],
        value: "All",
        onValueChanged: async function (e) {
            currentPriorityFilter = e.value;
            await loadTasks();
        }
    });

    $("#projectFilter").dxSelectBox({
        dataSource: [{ id: "All", name: "All" }, ...projectsCache],
        valueExpr: "id",
        displayExpr: "name",
        value: "All",
        searchEnabled: true,
        onValueChanged: async function (e) {
            currentProjectFilter = e.value;
            await loadTasks();
        }
    });

    $("#clearFiltersButton").dxButton({
        text: "Clear Filters",
        type: "normal",
        onClick: async function () {
            currentStatusFilter = "All";
            currentPriorityFilter = "All";
            currentProjectFilter = "All";

            $("#statusFilter").dxSelectBox("instance").option("value", "All");
            $("#priorityFilter").dxSelectBox("instance").option("value", "All");
            $("#projectFilter").dxSelectBox("instance").option("value", "All");

            await loadTasks();
        }
    });
}

function initTaskForm() {
    $("#taskForm").dxForm({
        formData: {
            title: "",
            description: "",
            status: "To Do",
            priority: "Medium",
            deadline: null,
            assignee: null,
            project_id: null
        },
        colCount: 1,
        items: [
            { dataField: "title", label: { text: "Task Title" } },
            { dataField: "description", editorType: "dxTextArea", label: { text: "Description" } },
            {
                dataField: "status",
                editorType: "dxSelectBox",
                editorOptions: {
                    dataSource: ["To Do", "In Progress", "Done"]
                },
                label: { text: "Status" }
            },
            {
                dataField: "priority",
                editorType: "dxSelectBox",
                editorOptions: {
                    dataSource: ["Low", "Medium", "High"]
                },
                label: { text: "Priority" }
            },
            {
                dataField: "deadline",
                editorType: "dxDateBox",
                editorOptions: {
                    type: "date",
                    displayFormat: "yyyy-MM-dd"
                },
                label: { text: "Deadline" }
            },
            {
                dataField: "assignee",
                editorType: "dxSelectBox",
                editorOptions: {
                    dataSource: usersCache,
                    valueExpr: "name",
                    displayExpr: "name",
                    searchEnabled: true
                },
                label: { text: "Assignee" }
            },
            {
                dataField: "project_id",
                editorType: "dxSelectBox",
                editorOptions: {
                    dataSource: projectsCache,
                    valueExpr: "id",
                    displayExpr: "name",
                    searchEnabled: true
                },
                label: { text: "Project" }
            }
        ]
    });

    $("#createTaskButton").dxButton({
        text: "Add Task",
        type: "success",
        stylingMode: "contained",
        onClick: async function () {
            const form = $("#taskForm").dxForm("instance");
            const data = form.option("formData");

            if (!data.title || !data.description || !data.status || !data.priority || !data.deadline || !data.assignee || !data.project_id) {
                DevExpress.ui.notify("Please fill all task fields", "warning", 3000);
                return;
            }

            const payload = {
                title: data.title,
                description: data.description,
                status: data.status,
                priority: data.priority,
                deadline: new Date(data.deadline).toISOString().split("T")[0],
                assignee: data.assignee,
                project_id: data.project_id
            };

            const result = await fetchJson("/api/tasks", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (result.error) {
                DevExpress.ui.notify(result.error, "error", 3000);
                return;
            }

            DevExpress.ui.notify("Task created successfully", "success", 3000);

            form.option("formData", {
                title: "",
                description: "",
                status: "To Do",
                priority: "Medium",
                deadline: null,
                assignee: null,
                project_id: null
            });

            await loadTasks();
        }
    });
}

async function initPage() {
    await loadReferenceData();
    initFilters();
    initTaskForm();
    await loadTasks();
}

document.addEventListener("DOMContentLoaded", initPage);