from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import EvaluationViewSet, NoteViewSet

router = DefaultRouter()
router.register('evaluations', EvaluationViewSet, basename='evaluation')
router.register('liste',       NoteViewSet,        basename='note')

urlpatterns = [
    path('', include(router.urls)),
    path('mes-notes/', NoteViewSet.as_view({'get': 'mes_notes'}), name='mes-notes'),
    path('evaluation/<int:pk>/eleves/', EvaluationViewSet.as_view({'get': 'eleves'}), name='evaluation-eleves'),
]