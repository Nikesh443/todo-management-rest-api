import { Link } from "react-router-dom";

function Brand() {
    return (
        <Link className="brand" to="/login" aria-label="Daymark home">
            <span className="brand-mark" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
            </span>
            daymark
        </Link>
    );
}

function AuthStory() {
    return (
        <aside className="signup-story" aria-label="About Daymark">
            <Brand />
            <div className="story-copy">
                <span className="eyebrow">A calmer way to get things done</span>
                <h1>Make room for the work that matters.</h1>
                <p>
                    Bring your tasks and your people together. A little more
                    clarity makes a lot more room to do your best work.
                </p>
            </div>
            <div className="preview-card" aria-hidden="true">
                <div className="preview-heading">
                    <span className="preview-icon">✓</span>
                    <div>
                        <strong>Team launch</strong>
                        <span>Weekly progress</span>
                    </div>
                    <div className="avatar-stack">
                        <i>A</i>
                        <i>M</i>
                        <i>J</i>
                    </div>
                </div>
                <div className="progress-track"><span /></div>
                <div className="preview-task">
                    <span className="task-check">✓</span>
                    Plan the project kickoff
                    <small>Done</small>
                </div>
                <div className="preview-task">
                    <span className="task-empty" />
                    Share the first draft
                    <small>Today</small>
                </div>
            </div>
            <p className="story-note">Thoughtful planning, better days.</p>
        </aside>
    );
}

export default function AuthLayout({ children }) {
    return (
        <div className="signup-page">
            <AuthStory />
            <main className="signup-panel">
                <div className="mobile-brand"><Brand /></div>
                {children}
                <p className="panel-caption">A little clarity goes a long way.</p>
            </main>
        </div>
    );
}
