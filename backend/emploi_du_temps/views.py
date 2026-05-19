from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from eleves.models import Eleve
from .models import Creneau
from .serializers import CreneauSerializer

class CreneauViewSet(viewsets.ModelViewSet):
    queryset = Creneau.objects.select_related('classe','enseignant','matiere','annee_scolaire').all()
    serializer_class = CreneauSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = super().get_queryset()
        classe_id = self.request.query_params.get('classe')
        enseignant_id = self.request.query_params.get('enseignant')
        annee_scolaire_id = self.request.query_params.get('annee_scolaire')
        jour = self.request.query_params.get('jour')

        if classe_id:
            queryset = queryset.filter(classe_id=classe_id)
        if enseignant_id:
            queryset = queryset.filter(enseignant_id=enseignant_id)
        if annee_scolaire_id:
            queryset = queryset.filter(annee_scolaire_id=annee_scolaire_id)
        if jour not in (None, ''):
            queryset = queryset.filter(jour=jour)

        return queryset

    @action(detail=False, methods=['get'], url_path='par-classe/(?P<classe_id>[^/.]+)')
    def par_classe(self, request, classe_id=None):
        creneaux = self.get_queryset().filter(classe_id=classe_id)
        return Response(CreneauSerializer(creneaux, many=True).data)

    @action(detail=False, methods=['get'], url_path='par-enseignant/(?P<enseignant_id>[^/.]+)')
    def par_enseignant(self, request, enseignant_id=None):
        creneaux = self.get_queryset().filter(enseignant_id=enseignant_id)
        return Response(CreneauSerializer(creneaux, many=True).data)

    def mes_creneaux(self, request):
        try:
            enseignant = request.user.profil_enseignant
        except AttributeError:
            return Response({'detail': 'Utilisateur non enseignant.'}, status=400)

        creneaux = self.get_queryset().filter(enseignant=enseignant)
        return Response(CreneauSerializer(creneaux, many=True).data)

    def mon_emploi_du_temps(self, request):
        try:
            eleve = request.user.profil_eleve
        except AttributeError:
            return Response({'detail': 'Utilisateur non élève.'}, status=400)

        if not eleve.classe:
            return Response([], status=200)

        creneaux = self.get_queryset().filter(classe=eleve.classe)
        return Response(CreneauSerializer(creneaux, many=True).data)
