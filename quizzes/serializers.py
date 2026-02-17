from rest_framework import serializers
from .models import Quiz, Question, Option, Attempt, AttemptAnswer


# ---------- READ serializers ----------

class OptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Option
        fields = ['id', 'text', 'is_correct']


class OptionPublicSerializer(serializers.ModelSerializer):
    """Option serializer that hides the correct answer (for quiz-taking)."""
    class Meta:
        model = Option
        fields = ['id', 'text']


class QuestionSerializer(serializers.ModelSerializer):
    options = OptionSerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = ['id', 'text', 'order', 'options']


class QuestionPublicSerializer(serializers.ModelSerializer):
    """Question serializer that hides correct answers (for quiz-taking)."""
    options = OptionPublicSerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = ['id', 'text', 'order', 'options']


class QuizListSerializer(serializers.ModelSerializer):
    question_count = serializers.SerializerMethodField()
    attempt_count = serializers.SerializerMethodField()

    class Meta:
        model = Quiz
        fields = ['id', 'title', 'description', 'question_count', 'attempt_count', 'created_at']

    def get_question_count(self, obj):
        return obj.questions.count()

    def get_attempt_count(self, obj):
        return obj.attempts.count()


class QuizDetailSerializer(serializers.ModelSerializer):
    questions = QuestionSerializer(many=True, read_only=True)

    class Meta:
        model = Quiz
        fields = ['id', 'title', 'description', 'questions', 'created_at', 'updated_at']


class QuizPublicSerializer(serializers.ModelSerializer):
    """Quiz serializer that hides correct answers (for quiz-taking)."""
    questions = QuestionPublicSerializer(many=True, read_only=True)

    class Meta:
        model = Quiz
        fields = ['id', 'title', 'description', 'questions', 'created_at']


# ---------- CREATE serializers ----------

class OptionCreateSerializer(serializers.Serializer):
    text = serializers.CharField(max_length=500)
    is_correct = serializers.BooleanField(default=False)


class QuestionCreateSerializer(serializers.Serializer):
    text = serializers.CharField()
    options = OptionCreateSerializer(many=True)


class QuizCreateSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=255)
    description = serializers.CharField(required=False, default='')
    questions = QuestionCreateSerializer(many=True)

    def validate_questions(self, value):
        if len(value) == 0:
            raise serializers.ValidationError("A quiz must have at least one question.")
        for i, q in enumerate(value):
            if len(q['options']) < 2:
                raise serializers.ValidationError(
                    f"Question {i + 1} must have at least 2 options."
                )
            correct_count = sum(1 for opt in q['options'] if opt.get('is_correct', False))
            if correct_count != 1:
                raise serializers.ValidationError(
                    f"Question {i + 1} must have exactly 1 correct option."
                )
        return value

    def create(self, validated_data):
        questions_data = validated_data.pop('questions')
        quiz = Quiz.objects.create(**validated_data)

        for order, q_data in enumerate(questions_data):
            options_data = q_data.pop('options')
            question = Question.objects.create(quiz=quiz, text=q_data['text'], order=order + 1)
            for opt_data in options_data:
                Option.objects.create(question=question, **opt_data)

        return quiz


# ---------- ATTEMPT serializers ----------

class AnswerSubmitSerializer(serializers.Serializer):
    question_id = serializers.UUIDField()
    selected_option_id = serializers.UUIDField(allow_null=True, required=False)


class AttemptSubmitSerializer(serializers.Serializer):
    participant_name = serializers.CharField(max_length=255)
    answers = AnswerSubmitSerializer(many=True)


class AttemptAnswerSerializer(serializers.ModelSerializer):
    question_text = serializers.CharField(source='question.text', read_only=True)
    selected_option_text = serializers.SerializerMethodField()
    correct_option_text = serializers.SerializerMethodField()

    class Meta:
        model = AttemptAnswer
        fields = ['question_text', 'selected_option_text', 'correct_option_text', 'is_correct']

    def get_selected_option_text(self, obj):
        return obj.selected_option.text if obj.selected_option else 'Not answered'

    def get_correct_option_text(self, obj):
        correct = obj.question.options.filter(is_correct=True).first()
        return correct.text if correct else 'N/A'


class AttemptResultSerializer(serializers.ModelSerializer):
    quiz_title = serializers.CharField(source='quiz.title', read_only=True)
    answers = AttemptAnswerSerializer(many=True, read_only=True)

    class Meta:
        model = Attempt
        fields = [
            'id', 'quiz_title', 'participant_name',
            'score', 'total_questions', 'percentage',
            'completed_at', 'answers'
        ]
