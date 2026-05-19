from django.db import models
from authentification.models import Utilisateur

class AnneeScolaire(models.Model):
    nom        = models.CharField(max_length=20)   # ex: "2024-2025"
    date_debut = models.DateField()
    date_fin   = models.DateField()
    active     = models.BooleanField(default=False)

    class Meta:
        verbose_name = 'Année scolaire'

    def __str__(self):
        return self.nom

class Classe(models.Model):
    nom           = models.CharField(max_length=50)
    niveau        = models.CharField(max_length=20)
    annee_scolaire = models.ForeignKey(AnneeScolaire, on_delete=models.CASCADE, related_name='classes')
    capacite      = models.PositiveIntegerField(default=30)

    class Meta:
        verbose_name = 'Classe'

    def __str__(self):
        return f'{self.nom} — {self.annee_scolaire}'

class Eleve(models.Model):
    GENRE_CHOICES = [('M', 'Masculin'), ('F', 'Féminin')]

    utilisateur    = models.OneToOneField(Utilisateur, on_delete=models.CASCADE, related_name='profil_eleve')
    matricule      = models.CharField(max_length=20, unique=True)
    classe         = models.ForeignKey(Classe, on_delete=models.SET_NULL, null=True, related_name='eleves')
    date_naissance = models.DateField(null=True, blank=True)
    genre          = models.CharField(max_length=1, choices=GENRE_CHOICES, blank=True)
    adresse        = models.TextField(blank=True)
    nom_parent     = models.CharField(max_length=100, blank=True)
    tel_parent     = models.CharField(max_length=20, blank=True)
    email_parent   = models.EmailField(blank=True)
    inscrit_le     = models.DateField(auto_now_add=True)

    class Meta:
        verbose_name = 'Élève'

    def __str__(self):
        return f'{self.utilisateur.get_full_name()} — {self.matricule}'