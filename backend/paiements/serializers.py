from rest_framework import serializers
from .models import Paiement, TypeFrais

class TypeFraisSerializer(serializers.ModelSerializer):
    class Meta:
        model  = TypeFrais
        fields = '__all__'

class PaiementSerializer(serializers.ModelSerializer):
    nom_eleve      = serializers.CharField(source='eleve.utilisateur.get_full_name', read_only=True)
    nom_type_frais = serializers.CharField(source='type_frais.nom', read_only=True)
    reste_a_payer  = serializers.SerializerMethodField()

    class Meta:
        model  = Paiement
        fields = '__all__'

    def get_reste_a_payer(self, obj):
        return float(obj.montant_du) - float(obj.montant_paye)