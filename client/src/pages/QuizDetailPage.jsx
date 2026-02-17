import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { fetchQuizDetail, fetchQuizAttempts } from '../api'

export default function QuizDetailPage() {
    const { quizId } = useParams()
    const [quiz, setQuiz] = useState(null)
    const [attempts, setAttempts] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        async function load() {
            try {
                const [quizData, attemptsData] = await Promise.all([
                    fetchQuizDetail(quizId),
                    fetchQuizAttempts(quizId),
                ])
                setQuiz(quizData)
                setAttempts(attemptsData)
            } catch (err) {
                setError(err.message)
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [quizId])

    function formatDate(iso) {
        return new Date(iso).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        })
    }

    if (loading) {
        return (
            <div className="container">
                <div className="loading-container">
                    <div className="spinner"></div>
                    <p className="loading-text">Loading quiz...</p>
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
        <div className="container" style={{ maxWidth: 900 }}>
            <div className="page-header">
                <h1 className="page-title">{quiz.title}</h1>
                {quiz.description && <p className="page-subtitle">{quiz.description}</p>}
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginBottom: '2.5rem' }}>
                <Link to={`/quiz/${quizId}/attempt`} className="btn btn-primary btn-lg" id="start-quiz-btn">
                    🎯 Start Quiz
                </Link>
                <Link to="/" className="btn btn-secondary btn-lg">
                    ← Back
                </Link>
            </div>

            <div className="card" style={{ marginBottom: '1.5rem' }}>
                <div className="card-meta" style={{ marginBottom: '1rem' }}>
                    <span className="badge badge-purple">
                        📋 {quiz.questions.length} questions
                    </span>
                    <span className="badge badge-cyan">
                        👥 {attempts.length} attempts
                    </span>
                    <span className="card-meta-item">
                        🕐 Created {formatDate(quiz.created_at)}
                    </span>
                </div>
            </div>

            {/* Leaderboard */}
            <h2 style={{
                fontSize: '1.3rem',
                fontWeight: 700,
                marginBottom: '1rem',
                letterSpacing: '-0.01em',
            }}>
                🏆 Leaderboard
            </h2>

            {attempts.length === 0 ? (
                <div className="card">
                    <div className="empty-state" style={{ padding: '2rem' }}>
                        <div className="empty-state-icon">🏆</div>
                        <p className="empty-state-text">No attempts yet. Be the first to take this quiz!</p>
                    </div>
                </div>
            ) : (
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    <div className="leaderboard-row header">
                        <span>#</span>
                        <span>Name</span>
                        <span style={{ textAlign: 'center' }}>Score</span>
                        <span style={{ textAlign: 'center' }}>%</span>
                    </div>
                    {attempts
                        .sort((a, b) => b.percentage - a.percentage)
                        .map((attempt, idx) => (
                            <Link
                                to={`/results/${attempt.id}`}
                                key={attempt.id}
                                className="leaderboard-row"
                                style={{ textDecoration: 'none', color: 'inherit' }}
                            >
                                <span className="leaderboard-rank">{idx + 1}</span>
                                <span className="leaderboard-name">{attempt.participant_name}</span>
                                <span className="leaderboard-score">
                                    {attempt.score}/{attempt.total_questions}
                                </span>
                                <span className="leaderboard-percentage" style={{
                                    color: attempt.percentage >= 80
                                        ? 'var(--success)'
                                        : attempt.percentage >= 50
                                            ? 'var(--warning)'
                                            : 'var(--error)',
                                }}>
                                    {attempt.percentage}%
                                </span>
                            </Link>
                        ))}
                </div>
            )}
        </div>
    )
}
