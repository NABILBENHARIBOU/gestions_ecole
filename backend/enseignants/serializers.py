from rest_framework import serializers
from .models import Matiere, Enseignant, Cours
from authentification.serializers import UtilisateurSerializer

class MatiereSerializer(serializers.ModelSerializer):
    nombre_cours = serializers.SerializerMethodField()

    class Meta:
        model  = Matiere
        fields = ['id', 'nom', 'code', 'coefficient', 'description', 'nombre_cours']

    def get_nombre_cours(self, obj):
        return obj.cours.count()


class EnseignantSerializer(serializers.ModelSerializer):
    utilisateur = UtilisateurSerializer(read_only=True)
    matieres    = MatiereSerializer(many=True, read_only=True)
    matiere_ids = serializers.PrimaryKeyRelatedField(
        many=True, queryset=Matiere.objects.all(), source='matieres',
        write_only=True, required=False
    )
    nombre_cours = serializers.SerializerMethodField()

    class Meta:
        model  = Enseignant
        fields = ['id', 'utilisateur', 'matricule', 'matieres', 'matiere_ids',
                  'date_embauche', 'specialite', 'nombre_cours']

    def get_nombre_cours(self, obj):
        return obj.cours.count()


class CoursSerializer(serializers.ModelSerializer):
    nom_matiere    = serializers.CharField(source='matiere.nom', read_only=True)
    nom_enseignant = serializers.CharField(source='enseignant.utilisateur.get_full_name', read_only=True)
    nom_classe     = serializers.CharField(source='classe.nom', read_only=True)
    nom_annee      = serializers.CharField(source='annee_scolaire.nom', read_only=True)
    duree_minutes  = serializers.ReadOnlyField()

    class Meta:
        model  = Cours
        fields = [
            'id', 'titre', 'description', 'matiere', 'nom_matiere',
            'enseignant', 'nom_enseignant', 'classe', 'nom_classe',
            'annee_scolaire', 'nom_annee', 'date', 'heure_debut', 'heure_fin',
            'duree_minutes', 'salle', 'statut', 'objectifs', 'contenu',
            'devoirs', 'ressources', 'created_at', 'updated_at'
        ]


class CoursListSerializer(serializers.ModelSerializer):
    """Sérialiseur allégé pour les listes"""
    nom_matiere    = serializers.CharField(source='matiere.nom', read_only=True)
    nom_enseignant = serializers.CharField(source='enseignant.utilisateur.get_full_name', read_only=True)
    nom_classe     = serializers.CharField(source='classe.nom', read_only=True)
    duree_minutes  = serializers.ReadOnlyField()

    class Meta:
        model  = Cours
        fields = ['id', 'titre', 'nom_matiere', 'nom_enseignant', 'nom_classe',
                  'date', 'heure_debut', 'heure_fin', 'duree_minutes', 'salle', 'statut']