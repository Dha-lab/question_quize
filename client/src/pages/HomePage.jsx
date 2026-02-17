import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { fetchQuizzes, deleteQuiz } from '../api'

export default function HomePage() {
    const [quizzes, setQuizzes] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        loadQuizzes()
    }, [])

    async function loadQuizzes() {
        try {
            setLoading(true)
            const data = await fetchQuizzes()
            setQuizzes(data)
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    async function handleDelete(quizId, e) {
        e.preventDefault()
        e.stopPropagation()
        if (!confirm('Are you sure you want to delete this quiz?')) return
        try {
            await deleteQuiz(quizId)
            setQuizzes(quizzes.filter(q => q.id !== quizId))
        } catch (err) {
            alert('Failed to delete quiz')
        }
    }

    function formatDate(iso) {
        return new Date(iso).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        })
    }

    if (loading) {
        return (
            <div className="container">
                <div className="loading-container">
                    <div className="spinner"></div>
                    <p className="loading-text">Loading quizzes...</p>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="container">
                <div className="alert alert-error">⚠️ {error}</div>
            </div>
        )
    }

    return (
        <div className="container">
            <div className="page-header">
                <h1 className="page-title">Explore Quizzes</h1>
                <p className="page-subtitle">Challenge yourself or test others with interactive quizzes</p>
            </div>

            {quizzes.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon">📝</div>
                    <h2 className="empty-state-title">No quizzes yet</h2>
                    <p className="empty-state-text">Be the first to create an interactive quiz!</p>
                    <Link to="/create" className="btn btn-primary btn-lg">
                        + Create Your First Quiz
                    </Link>
                </div>
            ) : (
                <div className="card-grid">
                    {quizzes.map(quiz => (
                        <Link to={`/quiz/${quiz.id}`} key={quiz.id} className="card card-clickable" id={`quiz-card-${quiz.id}`}>
                            <h3 className="card-title">{quiz.title}</h3>
                            <p className="card-description">
                                {quiz.description || 'No description provided.'}
                            </p>
                            <div className="card-meta">
                                <span className="badge badge-purple">
                                    📋 {quiz.question_count} questions
                                </span>
                                <span className="badge badge-cyan">
                                    👥 {quiz.attempt_count} attempts
                                </span>
                                <span className="card-meta-item">
                                    🕐 {formatDate(quiz.created_at)}
                                </span>
                            </div>
                            <div className="card-actions">
                                <span className="btn btn-primary btn-sm">Take Quiz →</span>
                                <button
                                    className="btn btn-danger btn-sm"
                                    onClick={(e) => handleDelete(quiz.id, e)}
                                >
                                    Delete
                                </button>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    )
}
