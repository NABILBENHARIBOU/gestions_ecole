from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CreneauViewSet

router = DefaultRouter()
router.register('creneaux', CreneauViewSet, basename='creneau')

urlpatterns = [
    path('', include(router.urls)),
    path('mes-creneaux/', CreneauViewSet.as_view({'get': 'mes_creneaux'}), name='mes-creneaux'),
    path('mon-emploi-du-temps/', CreneauViewSet.as_view({'get': 'mon_emploi_du_temps'}), name='mon-emploi-du-temps'),
]