from rest_framework import viewsets, permissions, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import Matiere, Enseignant, Cours
from .serializers import (
    MatiereSerializer, EnseignantSerializer,
    CoursSerializer, CoursListSerializer
)


class MatiereViewSet(viewsets.ModelViewSet):
    queryset = Matiere.objects.all()
    serializer_class = MatiereSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields   = ['nom', 'code']
    ordering_fields = ['nom', 'coefficient']

    @action(detail=True, methods=['get'])
    def cours(self, request, pk=None):
        """Liste tous les cours d'une matière"""
        matiere = self.get_object()
        cours   = matiere.cours.select_related('enseignant__utilisateur', 'classe').all()
        return Response(CoursListSerializer(cours, many=True).data)


class EnseignantViewSet(viewsets.ModelViewSet):
    queryset = Enseignant.objects.select_related('utilisateur').prefetch_related('matieres').all()
    serializer_class = EnseignantSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter]
    search_fields   = ['utilisateur__first_name', 'utilisateur__last_name', 'matricule']

    @action(detail=True, methods=['get'])
    def cours(self, request, pk=None):
        """Liste tous les cours d'un enseignant"""
        enseignant = self.get_object()
        cours      = enseignant.cours.select_related('matiere', 'classe').order_by('date', 'heure_debut')
        return Response(CoursListSerializer(cours, many=True).data)


class CoursViewSet(viewsets.ModelViewSet):
    queryset = Cours.objects.select_related(
        'matiere', 'enseignant__utilisateur', 'classe', 'annee_scolaire'
    ).all()
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields   = ['titre', 'matiere__nom', 'enseignant__utilisateur__last_name', 'classe__nom']
    ordering_fields = ['date', 'heure_debut', 'matiere__nom']

    def get_serializer_class(self):
        if self.action == 'list':
            return CoursListSerializer
        return CoursSerializer

    @action(detail=False, methods=['get'], url_path='par-classe/(?P<classe_id>[^/.]+)')
    def par_classe(self, request, classe_id=None):
        """Emploi du temps complet d'une classe"""
        cours = self.get_queryset().filter(classe_id=classe_id).order_by('date', 'heure_debut')
        return Response(CoursListSerializer(cours, many=True).data)

    @action(detail=False, methods=['get'], url_path='par-enseignant/(?P<enseignant_id>[^/.]+)')
    def par_enseignant(self, request, enseignant_id=None):
        """Planning d'un enseignant"""
        cours = self.get_queryset().filter(enseignant_id=enseignant_id).order_by('date', 'heure_debut')
        return Response(CoursListSerializer(cours, many=True).data)

    @action(detail=False, methods=['get'], url_path='par-matiere/(?P<matiere_id>[^/.]+)')
    def par_matiere(self, request, matiere_id=None):
        """Tous les cours d'une matière"""
        cours = self.get_queryset().filter(matiere_id=matiere_id).order_by('date', 'heure_debut')
        return Response(CoursListSerializer(cours, many=True).data)

    @action(detail=True, methods=['patch'], url_path='changer-statut')
    def changer_statut(self, request, pk=None):
        """Changer le statut d'un cours"""
        cours   = self.get_object()
        nouveau = request.data.get('statut')
        choix   = [s[0] for s in Cours.STATUT_CHOICES]
        if nouveau not in choix:
            return Response(
                {'detail': f'Statut invalide. Choisir parmi : {choix}'},
                status=status.HTTP_400_BAD_REQUEST
            )
        cours.statut = nouveau
        cours.save(update_fields=['statut'])
        return Response(CoursSerializer(cours).data)

    @action(detail=False, methods=['get'])
    def statistiques(self, request):
        """Statistiques globales des cours"""
        qs = self.get_queryset()
        return Response({
            'total':     qs.count(),
            'planifie':  qs.filter(statut='planifie').count(),
            'en_cours':  qs.filter(statut='en_cours').count(),
            'termine':   qs.filter(statut='termine').count(),
            'annule':    qs.filter(statut='annule').count(),
        })