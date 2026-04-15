async function fetchJson(url, options = {}) {
    const response = await fetch(url, options);
    return await response.json();
}

async function loadProjects() {
    const projects = await fetchJson("/api/projects");

    $("#projectsGrid").dxDataGrid({
        dataSource: projects,
        keyExpr: "id",
        showBorders: true,
        paging: { pageSize: 10 },
        searchPanel: { visible: true },
        columns: [
            { dataField: "name", caption: "Project Name" },
            { dataField: "description", caption: "Description" },
            { dataField: "start_date", caption: "Start Date" },
            { dataField: "end_date", caption: "End Date" },
            { dataField: "owner", caption: "Owner" },
            { dataField: "created_at", caption: "Created At" }
        ]
    });
}

function initProjectForm() {
    $("#projectForm").dxForm({
        formData: {
            name: "",
            description: "",
            start_date: null,
            end_date: null,
            owner: ""
        },
        colCount: 1,
        items: [
            { dataField: "name", label: { text: "Project Name" } },
            { dataField: "description", editorType: "dxTextArea", label: { text: "Description" } },
            {
                dataField: "start_date",
                editorType: "dxDateBox",
                editorOptions: { type: "date", displayFormat: "yyyy-MM-dd" },
                label: { text: "Start Date" }
            },
            {
                dataField: "end_date",
                editorType: "dxDateBox",
                editorOptions: { type: "date", displayFormat: "yyyy-MM-dd" },
                label: { text: "End Date" }
            },
            { dataField: "owner", label: { text: "Owner" } }
        ]
    });

    $("#createProjectButton").dxButton({
        text: "Add Project",
        type: "default",
        stylingMode: "contained",
        onClick: async function () {
            const form = $("#projectForm").dxForm("instance");
            const data = form.option("formData");

            if (!data.name || !data.description || !data.start_date || !data.end_date || !data.owner) {
                DevExpress.ui.notify("Please fill all project fields", "warning", 3000);
                return;
            }

            const payload = {
                name: data.name,
                description: data.description,
                start_date: new Date(data.start_date).toISOString().split("T")[0],
                end_date: new Date(data.end_date).toISOString().split("T")[0],
                owner: data.owner
            };

            const result = await fetchJson("/api/projects", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (result.error) {
                DevExpress.ui.notify(result.error, "error", 3000);
                return;
            }

            DevExpress.ui.notify("Project created successfully", "success", 3000);

            form.option("formData", {
                name: "",
                description: "",
                start_date: null,
                end_date: null,
                owner: ""
            });

            await loadProjects();
        }
    });
}

async function initPage() {
    initProjectForm();
    await loadProjects();
}

document.addEventListener("DOMContentLoaded", initPage);