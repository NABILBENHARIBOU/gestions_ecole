#!/usr/bin/env python
import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken
from authentification.models import Utilisateur

def test_mes_enfants_endpoint():
    # Récupérer le parent
    parent = Utilisateur.objects.filter(role='parent').first()
    if not parent:
        print("Aucun parent trouvé")
        return

    print(f'Testing with parent: {parent.get_full_name()}')

    # Créer un token
    refresh = RefreshToken.for_user(parent)
    token = str(refresh.access_token)

    # Tester l'endpoint
    client = APIClient()
    client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
    response = client.get('/api/paiements/mes-enfants/')

    print(f'Status: {response.status_code}')
    if response.status_code == 200:
        data = response.json()
        print(f'Paiements trouvés: {len(data)}')
        for paiement in data:
            eleve = paiement.get('eleve', {})
            utilisateur = eleve.get('utilisateur', {})
            print(f'- Eleve: {utilisateur.get("first_name")} {utilisateur.get("last_name")}')
            print(f'  Montant: {paiement.get("montant_du")} FCFA')
            print(f'  Statut: {paiement.get("statut")}')
    else:
        print(f'Erreur: {response.content.decode()}')

if __name__ == '__main__':
    test_mes_enfants_endpoint()