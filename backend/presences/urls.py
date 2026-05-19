from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import SeancePresenceViewSet, PresenceViewSet

router = DefaultRouter()
router.register('seances',  SeancePresenceViewSet, basename='seance')
router.register('liste',    PresenceViewSet,        basename='presence')

urlpatterns = [
    path('', include(router.urls)),
    path('mes-presences/', PresenceViewSet.as_view({'get': 'mes_presences'}), name='mes-presences'),
    path('seance/<int:pk>/eleves/', SeancePresenceViewSet.as_view({'get': 'eleves'}), name='seance-eleves'),
]