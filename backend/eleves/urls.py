from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import EleveViewSet, ClasseViewSet, AnneeScolaireViewSet

router = DefaultRouter()
router.register('liste',         EleveViewSet,        basename='eleve')
router.register('classes',       ClasseViewSet,       basename='classe')
router.register('annees',        AnneeScolaireViewSet, basename='annee-scolaire')

urlpatterns = [
	path('mes-enfants/', EleveViewSet.as_view({'get': 'mes_enfants'}), name='eleves-mes-enfants'),
	path('', include(router.urls)),
]