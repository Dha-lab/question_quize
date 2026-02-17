import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom'
import HomePage from './pages/HomePage'
import CreateQuizPage from './pages/CreateQuizPage'
import QuizAttemptPage from './pages/QuizAttemptPage'
import ResultsPage from './pages/ResultsPage'
import QuizDetailPage from './pages/QuizDetailPage'

function Navbar() {
    const location = useLocation()

    return (
        <nav className="navbar">
            <div className="navbar-inner">
                <Link to="/" className="navbar-brand">
                    <span className="brand-icon">⚡</span>
                    QuizBuilder
                </Link>
                <div className="navbar-nav">
                    <Link
                        to="/"
                        className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
                    >
                        Browse
                    </Link>
                    <Link to="/create" className="nav-link-cta">
                        + Create Quiz
                    </Link>
                </div>
            </div>
        </nav>
    )
}

export default function App() {
    return (
        <Router>
            <Navbar />
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/create" element={<CreateQuizPage />} />
                <Route path="/quiz/:quizId" element={<QuizDetailPage />} />
                <Route path="/quiz/:quizId/attempt" element={<QuizAttemptPage />} />
                <Route path="/results/:attemptId" element={<ResultsPage />} />
            </Routes>
        </Router>
    )
}
