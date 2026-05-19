from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PaiementViewSet, TypeFraisViewSet

router = DefaultRouter()
router.register('liste',      PaiementViewSet, basename='paiement')
router.register('types-frais', TypeFraisViewSet, basename='type-frais')

urlpatterns = [
    path('', include(router.urls)),
    path('mes-enfants/', PaiementViewSet.as_view({'get': 'mes_enfants'}), name='paiements-mes-enfants'),
]