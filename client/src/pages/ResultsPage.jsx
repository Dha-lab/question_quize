import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { fetchAttemptResult } from '../api'

export default function ResultsPage() {
    const { attemptId } = useParams()
    const [result, setResult] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        async function load() {
            try {
                const data = await fetchAttemptResult(attemptId)
                setResult(data)
            } catch (err) {
                setError(err.message)
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [attemptId])

    function getGrade(pct) {
        if (pct >= 80) return { label: 'Excellent!', class: 'excellent', message: 'Outstanding performance! You really know your stuff.' }
        if (pct >= 60) return { label: 'Good Job!', class: 'good', message: 'Solid performance! A little more practice and you\'ll be perfect.' }
        if (pct >= 40) return { label: 'Not Bad', class: 'average', message: 'Room for improvement. Review the topics and try again!' }
        return { label: 'Keep Trying', class: 'poor', message: 'Don\'t give up! Review the material and give it another shot.' }
    }

    if (loading) {
        return (
            <div className="container">
                <div className="loading-container">
                    <div className="spinner"></div>
                    <p className="loading-text">Loading results...</p>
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

    const grade = getGrade(result.percentage)

    return (
        <div className="container" style={{ maxWidth: 800, margin: '0 auto' }}>

            {/* Score Hero */}
            <div className="result-hero">
                <div className={`result-score-circle ${grade.class}`}>
                    <span className="result-percentage">{result.percentage}%</span>
                    <span className="result-fraction">{result.score}/{result.total_questions}</span>
                </div>
                <h1 className="result-label">{grade.label}</h1>
                <p className="result-message">{grade.message}</p>
                <p style={{ color: 'var(--text-muted)', marginTop: '0.75rem', fontSize: '0.9rem' }}>
                    {result.participant_name} • {result.quiz_title}
                </p>
            </div>

            {/* Action buttons */}
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginBottom: '2rem' }}>
                <Link to="/" className="btn btn-secondary">
                    ← Browse Quizzes
                </Link>
            </div>

            {/* Answer Review */}
            <h2 style={{
                fontSize: '1.3rem',
                fontWeight: 700,
                marginBottom: '1rem',
                letterSpacing: '-0.01em',
            }}>
                📝 Answer Review
            </h2>

            {result.answers.map((ans, idx) => (
                <div key={idx} className={`result-answer-item ${ans.is_correct ? 'correct' : 'incorrect'}`}>
                    <div className="result-answer-question">
                        <span style={{ marginRight: 8, opacity: 0.5 }}>Q{idx + 1}.</span>
                        {ans.question_text}
                    </div>
                    <div className="result-answer-detail">
                        <span>{ans.is_correct ? '✅' : '❌'}</span>
                        <span>Your answer: </span>
                        <span className={ans.is_correct ? 'correct-text' : 'incorrect-text'}>
                            {ans.selected_option_text}
                        </span>
                    </div>
                    {!ans.is_correct && (
                        <div className="result-answer-detail">
                            <span>✅</span>
                            <span>Correct answer: </span>
                            <span className="correct-text">{ans.correct_option_text}</span>
                        </div>
                    )}
                </div>
            ))}

            <div style={{ textAlign: 'center', margin: '2rem 0' }}>
                <Link to="/" className="btn btn-primary btn-lg">
                    Back to Home
                </Link>
            </div>
        </div>
    )
}
