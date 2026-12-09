
const features = ["Sign in to see your own todos; the todo and profile pages are protected", "Add todos, edit their titles, and mark them complete", "Sort by date or title, and search as you type", "Filter by all, active or completed, with the filter saved in the URL so it can be bookmarked", "Move between pages of todos with Previous and Next buttons", "See your progress on the profile page: total, completed, active and percentage done"];

const technologies = ["React 19 (components, hooks, Context and useReducer)", "React Router 8 (client-side routing and protected routes)", "Vite (development server and build tool)"];

function AboutPage() {

    return (
        <div>
            <h2>About This App</h2>
            <p>A todo app for keeping track of tasks, built as part of a React course.</p>
            
            <section>
                <h3>Features</h3>
                <ul>
                    {features.map((feature) => (
                        <li key={feature}>
                            {feature}
                        </li>
                    ))}
                </ul>
            </section>

            <section>
                <h3>Built with</h3>
                <ul>
                    {technologies.map((tech) => (
                        <li key={tech}>
                            {tech}
                        </li>
                    ))}
                </ul>
            </section>
        </div>
    )
}

export default AboutPage;

