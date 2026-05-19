from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from eleves.models import Eleve
from eleves.serializers import EleveSerializer
from .models import SeancePresence, Presence
from .serializers import SeancePresenceSerializer, PresenceSerializer

class SeancePresenceViewSet(viewsets.ModelViewSet):
    queryset = SeancePresence.objects.select_related('classe','enseignant','matiere').all()
    serializer_class = SeancePresenceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def eleves(self, request, pk=None):
        seance = self.get_object()
        eleves = Eleve.objects.select_related('utilisateur').filter(classe=seance.classe)
        return Response(EleveSerializer(eleves, many=True).data)

class PresenceViewSet(viewsets.ModelViewSet):
    queryset = Presence.objects.select_related('eleve','seance').all()
    serializer_class = PresenceSerializer
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=False, methods=['get'], url_path='statistiques/(?P<eleve_id>[^/.]+)')
    def statistiques(self, request, eleve_id=None):
        qs = self.get_queryset().filter(eleve_id=eleve_id)
        return Response({
            'total':    qs.count(),
            'present':  qs.filter(statut='present').count(),
            'absent':   qs.filter(statut='absent').count(),
            'retard':   qs.filter(statut='retard').count(),
            'excuse':   qs.filter(statut='excuse').count(),
        })

    def mes_presences(self, request):
        try:
            eleve = request.user.profil_eleve
        except AttributeError:
            return Response({'detail': 'Utilisateur non élève.'}, status=status.HTTP_400_BAD_REQUEST)

        presences = self.get_queryset().filter(eleve=eleve)
        return Response(PresenceSerializer(presences, many=True).data)