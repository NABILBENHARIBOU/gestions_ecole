from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import EnseignantViewSet, MatiereViewSet, CoursViewSet

router = DefaultRouter()
router.register('liste',    EnseignantViewSet, basename='enseignant')
router.register('matieres', MatiereViewSet,    basename='matiere')
router.register('cours',    CoursViewSet,      basename='cours')

urlpatterns = [path('', include(router.urls))]