from django.urls import path
from django.urls import include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    ConnexionView,
    InscriptionView,
    DeconnexionView,
    MonProfilView,
    ListeUtilisateursView,
    ParentViewSet,
    EnseignantUserViewSet,
    ComptableViewSet,
)

router = DefaultRouter()
router.register('parents', ParentViewSet, basename='parent')
router.register('enseignants', EnseignantUserViewSet, basename='enseignant-user')
router.register('comptables', ComptableViewSet, basename='comptable')

urlpatterns = [
    path('connexion/',    ConnexionView.as_view(),         name='connexion'),
    path('refresh/',      TokenRefreshView.as_view(),      name='token-refresh'),
    path('deconnexion/',  DeconnexionView.as_view(),       name='deconnexion'),
    path('inscription/',  InscriptionView.as_view(),       name='inscription'),
    path('mon-profil/',   MonProfilView.as_view(),         name='mon-profil'),
    path('utilisateurs/', ListeUtilisateursView.as_view(), name='liste-utilisateurs'),
    path('', include(router.urls)),
]
