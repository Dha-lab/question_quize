const API_BASE = '/api';

export async function fetchQuizzes() {
    const res = await fetch(`${API_BASE}/quizzes/`);
    if (!res.ok) throw new Error('Failed to fetch quizzes');
    return res.json();
}

export async function fetchQuizDetail(quizId) {
    const res = await fetch(`${API_BASE}/quizzes/${quizId}/`);
    if (!res.ok) throw new Error('Failed to fetch quiz');
    return res.json();
}

export async function fetchQuizForAttempt(quizId) {
    const res = await fetch(`${API_BASE}/quizzes/${quizId}/attempt/`);
    if (!res.ok) throw new Error('Failed to fetch quiz');
    return res.json();
}

export async function createQuiz(data) {
    const res = await fetch(`${API_BASE}/quizzes/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!res.ok) {
        const err = await res.json();
        throw new Error(JSON.stringify(err));
    }
    return res.json();
}

export async function submitQuizAttempt(quizId, data) {
    const res = await fetch(`${API_BASE}/quizzes/${quizId}/submit/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!res.ok) {
        const err = await res.json();
        throw new Error(JSON.stringify(err));
    }
    return res.json();
}

export async function fetchAttemptResult(attemptId) {
    const res = await fetch(`${API_BASE}/attempts/${attemptId}/`);
    if (!res.ok) throw new Error('Failed to fetch result');
    return res.json();
}

export async function fetchQuizAttempts(quizId) {
    const res = await fetch(`${API_BASE}/quizzes/${quizId}/attempts/`);
    if (!res.ok) throw new Error('Failed to fetch attempts');
    return res.json();
}

export async function deleteQuiz(quizId) {
    const res = await fetch(`${API_BASE}/quizzes/${quizId}/`, {
        method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete quiz');
    return true;
}
