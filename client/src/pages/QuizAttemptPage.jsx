import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { fetchQuizForAttempt, submitQuizAttempt } from '../api'

export default function QuizAttemptPage() {
    const { quizId } = useParams()
    const navigate = useNavigate()

    const [quiz, setQuiz] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [answers, setAnswers] = useState({})
    const [submitting, setSubmitting] = useState(false)

    // Name modal
    const [showNameModal, setShowNameModal] = useState(true)
    const [participantName, setParticipantName] = useState('')

    useEffect(() => {
        async function load() {
            try {
                const data = await fetchQuizForAttempt(quizId)
                setQuiz(data)
            } catch (err) {
                setError(err.message)
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [quizId])

    function selectOption(questionId, optionId) {
        setAnswers({ ...answers, [questionId]: optionId })
    }

    async function handleSubmit() {
        if (!participantName.trim()) return

        const payload = {
            participant_name: participantName.trim(),
            answers: quiz.questions.map(q => ({
                question_id: q.id,
                selected_option_id: answers[q.id] || null,
            })),
        }

        try {
            setSubmitting(true)
            const result = await submitQuizAttempt(quizId, payload)
            navigate(`/results/${result.id}`)
        } catch (err) {
            setError(`Failed to submit: ${err.message}`)
            setSubmitting(false)
        }
    }

    function handleStartQuiz(e) {
        e.preventDefault()
        if (participantName.trim()) {
            setShowNameModal(false)
        }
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

    const answeredCount = Object.keys(answers).length
    const totalCount = quiz.questions.length
    const progress = totalCount > 0 ? (answeredCount / totalCount) * 100 : 0

    return (
        <div className="container" style={{ maxWidth: 800, margin: '0 auto' }}>
            {/* Name Modal */}
            {showNameModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h2 className="modal-title">Enter Your Name</h2>
                        <p className="modal-text">
                            Your name will appear on the leaderboard after completing <strong>{quiz.title}</strong>.
                        </p>
                        <form onSubmit={handleStartQuiz}>
                            <div className="form-group">
                                <input
                                    id="participant-name"
                                    className="form-input"
                                    type="text"
                                    placeholder="Your name"
                                    value={participantName}
                                    onChange={e => setParticipantName(e.target.value)}
                                    autoFocus
                                />
                            </div>
                            <button
                                type="submit"
                                className="btn btn-primary btn-lg btn-block"
                                disabled={!participantName.trim()}
                                id="start-attempt-btn"
                            >
                                Start Quiz →
                            </button>
                        </form>
                    </div>
                </div>
            )}

            <div className="page-header" style={{ marginBottom: '1.5rem' }}>
                <h1 className="page-title">{quiz.title}</h1>
            </div>

            {/* Progress Bar */}
            <div className="quiz-progress">
                <div className="progress-text">
                    <span>Progress</span>
                    <span>{answeredCount} / {totalCount} answered</span>
                </div>
                <div className="progress-bar-bg">
                    <div className="progress-bar-fill" style={{ width: `${progress}%` }}></div>
                </div>
            </div>

            {/* Questions */}
            {quiz.questions.map((q, qIdx) => (
                <div key={q.id} className="attempt-question" id={`attempt-q-${qIdx}`}>
                    <div className="attempt-question-text">
                        <span className="question-number" style={{ marginRight: 10 }}>Q{qIdx + 1}</span>
                        {q.text}
                    </div>

                    {q.options.map(opt => (
                        <div
                            key={opt.id}
                            className={`attempt-option ${answers[q.id] === opt.id ? 'selected' : ''}`}
                            onClick={() => selectOption(q.id, opt.id)}
                            id={`opt-${opt.id}`}
                        >
                            <div className="attempt-option-radio"></div>
                            <span className="attempt-option-text">{opt.text}</span>
                        </div>
                    ))}
                </div>
            ))}

            {/* Submit */}
            <button
                className="btn btn-primary btn-lg btn-block"
                onClick={handleSubmit}
                disabled={submitting}
                id="submit-attempt"
                style={{ marginBottom: '2rem' }}
            >
                {submitting ? 'Submitting...' : `✅ Submit Quiz (${answeredCount}/${totalCount} answered)`}
            </button>
        </div>
    )
}
