from rest_framework import serializers
from .models import Eleve, Classe, AnneeScolaire
from authentification.models import Utilisateur
from authentification.serializers import UtilisateurSerializer

class AnneeScolaireSerializer(serializers.ModelSerializer):
    class Meta:
        model  = AnneeScolaire
        fields = '__all__'

class ClasseSerializer(serializers.ModelSerializer):
    nombre_eleves = serializers.SerializerMethodField()

    class Meta:
        model  = Classe
        fields = '__all__'

    def get_nombre_eleves(self, obj):
        return obj.eleves.count()

class EleveSerializer(serializers.ModelSerializer):
    utilisateur  = UtilisateurSerializer(read_only=True)
    classe       = ClasseSerializer(read_only=True)
    classe_id    = serializers.PrimaryKeyRelatedField(
        queryset=Classe.objects.all(), source='classe', write_only=True, required=False, allow_null=True
    )
    username = serializers.CharField(write_only=True, required=False)
    email = serializers.EmailField(write_only=True, required=False, allow_blank=True)
    first_name = serializers.CharField(write_only=True, required=False)
    last_name = serializers.CharField(write_only=True, required=False)
    telephone = serializers.CharField(write_only=True, required=False, allow_blank=True)
    password = serializers.CharField(write_only=True, required=False, min_length=8)

    class Meta:
        model  = Eleve
        fields = '__all__'

    def validate(self, attrs):
        if self.instance is None:
            champs_requis = ['username', 'first_name', 'last_name', 'password']
            erreurs = {
                champ: 'Ce champ est obligatoire.'
                for champ in champs_requis
                if not attrs.get(champ)
            }

            if erreurs:
                raise serializers.ValidationError(erreurs)

        return attrs

    def create(self, validated_data):
        user_data = {
            'username': validated_data.pop('username'),
            'email': validated_data.pop('email', ''),
            'first_name': validated_data.pop('first_name'),
            'last_name': validated_data.pop('last_name'),
            'telephone': validated_data.pop('telephone', ''),
            'role': Utilisateur.Role.ELEVE,
        }
        password = validated_data.pop('password')
        utilisateur = Utilisateur(**user_data)
        utilisateur.set_password(password)
        utilisateur.save()

        return Eleve.objects.create(utilisateur=utilisateur, **validated_data)

    def update(self, instance, validated_data):
        utilisateur = instance.utilisateur
        password = validated_data.pop('password', None)

        for field in ['username', 'email', 'first_name', 'last_name', 'telephone']:
            if field in validated_data:
                setattr(utilisateur, field, validated_data.pop(field))

        if password:
            utilisateur.set_password(password)

        utilisateur.role = Utilisateur.Role.ELEVE
        utilisateur.save()

        return super().update(instance, validated_data)
