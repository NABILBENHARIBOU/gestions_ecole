from rest_framework import serializers
from .models import SeancePresence, Presence

class PresenceSerializer(serializers.ModelSerializer):
    nom_eleve = serializers.CharField(source='eleve.utilisateur.get_full_name', read_only=True)

    class Meta:
        model  = Presence
        fields = '__all__'

class SeancePresenceSerializer(serializers.ModelSerializer):
    presences      = PresenceSerializer(many=True, read_only=True)
    nom_classe     = serializers.CharField(source='classe.nom', read_only=True)
    nom_matiere    = serializers.CharField(source='matiere.nom', read_only=True)
    nom_enseignant = serializers.CharField(source='enseignant.utilisateur.get_full_name', read_only=True)

    class Meta:
        model  = SeancePresence
        fields = '__all__'