#!/usr/bin/env python
import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from django.test import Client
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

# Créer un client de test
client = APIClient()

# Récupérer un utilisateur parent (s'il existe)
User = get_user_model()
try:
    parent = User.objects.filter(role='parent').first()
    if parent:
        print(f"Parent trouvé: {parent.get_full_name()} - {parent.email}")

        # Créer un token JWT
        refresh = RefreshToken.for_user(parent)
        token = str(refresh.access_token)

        # Tester l'endpoint
        client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        response = client.get('/api/paiements/mes-enfants/')

        print(f"Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"Nombre de paiements trouvés: {len(data)}")
            for paiement in data[:3]:  # Afficher les 3 premiers
                print(f"- {paiement.get('eleve', {}).get('utilisateur', {}).get('first_name')} {paiement.get('eleve', {}).get('utilisateur', {}).get('last_name')}: {paiement.get('montant_du')} FCFA")
        else:
            print(f"Erreur: {response.content.decode()}")
    else:
        print("Aucun parent trouvé dans la base de données")
except Exception as e:
    print(f"Erreur: {e}")