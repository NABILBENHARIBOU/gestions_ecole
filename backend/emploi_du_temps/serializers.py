from rest_framework import serializers
from .models import Creneau
from enseignants.serializers import MatiereSerializer, EnseignantSerializer
from eleves.serializers import ClasseSerializer

class CreneauCoursSerializer(serializers.Serializer):
    """Serializer imbriqué pour la structure 'cours'"""
    id = serializers.IntegerField()
    matiere = serializers.SerializerMethodField()
    classe = serializers.SerializerMethodField()
    enseignant = serializers.SerializerMethodField()

    def get_matiere(self, obj):
        return {'nom': obj.matiere.nom} if obj.matiere else None

    def get_classe(self, obj):
        return {'nom': obj.classe.nom} if obj.classe else None

    def get_enseignant(self, obj):
        if obj.enseignant:
            return {
                'utilisateur': {
                    'first_name': obj.enseignant.utilisateur.first_name,
                    'last_name': obj.enseignant.utilisateur.last_name,
                }
            }
        return None


class CreneauSerializer(serializers.ModelSerializer):
    jour_semaine = serializers.IntegerField(source='jour')
    jour_libelle = serializers.CharField(source='get_jour_display', read_only=True)
    cours = serializers.SerializerMethodField()

    class Meta:
        model = Creneau
        fields = [
            'id', 'jour', 'jour_semaine', 'jour_libelle', 'heure_debut', 'heure_fin',
            'salle', 'classe', 'enseignant', 'matiere', 'annee_scolaire', 'cours'
        ]

    def get_cours(self, obj):
        return CreneauCoursSerializer(obj).data

    def validate(self, attrs):
        instance = self.instance
        jour = attrs.get('jour', getattr(instance, 'jour', None))
        heure_debut = attrs.get('heure_debut', getattr(instance, 'heure_debut', None))
        heure_fin = attrs.get('heure_fin', getattr(instance, 'heure_fin', None))
        enseignant = attrs.get('enseignant', getattr(instance, 'enseignant', None))
        classe = attrs.get('classe', getattr(instance, 'classe', None))
        annee_scolaire = attrs.get(
            'annee_scolaire',
            getattr(instance, 'annee_scolaire', None),
        )

        if heure_debut and heure_fin and heure_debut >= heure_fin:
            raise serializers.ValidationError({
                'heure_fin': "L'heure de fin doit etre apres l'heure de debut."
            })

        if not all([jour is not None, heure_debut, heure_fin, annee_scolaire]):
            return attrs

        creneaux = Creneau.objects.filter(
            jour=jour,
            annee_scolaire=annee_scolaire,
            heure_debut__lt=heure_fin,
            heure_fin__gt=heure_debut,
        )

        if instance:
            creneaux = creneaux.exclude(pk=instance.pk)

        if enseignant and creneaux.filter(enseignant=enseignant).exists():
            raise serializers.ValidationError({
                'enseignant': "Cet enseignant a deja un creneau sur cet horaire."
            })

        if classe and creneaux.filter(classe=classe).exists():
            raise serializers.ValidationError({
                'classe': "Cette classe a deja un creneau sur cet horaire."
            })

        return attrs
