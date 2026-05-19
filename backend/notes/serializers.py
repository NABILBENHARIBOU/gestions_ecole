from rest_framework import serializers
from .models import Evaluation, Note

class EvaluationSerializer(serializers.ModelSerializer):
    nom_matiere = serializers.CharField(source='matiere.nom', read_only=True)
    nom_classe  = serializers.CharField(source='classe.nom', read_only=True)

    class Meta:
        model  = Evaluation
        fields = '__all__'

class NoteSerializer(serializers.ModelSerializer):
    nom_eleve      = serializers.CharField(source='eleve.utilisateur.get_full_name', read_only=True)
    nom_evaluation = serializers.CharField(source='evaluation.nom', read_only=True)

    class Meta:
        model  = Note
        fields = '__all__'