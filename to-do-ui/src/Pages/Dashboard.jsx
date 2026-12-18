import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../Context/authContext";
import apiClient from "../API/apiClient";

const emptyForm = {
    title: "",
    description: "",
    isCompleted: false,
    dueDate: "",
};

function getErrorMessage(error, fallback) {
    return error.response?.data?.message || fallback;
}

export default function Dashboard() {
    const { logout } = useContext(AuthContext);
    const [tasks, setTasks] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        apiClient.get("/tasks")
            .then((response) => {
                if (!Array.isArray(response.data)) {
                    throw new Error("The server returned an unexpected task list.");
                }
                if (isMounted) setTasks(response.data);
            })
            .catch((requestError) => {
                if (isMounted) {
                    setError(getErrorMessage(requestError, "Unable to load tasks. Please try again."));
                }
            })
            .finally(() => {
                if (isMounted) setLoading(false);
            });

        return () => {
            isMounted = false;
        };
    }, []);

    const completedCount = tasks.filter((task) => task.isCompleted).length;

    const updateForm = (event) => {
        const { name, value, type, checked } = event.target;
        setForm((currentForm) => ({
            ...currentForm,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const resetForm = () => {
        setForm(emptyForm);
        setEditingId(null);
    };

    const startEditing = (task) => {
        setForm({
            title: task.title || "",
            description: task.description || "",
            isCompleted: Boolean(task.isCompleted),
            dueDate: task.dueDate ? task.dueDate.slice(0, 10) : "",
        });
        setEditingId(task._id);
        setError("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError("");

        const payload = {
            title: form.title.trim(),
            description: form.description.trim(),
            isCompleted: form.isCompleted,
            ...(form.dueDate ? { dueDate: form.dueDate } : {}),
        };

        try {
            if (editingId) {
                const response = await apiClient.put(`/tasks/${editingId}`, payload);
                setTasks((currentTasks) => currentTasks.map((task) =>
                    task._id === editingId ? response.data : task
                ));
            } else {
                const response = await apiClient.post("/tasks", payload);
                setTasks((currentTasks) => [response.data, ...currentTasks]);
            }
            resetForm();
        } catch (requestError) {
            setError(getErrorMessage(requestError, "Unable to save this task. Please try again."));
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (task) => {
        if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;

        setDeletingId(task._id);
        setError("");
        try {
            await apiClient.delete(`/tasks/${task._id}`);
            setTasks((currentTasks) => currentTasks.filter((item) => item._id !== task._id));
            if (editingId === task._id) resetForm();
        } catch (requestError) {
            setError(getErrorMessage(requestError, "Unable to delete this task. Please try again."));
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <main className="task-dashboard">
            <style>{`
                .task-dashboard {
                    --dash-ink: #20302b;
                    --dash-muted: #78847e;
                    --dash-green: #176f65;
                    --dash-line: #e7ece7;
                    min-height: 100vh;
                    padding: 34px clamp(20px, 5vw, 72px) 60px;
                    background: #f6f8f5;
                    color: var(--dash-ink);
                }
                .dashboard-shell { width: min(1120px, 100%); margin: 0 auto; }
                .dashboard-header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 20px;
                    margin-bottom: 42px;
                }
                .dashboard-brand { display: flex; align-items: center; gap: 11px; }
                .dashboard-brand-mark {
                    display: grid;
                    width: 38px;
                    height: 38px;
                    place-items: center;
                    border-radius: 12px;
                    background: #e4f0e9;
                    color: var(--dash-green);
                    font-size: 19px;
                    font-weight: 800;
                }
                .dashboard-brand strong { font-size: 16px; letter-spacing: -0.5px; }
                .dashboard-brand span { display: block; margin-top: 3px; color: var(--dash-muted); font-size: 11px; }
                .logout-button {
                    padding: 9px 15px;
                    border: 1px solid #dfe6e0;
                    border-radius: 7px;
                    background: #fff;
                    color: #46564f;
                    cursor: pointer;
                    font-size: 12px;
                    font-weight: 650;
                }
                .logout-button:hover { border-color: #b7c8bb; background: #fbfcfb; }
                .dashboard-intro { margin-bottom: 30px; }
                .dashboard-eyebrow {
                    color: var(--dash-green);
                    font-size: 10px;
                    font-weight: 750;
                    letter-spacing: 1.5px;
                    text-transform: uppercase;
                }
                .dashboard-intro h1 {
                    margin: 10px 0 7px;
                    font-family: Georgia, 'Times New Roman', serif;
                    font-size: clamp(32px, 4vw, 43px);
                    font-weight: 500;
                    letter-spacing: -1.5px;
                }
                .dashboard-intro p { margin: 0; color: var(--dash-muted); font-size: 13px; }
                .dashboard-overview {
                    display: flex;
                    align-items: center;
                    gap: 22px;
                    margin: 23px 0 27px;
                    padding: 16px 19px;
                    border: 1px solid var(--dash-line);
                    border-radius: 10px;
                    background: #fff;
                    color: var(--dash-muted);
                    font-size: 12px;
                }
                .dashboard-overview strong { color: var(--dash-ink); font-size: 17px; }
                .overview-divider { width: 1px; height: 28px; background: var(--dash-line); }
                .dashboard-content {
                    display: grid;
                    grid-template-columns: minmax(260px, 330px) minmax(0, 1fr);
                    align-items: start;
                    gap: 24px;
                }
                .task-form-panel, .task-list-panel {
                    border: 1px solid var(--dash-line);
                    border-radius: 12px;
                    background: #fff;
                    box-shadow: 0 8px 26px rgba(40, 62, 49, 0.035);
                }
                .task-form-panel { padding: 22px; }
                .task-form-panel h2, .task-list-heading h2 {
                    margin: 0;
                    font-size: 15px;
                    font-weight: 700;
                    letter-spacing: -0.25px;
                }
                .task-form-hint { margin: 6px 0 20px; color: var(--dash-muted); font-size: 11px; line-height: 1.5; }
                .task-form { display: flex; flex-direction: column; gap: 13px; }
                .task-form label { display: flex; flex-direction: column; gap: 6px; color: #47574f; font-size: 11px; font-weight: 650; }
                .task-form input:not([type="checkbox"]), .task-form textarea {
                    width: 100%;
                    padding: 10px 11px;
                    border: 1px solid #e1e7e2;
                    border-radius: 6px;
                    outline: none;
                    background: #fff;
                    color: var(--dash-ink);
                    font: inherit;
                    font-size: 12px;
                }
                .task-form input:not([type="checkbox"]) { height: 39px; }
                .task-form textarea { min-height: 82px; resize: vertical; }
                .task-form input:focus, .task-form textarea:focus { border-color: #73a99b; box-shadow: 0 0 0 3px rgba(23, 111, 101, 0.09); }
                .task-checkbox-label { flex-direction: row !important; align-items: center; gap: 8px !important; cursor: pointer; }
                .task-checkbox-label input { accent-color: var(--dash-green); }
                .task-form-actions { display: flex; gap: 8px; margin-top: 3px; }
                .task-primary-button, .task-cancel-button {
                    min-height: 39px;
                    padding: 0 13px;
                    border: 0;
                    border-radius: 6px;
                    cursor: pointer;
                    font-size: 11px;
                    font-weight: 700;
                }
                .task-primary-button { flex: 1; background: var(--dash-green); color: #fff; }
                .task-primary-button:hover:not(:disabled) { background: #125c54; }
                .task-primary-button:disabled { cursor: wait; opacity: 0.65; }
                .task-cancel-button { background: #f0f3f0; color: #56645c; }
                .task-list-panel { min-height: 300px; padding: 22px; }
                .task-list-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 17px; }
                .task-count {
                    padding: 5px 9px;
                    border-radius: 20px;
                    background: #edf4ee;
                    color: var(--dash-green);
                    font-size: 10px;
                    font-weight: 700;
                }
                .task-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
                .task-card {
                    min-width: 0;
                    padding: 16px;
                    border: 1px solid #e9ede9;
                    border-radius: 9px;
                    background: #fff;
                }
                .task-card.is-completed { background: #fbfcfa; }
                .task-card-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
                .task-card h3 { margin: 0; overflow-wrap: anywhere; font-size: 13px; font-weight: 700; line-height: 1.45; }
                .task-status {
                    flex: 0 0 auto;
                    padding: 4px 7px;
                    border-radius: 20px;
                    background: #fff3df;
                    color: #956b25;
                    font-size: 9px;
                    font-weight: 700;
                }
                .task-status.done { background: #e8f3eb; color: #36734e; }
                .task-description {
                    min-height: 34px;
                    margin: 10px 0 13px;
                    color: var(--dash-muted);
                    font-size: 11px;
                    line-height: 1.55;
                    overflow-wrap: anywhere;
                    white-space: pre-wrap;
                }
                .task-due-date { padding-top: 10px; border-top: 1px solid #eff1ee; color: #758179; font-size: 10px; }
                .task-card-actions { display: flex; gap: 7px; margin-top: 13px; }
                .task-card-actions button {
                    padding: 6px 9px;
                    border: 1px solid #e5eae5;
                    border-radius: 5px;
                    background: #fff;
                    color: #526158;
                    cursor: pointer;
                    font-size: 10px;
                    font-weight: 650;
                }
                .task-card-actions button:hover:not(:disabled) { background: #f5f8f5; }
                .task-card-actions .task-delete-button { color: #a44747; }
                .task-card-actions button:disabled { cursor: wait; opacity: 0.6; }
                .task-feedback { margin: 0 0 14px; color: #a23e3e; font-size: 11px; line-height: 1.5; }
                .task-empty-state { padding: 45px 18px; color: var(--dash-muted); text-align: center; }
                .task-empty-icon { display: grid; width: 42px; height: 42px; margin: 0 auto 13px; place-items: center; border-radius: 14px; background: #edf4ee; color: var(--dash-green); font-size: 20px; }
                .task-empty-state strong { display: block; margin-bottom: 5px; color: var(--dash-ink); font-size: 12px; }
                .task-empty-state span { font-size: 11px; }
                .task-loading { padding: 40px 10px; color: var(--dash-muted); text-align: center; font-size: 12px; }
                @media (max-width: 800px) {
                    .task-dashboard { padding-top: 24px; }
                    .dashboard-content { grid-template-columns: 1fr; }
                    .task-form-panel { order: 0; }
                }
                @media (max-width: 520px) {
                    .dashboard-header { margin-bottom: 34px; }
                    .dashboard-overview { gap: 14px; padding: 13px; }
                    .task-grid { grid-template-columns: 1fr; }
                    .task-list-panel, .task-form-panel { padding: 17px; }
                }
            `}</style>

            <div className="dashboard-shell">
                <header className="dashboard-header">
                    <div className="dashboard-brand">
                        <div className="dashboard-brand-mark" aria-hidden="true">✓</div>
                        <div>
                            <strong>Collaborative To-Do</strong>
                            <span>Workspace dashboard</span>
                        </div>
                    </div>
                    <button className="logout-button" type="button" onClick={logout}>Logout</button>
                </header>

                <section className="dashboard-intro">
                    <span className="dashboard-eyebrow">Your workspace</span>
                    <h1>Tasks, in good order.</h1>
                    <p>Create, update, and keep track of the work ahead.</p>
                </section>

                <section className="dashboard-overview" aria-label="Task summary">
                    <div><strong>{tasks.length}</strong><br />{tasks.length === 1 ? "total task" : "total tasks"}</div>
                    <span className="overview-divider" aria-hidden="true" />
                    <div><strong>{completedCount}</strong><br />completed</div>
                    <span className="overview-divider" aria-hidden="true" />
                    <div><strong>{tasks.length - completedCount}</strong><br />to do</div>
                </section>

                <div className="dashboard-content">
                    <section className="task-form-panel" aria-labelledby="task-form-heading">
                        <h2 id="task-form-heading">{editingId ? "Edit task" : "Add a task"}</h2>
                        <p className="task-form-hint">
                            {editingId ? "Update the details below and save your changes." : "Capture the next thing you need to get done."}
                        </p>
                        {error && <p className="task-feedback" role="alert">{error}</p>}
                        <form className="task-form" onSubmit={handleSubmit}>
                            <label>
                                Task title
                                <input
                                    autoFocus={Boolean(editingId)}
                                    name="title"
                                    value={form.title}
                                    onChange={updateForm}
                                    maxLength={100}
                                    placeholder="e.g. Prepare project update"
                                    required
                                />
                            </label>
                            <label>
                                Description
                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={updateForm}
                                    placeholder="Add a few helpful details..."
                                />
                            </label>
                            <label>
                                Due date
                                <input
                                    type="date"
                                    name="dueDate"
                                    value={form.dueDate}
                                    onChange={updateForm}
                                />
                            </label>
                            <label className="task-checkbox-label">
                                <input
                                    type="checkbox"
                                    name="isCompleted"
                                    checked={form.isCompleted}
                                    onChange={updateForm}
                                />
                                Mark as completed
                            </label>
                            <div className="task-form-actions">
                                <button className="task-primary-button" type="submit" disabled={saving}>
                                    {saving ? "Saving..." : editingId ? "Save changes" : "Add task"}
                                </button>
                                {editingId && (
                                    <button className="task-cancel-button" type="button" onClick={resetForm}>
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </form>
                    </section>

                    <section className="task-list-panel" aria-labelledby="task-list-heading">
                        <div className="task-list-heading">
                            <h2 id="task-list-heading">All tasks</h2>
                            <span className="task-count">{tasks.length} {tasks.length === 1 ? "task" : "tasks"}</span>
                        </div>
                        {loading ? (
                            <div className="task-loading" role="status">Loading your tasks...</div>
                        ) : tasks.length === 0 ? (
                            <div className="task-empty-state">
                                <div className="task-empty-icon" aria-hidden="true">＋</div>
                                <strong>No tasks yet</strong>
                                <span>Add your first task using the form.</span>
                            </div>
                        ) : (
                            <div className="task-grid">
                                {tasks.map((task) => (
                                    <article className={`task-card${task.isCompleted ? " is-completed" : ""}`} key={task._id}>
                                        <div className="task-card-top">
                                            <h3>{task.title}</h3>
                                            <span className={`task-status${task.isCompleted ? " done" : ""}`}>
                                                {task.isCompleted ? "Completed" : "In progress"}
                                            </span>
                                        </div>
                                        <p className="task-description">{task.description || "No description provided."}</p>
                                        {task.dueDate && (
                                            <div className="task-due-date">
                                                Due {new Date(`${task.dueDate.slice(0, 10)}T00:00:00`).toLocaleDateString(undefined, {
                                                    year: "numeric",
                                                    month: "short",
                                                    day: "numeric",
                                                })}
                                            </div>
                                        )}
                                        <div className="task-card-actions">
                                            <button type="button" onClick={() => startEditing(task)}>Edit</button>
                                            <button
                                                className="task-delete-button"
                                                type="button"
                                                onClick={() => handleDelete(task)}
                                                disabled={deletingId === task._id}
                                            >
                                                {deletingId === task._id ? "Deleting..." : "Delete"}
                                            </button>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </main>
    );
}
