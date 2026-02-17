from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Quiz, Question, Option, Attempt, AttemptAnswer
from .serializers import (
    QuizListSerializer,
    QuizDetailSerializer,
    QuizPublicSerializer,
    QuizCreateSerializer,
    AttemptSubmitSerializer,
    AttemptResultSerializer,
)


@api_view(['GET', 'POST'])
def quiz_list_create(request):
    """List all quizzes or create a new quiz."""
    if request.method == 'GET':
        quizzes = Quiz.objects.all()
        serializer = QuizListSerializer(quizzes, many=True)
        return Response(serializer.data)

    elif request.method == 'POST':
        serializer = QuizCreateSerializer(data=request.data)
        if serializer.is_valid():
            quiz = serializer.save()
            detail = QuizDetailSerializer(quiz)
            return Response(detail.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'DELETE'])
def quiz_detail(request, quiz_id):
    """Get quiz detail (with correct answers visible - for creator)."""
    try:
        quiz = Quiz.objects.get(id=quiz_id)
    except Quiz.DoesNotExist:
        return Response({'error': 'Quiz not found'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        serializer = QuizDetailSerializer(quiz)
        return Response(serializer.data)

    elif request.method == 'DELETE':
        quiz.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['GET'])
def quiz_attempt_view(request, quiz_id):
    """Get quiz for attempting (correct answers hidden)."""
    try:
        quiz = Quiz.objects.get(id=quiz_id)
    except Quiz.DoesNotExist:
        return Response({'error': 'Quiz not found'}, status=status.HTTP_404_NOT_FOUND)

    serializer = QuizPublicSerializer(quiz)
    return Response(serializer.data)


@api_view(['POST'])
def quiz_submit(request, quiz_id):
    """Submit a quiz attempt and calculate the score."""
    try:
        quiz = Quiz.objects.get(id=quiz_id)
    except Quiz.DoesNotExist:
        return Response({'error': 'Quiz not found'}, status=status.HTTP_404_NOT_FOUND)

    serializer = AttemptSubmitSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    data = serializer.validated_data
    questions = quiz.questions.all()
    total = questions.count()
    score = 0

    # Create the attempt
    attempt = Attempt.objects.create(
        quiz=quiz,
        participant_name=data['participant_name'],
        total_questions=total,
    )

    # Process each answer
    answers_map = {str(a['question_id']): a.get('selected_option_id') for a in data['answers']}

    for question in questions:
        selected_option_id = answers_map.get(str(question.id))
        selected_option = None
        is_correct = False

        if selected_option_id:
            try:
                selected_option = Option.objects.get(id=selected_option_id, question=question)
                is_correct = selected_option.is_correct
            except Option.DoesNotExist:
                pass

        if is_correct:
            score += 1

        AttemptAnswer.objects.create(
            attempt=attempt,
            question=question,
            selected_option=selected_option,
            is_correct=is_correct,
        )

    # Update attempt with score
    attempt.score = score
    attempt.percentage = round((score / total) * 100, 2) if total > 0 else 0
    attempt.save()

    result = AttemptResultSerializer(attempt)
    return Response(result.data, status=status.HTTP_201_CREATED)


@api_view(['GET'])
def attempt_result(request, attempt_id):
    """Get the result of a specific attempt."""
    try:
        attempt = Attempt.objects.get(id=attempt_id)
    except Attempt.DoesNotExist:
        return Response({'error': 'Attempt not found'}, status=status.HTTP_404_NOT_FOUND)

    serializer = AttemptResultSerializer(attempt)
    return Response(serializer.data)


@api_view(['GET'])
def quiz_attempts(request, quiz_id):
    """Get all attempts for a specific quiz (leaderboard)."""
    try:
        quiz = Quiz.objects.get(id=quiz_id)
    except Quiz.DoesNotExist:
        return Response({'error': 'Quiz not found'}, status=status.HTTP_404_NOT_FOUND)

    attempts = quiz.attempts.all()
    serializer = AttemptResultSerializer(attempts, many=True)
    return Response(serializer.data)
