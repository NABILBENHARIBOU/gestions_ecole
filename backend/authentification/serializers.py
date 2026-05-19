from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import Utilisateur
from eleves.models import Eleve
from enseignants.models import Enseignant

class TokenPersonnaliseSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['role']     = user.role
        token['nom_complet'] = user.get_full_name()
        return token

    def validate(self, attrs):
        username = attrs.get(self.username_field)

        if username and '@' in username:
            user = Utilisateur.objects.filter(email__iexact=username).first()

            if user:
                attrs[self.username_field] = user.get_username()

        data = super().validate(attrs)
        data['role']        = self.user.role
        data['nom_complet'] = self.user.get_full_name()
        data['id']          = self.user.id
        return data

class UtilisateurSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Utilisateur
        fields = ['id', 'username', 'email', 'first_name', 'last_name',
                  'role', 'telephone', 'avatar', 'cree_le']
        read_only_fields = ['cree_le']

class RoleUserSerializer(serializers.ModelSerializer):
    role = None
    password = serializers.CharField(write_only=True, required=False, min_length=8)

    class Meta:
        model = Utilisateur
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'telephone', 'password', 'cree_le',
        ]
        read_only_fields = ['cree_le']

    def validate(self, attrs):
        if self.instance is None and not attrs.get('password'):
            raise serializers.ValidationError({
                'password': 'Ce champ est obligatoire.'
            })

        return attrs

    def create(self, validated_data):
        password = validated_data.pop('password')
        utilisateur = Utilisateur(**validated_data, role=self.role)
        utilisateur.set_password(password)
        utilisateur.save()
        return utilisateur

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)

        for field, value in validated_data.items():
            setattr(instance, field, value)

        if password:
            instance.set_password(password)

        instance.role = self.role
        instance.save()
        return instance


class ParentSerializer(RoleUserSerializer):
    role = Utilisateur.Role.PARENT


class EnseignantUserSerializer(RoleUserSerializer):
    role = Utilisateur.Role.ENSEIGNANT

    def _build_unique_matricule(self, utilisateur):
        base = f'ENS{utilisateur.id:05d}'
        matricule = base
        suffixe = 1

        while Enseignant.objects.filter(matricule=matricule).exists():
            matricule = f'{base}-{suffixe}'
            suffixe += 1

        return matricule

    def _ensure_enseignant_profile(self, utilisateur):
        Enseignant.objects.get_or_create(
            utilisateur=utilisateur,
            defaults={'matricule': self._build_unique_matricule(utilisateur)},
        )

    def create(self, validated_data):
        utilisateur = super().create(validated_data)
        self._ensure_enseignant_profile(utilisateur)
        return utilisateur

    def update(self, instance, validated_data):
        utilisateur = super().update(instance, validated_data)
        self._ensure_enseignant_profile(utilisateur)
        return utilisateur


class ComptableSerializer(RoleUserSerializer):
    role = Utilisateur.Role.COMPTABLE

class InscriptionSerializer(serializers.ModelSerializer):
    mot_de_passe         = serializers.CharField(write_only=True, min_length=8)
    confirmation_mot_de_passe = serializers.CharField(write_only=True)

    class Meta:
        model  = Utilisateur
        fields = ['username', 'email', 'first_name', 'last_name',
                  'mot_de_passe', 'confirmation_mot_de_passe', 'role', 'telephone']

    def validate(self, attrs):
        if attrs['mot_de_passe'] != attrs.pop('confirmation_mot_de_passe'):
            raise serializers.ValidationError({'mot_de_passe': 'Les mots de passe ne correspondent pas.'})

        request = self.context.get('request')
        role = attrs.get('role', Utilisateur.Role.ELEVE)
        roles_publics = [Utilisateur.Role.ELEVE, Utilisateur.Role.PARENT]

        if not request.user.is_staff and role not in roles_publics:
            raise serializers.ValidationError({
                'role': 'Ce role doit etre cree par un administrateur.'
            })

        return attrs

    def create(self, validated_data):
        mot_de_passe = validated_data.pop('mot_de_passe')
        user = Utilisateur(**validated_data)
        user.set_password(mot_de_passe)
        user.save()

        if user.role == Utilisateur.Role.ELEVE:
            Eleve.objects.create(
                utilisateur=user,
                matricule=f'GSD{user.id:05d}',
            )

        return user
