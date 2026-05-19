from rest_framework import viewsets, permissions, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db import models
from django.db.models import Sum
from .models import Paiement, TypeFrais
from .serializers import PaiementSerializer, TypeFraisSerializer

class TypeFraisViewSet(viewsets.ModelViewSet):
    queryset = TypeFrais.objects.all()
    serializer_class = TypeFraisSerializer
    permission_classes = [permissions.IsAuthenticated]

class PaiementViewSet(viewsets.ModelViewSet):
    queryset = Paiement.objects.select_related('eleve','type_frais','annee_scolaire').all()
    serializer_class = PaiementSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter]
    search_fields   = ['eleve__utilisateur__first_name', 'eleve__utilisateur__last_name', 'numero_recu']

    @action(detail=False, methods=['get'])
    def bilan(self, request):
        qs = self.get_queryset()
        return Response({
            'total_du':         qs.aggregate(t=Sum('montant_du'))['t']   or 0,
            'total_encaisse':   qs.aggregate(t=Sum('montant_paye'))['t'] or 0,
            'en_attente':       qs.filter(statut='en_attente').count(),
            'paye':             qs.filter(statut='paye').count(),
            'partiel':          qs.filter(statut='partiel').count(),
        })

    @action(detail=False, methods=['get'])
    def mes_enfants(self, request):
        """Retourne les paiements des enfants du parent connecté"""
        if request.user.role != 'parent':
            return Response({'error': 'Accès réservé aux parents'}, status=403)

        # Trouver les élèves dont ce parent est responsable
        from eleves.models import Eleve
        enfants = Eleve.objects.filter(
            models.Q(nom_parent__icontains=request.user.get_full_name()) |
            models.Q(email_parent=request.user.email) |
            models.Q(tel_parent=request.user.telephone)
        )

        # Récupérer les paiements de ces enfants
        paiements = self.get_queryset().filter(eleve__in=enfants)
        serializer = self.get_serializer(paiements, many=True)
        return Response(serializer.data)