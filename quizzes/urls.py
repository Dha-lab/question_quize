from django.urls import path
from . import views

urlpatterns = [
    path('quizzes/', views.quiz_list_create, name='quiz-list-create'),
    path('quizzes/<uuid:quiz_id>/', views.quiz_detail, name='quiz-detail'),
    path('quizzes/<uuid:quiz_id>/attempt/', views.quiz_attempt_view, name='quiz-attempt'),
    path('quizzes/<uuid:quiz_id>/submit/', views.quiz_submit, name='quiz-submit'),
    path('quizzes/<uuid:quiz_id>/attempts/', views.quiz_attempts, name='quiz-attempts'),
    path('attempts/<uuid:attempt_id>/', views.attempt_result, name='attempt-result'),
]
