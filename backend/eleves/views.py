from rest_framework import viewsets, permissions, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db import models
from .models import Eleve, Classe, AnneeScolaire
from .serializers import EleveSerializer, ClasseSerializer, AnneeScolaireSerializer

class AnneeScolaireViewSet(viewsets.ModelViewSet):
    queryset = AnneeScolaire.objects.all()
    serializer_class = AnneeScolaireSerializer
    permission_classes = [permissions.IsAuthenticated]

class ClasseViewSet(viewsets.ModelViewSet):
    queryset = Classe.objects.select_related('annee_scolaire').all()
    serializer_class = ClasseSerializer
    permission_classes = [permissions.IsAuthenticated]

class EleveViewSet(viewsets.ModelViewSet):
    queryset = Eleve.objects.select_related('utilisateur', 'classe').all()
    serializer_class = EleveSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields   = ['utilisateur__first_name', 'utilisateur__last_name', 'matricule']
    ordering_fields = ['utilisateur__last_name', 'inscrit_le']

    @action(detail=False, methods=['get'])
    def mes_enfants(self, request):
        """Retourne les élèves (enfants) du parent connecté"""
        if getattr(request.user, 'role', None) != 'parent':
            return Response({'error': 'Accès réservé aux parents'}, status=403)

        enfants = Eleve.objects.filter(
            models.Q(nom_parent__icontains=request.user.get_full_name()) |
            models.Q(email_parent=request.user.email) |
            models.Q(tel_parent=request.user.telephone)
        )

        serializer = self.get_serializer(enfants, many=True)
        return Response(serializer.data)