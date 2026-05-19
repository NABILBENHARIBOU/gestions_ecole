from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Avg
from eleves.models import Eleve
from eleves.serializers import EleveSerializer
from .models import Evaluation, Note
from .serializers import EvaluationSerializer, NoteSerializer

class EvaluationViewSet(viewsets.ModelViewSet):
    queryset = Evaluation.objects.select_related('matiere','classe','annee_scolaire','cree_par').all()
    serializer_class = EvaluationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def eleves(self, request, pk=None):
        evaluation = self.get_object()
        eleves = Eleve.objects.select_related('utilisateur').filter(classe=evaluation.classe)
        return Response(EleveSerializer(eleves, many=True).data)

class NoteViewSet(viewsets.ModelViewSet):
    queryset = Note.objects.select_related('eleve','evaluation').all()
    serializer_class = NoteSerializer
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=False, methods=['get'], url_path='par-eleve/(?P<eleve_id>[^/.]+)')
    def par_eleve(self, request, eleve_id=None):
        notes   = self.get_queryset().filter(eleve_id=eleve_id)
        moyenne = notes.aggregate(moyenne=Avg('valeur'))
        return Response({'notes': NoteSerializer(notes, many=True).data, **moyenne})

    def mes_notes(self, request):
        try:
            eleve = request.user.profil_eleve
        except AttributeError:
            return Response({'detail': 'Utilisateur non élève.'}, status=status.HTTP_400_BAD_REQUEST)

        notes = self.get_queryset().filter(eleve=eleve)
        return Response(NoteSerializer(notes, many=True).data)