from rest_framework import generics, permissions, status, viewsets, filters
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken
from .models import Utilisateur
from .serializers import (
    TokenPersonnaliseSerializer,
    UtilisateurSerializer,
    InscriptionSerializer,
    ParentSerializer,
    EnseignantUserSerializer,
    ComptableSerializer,
)

class ConnexionView(TokenObtainPairView):
    serializer_class = TokenPersonnaliseSerializer

class InscriptionView(generics.CreateAPIView):
    queryset = Utilisateur.objects.all()
    serializer_class = InscriptionSerializer
    permission_classes = [permissions.AllowAny]

class DeconnexionView(APIView):
    def post(self, request):
        try:
            token = RefreshToken(request.data['refresh'])
            token.blacklist()
            return Response({'detail': 'Déconnexion réussie.'}, status=status.HTTP_205_RESET_CONTENT)
        except Exception:
            return Response({'detail': 'Token invalide.'}, status=status.HTTP_400_BAD_REQUEST)

class MonProfilView(generics.RetrieveUpdateAPIView):
    serializer_class = UtilisateurSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user

class ListeUtilisateursView(generics.ListAPIView):
    serializer_class = UtilisateurSerializer
    permission_classes = [permissions.IsAdminUser]
    queryset = Utilisateur.objects.all().order_by('-cree_le')

class ParentViewSet(viewsets.ModelViewSet):
    serializer_class = ParentSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['first_name', 'last_name', 'username', 'email', 'telephone']
    ordering_fields = ['last_name', 'first_name', 'cree_le']

    def get_queryset(self):
        return Utilisateur.objects.filter(role=Utilisateur.Role.PARENT).order_by('-cree_le')


class EnseignantUserViewSet(viewsets.ModelViewSet):
    serializer_class = EnseignantUserSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['first_name', 'last_name', 'username', 'email', 'telephone']
    ordering_fields = ['last_name', 'first_name', 'cree_le']

    def get_queryset(self):
        return Utilisateur.objects.filter(role=Utilisateur.Role.ENSEIGNANT).order_by('-cree_le')


class ComptableViewSet(viewsets.ModelViewSet):
    serializer_class = ComptableSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['first_name', 'last_name', 'username', 'email', 'telephone']
    ordering_fields = ['last_name', 'first_name', 'cree_le']

    def get_queryset(self):
        return Utilisateur.objects.filter(role=Utilisateur.Role.COMPTABLE).order_by('-cree_le')
