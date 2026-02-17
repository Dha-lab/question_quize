import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createQuiz } from '../api'

function emptyOption() {
    return { text: '', is_correct: false }
}

function emptyQuestion() {
    return {
        text: '',
        options: [emptyOption(), emptyOption(), emptyOption(), emptyOption()],
    }
}

export default function CreateQuizPage() {
    const navigate = useNavigate()
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [questions, setQuestions] = useState([emptyQuestion()])
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState(null)

    function updateQuestion(qIdx, field, value) {
        const updated = [...questions]
        updated[qIdx] = { ...updated[qIdx], [field]: value }
        setQuestions(updated)
    }

    function updateOption(qIdx, oIdx, field, value) {
        const updated = [...questions]
        const opts = [...updated[qIdx].options]
        opts[oIdx] = { ...opts[oIdx], [field]: value }

        // If setting is_correct, unset others
        if (field === 'is_correct' && value === true) {
            opts.forEach((o, i) => {
                if (i !== oIdx) opts[i] = { ...o, is_correct: false }
            })
        }

        updated[qIdx] = { ...updated[qIdx], options: opts }
        setQuestions(updated)
    }

    function addQuestion() {
        setQuestions([...questions, emptyQuestion()])
    }

    function removeQuestion(qIdx) {
        if (questions.length <= 1) return
        setQuestions(questions.filter((_, i) => i !== qIdx))
    }

    function addOption(qIdx) {
        const updated = [...questions]
        updated[qIdx] = {
            ...updated[qIdx],
            options: [...updated[qIdx].options, emptyOption()],
        }
        setQuestions(updated)
    }

    function removeOption(qIdx, oIdx) {
        const updated = [...questions]
        if (updated[qIdx].options.length <= 2) return
        updated[qIdx] = {
            ...updated[qIdx],
            options: updated[qIdx].options.filter((_, i) => i !== oIdx),
        }
        setQuestions(updated)
    }

    async function handleSubmit(e) {
        e.preventDefault()
        setError(null)

        // Basic validation
        if (!title.trim()) {
            setError('Please enter a quiz title.')
            return
        }

        for (let i = 0; i < questions.length; i++) {
            const q = questions[i]
            if (!q.text.trim()) {
                setError(`Question ${i + 1} is empty.`)
                return
            }
            const filledOptions = q.options.filter(o => o.text.trim())
            if (filledOptions.length < 2) {
                setError(`Question ${i + 1} needs at least 2 options.`)
                return
            }
            const correctCount = q.options.filter(o => o.is_correct && o.text.trim()).length
            if (correctCount !== 1) {
                setError(`Question ${i + 1} must have exactly 1 correct answer. Click the ✓ button next to the correct option.`)
                return
            }
        }

        // Clean data
        const payload = {
            title: title.trim(),
            description: description.trim(),
            questions: questions.map(q => ({
                text: q.text.trim(),
                options: q.options
                    .filter(o => o.text.trim())
                    .map(o => ({ text: o.text.trim(), is_correct: o.is_correct })),
            })),
        }

        try {
            setSubmitting(true)
            const result = await createQuiz(payload)
            navigate(`/quiz/${result.id}`)
        } catch (err) {
            setError(`Failed to create quiz: ${err.message}`)
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="container">
            <div className="page-header">
                <h1 className="page-title">Create a Quiz</h1>
                <p className="page-subtitle">Build an interactive quiz with multiple-choice questions</p>
            </div>

            <form onSubmit={handleSubmit} style={{ maxWidth: 800, margin: '0 auto' }}>
                {error && <div className="alert alert-error">⚠️ {error}</div>}

                <div className="card" style={{ marginBottom: '1.5rem' }}>
                    <div className="form-group">
                        <label className="form-label" htmlFor="quiz-title">Quiz Title *</label>
                        <input
                            id="quiz-title"
                            className="form-input"
                            type="text"
                            placeholder="e.g., JavaScript Fundamentals"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                        />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label" htmlFor="quiz-description">Description</label>
                        <textarea
                            id="quiz-description"
                            className="form-textarea"
                            placeholder="What is this quiz about?"
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                        />
                    </div>
                </div>

                {questions.map((q, qIdx) => (
                    <div key={qIdx} className="question-block" id={`question-${qIdx}`}>
                        <div className="question-header">
                            <span className="question-number">Question {qIdx + 1}</span>
                            {questions.length > 1 && (
                                <button
                                    type="button"
                                    className="question-remove"
                                    onClick={() => removeQuestion(qIdx)}
                                    title="Remove question"
                                >
                                    ✕
                                </button>
                            )}
                        </div>

                        <div className="form-group">
                            <input
                                className="form-input"
                                type="text"
                                placeholder="Enter your question..."
                                value={q.text}
                                onChange={e => updateQuestion(qIdx, 'text', e.target.value)}
                            />
                        </div>

                        {q.options.map((opt, oIdx) => (
                            <div key={oIdx} className="option-row">
                                <button
                                    type="button"
                                    className={`option-correct-toggle ${opt.is_correct ? 'is-correct' : ''}`}
                                    onClick={() => updateOption(qIdx, oIdx, 'is_correct', !opt.is_correct)}
                                    title={opt.is_correct ? 'Correct answer' : 'Mark as correct'}
                                >
                                    ✓
                                </button>
                                <input
                                    className="form-input"
                                    type="text"
                                    placeholder={`Option ${oIdx + 1}`}
                                    value={opt.text}
                                    onChange={e => updateOption(qIdx, oIdx, 'text', e.target.value)}
                                />
                                {q.options.length > 2 && (
                                    <button
                                        type="button"
                                        className="option-remove"
                                        onClick={() => removeOption(qIdx, oIdx)}
                                        title="Remove option"
                                    >
                                        ✕
                                    </button>
                                )}
                            </div>
                        ))}

                        <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => addOption(qIdx)}
                            style={{ marginTop: '0.5rem' }}
                        >
                            + Add Option
                        </button>
                    </div>
                ))}

                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                    <button type="button" className="btn btn-secondary" onClick={addQuestion}>
                        + Add Question
                    </button>
                </div>

                <button
                    type="submit"
                    className="btn btn-primary btn-lg btn-block"
                    disabled={submitting}
                    id="submit-quiz"
                >
                    {submitting ? 'Creating Quiz...' : '🚀 Publish Quiz'}
                </button>
            </form>
        </div>
    )
}
