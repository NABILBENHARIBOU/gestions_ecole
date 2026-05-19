from django.db import models
from authentification.models import Utilisateur

class Matiere(models.Model):
    nom         = models.CharField(max_length=100)
    code        = models.CharField(max_length=10, unique=True)
    coefficient = models.PositiveIntegerField(default=1)
    description = models.TextField(blank=True)

    class Meta:
        verbose_name = 'Matière'
        ordering = ['nom']

    def __str__(self):
        return f'{self.nom} ({self.code})'


class Enseignant(models.Model):
    utilisateur   = models.OneToOneField(Utilisateur, on_delete=models.CASCADE, related_name='profil_enseignant')
    matricule     = models.CharField(max_length=20, unique=True)
    matieres      = models.ManyToManyField(Matiere, related_name='enseignants', blank=True)
    date_embauche = models.DateField(null=True, blank=True)
    specialite    = models.CharField(max_length=100, blank=True)

    class Meta:
        verbose_name = 'Enseignant'

    def __str__(self):
        return self.utilisateur.get_full_name()


class Cours(models.Model):
    STATUT_CHOICES = [
        ('planifie',  'Planifié'),
        ('en_cours',  'En cours'),
        ('termine',   'Terminé'),
        ('annule',    'Annulé'),
    ]

    titre         = models.CharField(max_length=200)
    description   = models.TextField(blank=True)
    matiere       = models.ForeignKey(Matiere, on_delete=models.CASCADE, related_name='cours')
    enseignant    = models.ForeignKey(Enseignant, on_delete=models.CASCADE, related_name='cours')
    classe        = models.ForeignKey('eleves.Classe', on_delete=models.CASCADE, related_name='cours')
    annee_scolaire = models.ForeignKey('eleves.AnneeScolaire', on_delete=models.CASCADE, related_name='cours')
    date          = models.DateField()
    heure_debut   = models.TimeField()
    heure_fin     = models.TimeField()
    salle         = models.CharField(max_length=50, blank=True)
    statut        = models.CharField(max_length=20, choices=STATUT_CHOICES, default='planifie')
    objectifs     = models.TextField(blank=True, help_text='Objectifs pédagogiques du cours')
    contenu       = models.TextField(blank=True, help_text='Contenu / plan du cours')
    devoirs       = models.TextField(blank=True, help_text='Devoirs ou travaux à faire')
    ressources    = models.FileField(upload_to='cours/ressources/', blank=True, null=True)
    created_at    = models.DateTimeField(auto_now_add=True)
    updated_at    = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Cours'
        verbose_name_plural = 'Cours'
        ordering = ['date', 'heure_debut']

    def __str__(self):
        return f'{self.titre} — {self.matiere} — {self.classe} — {self.date}'

    @property
    def duree_minutes(self):
        from datetime import datetime, date
        debut = datetime.combine(date.today(), self.heure_debut)
        fin   = datetime.combine(date.today(), self.heure_fin)
        return int((fin - debut).total_seconds() / 60)