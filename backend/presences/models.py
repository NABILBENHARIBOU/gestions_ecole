from django.db import models
from eleves.models import Eleve, Classe
from enseignants.models import Enseignant, Matiere
import datetime

class SeancePresence(models.Model):
    classe      = models.ForeignKey(Classe, on_delete=models.CASCADE, related_name='seances')
    enseignant  = models.ForeignKey(Enseignant, on_delete=models.CASCADE)
    matiere     = models.ForeignKey(Matiere, on_delete=models.CASCADE)
    date        = models.DateField(default=datetime.date.today)
    heure_debut = models.TimeField()
    heure_fin   = models.TimeField(null=True, blank=True)
    cree_le     = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Séance de présence'
        ordering = ['-date', '-heure_debut']

    def __str__(self):
        return f'{self.classe} — {self.matiere} — {self.date}'

class Presence(models.Model):
    STATUT_CHOICES = [
        ('present', 'Présent'),
        ('absent',  'Absent'),
        ('retard',  'En retard'),
        ('excuse',  'Excusé'),
    ]
    seance  = models.ForeignKey(SeancePresence, on_delete=models.CASCADE, related_name='presences')
    eleve   = models.ForeignKey(Eleve, on_delete=models.CASCADE, related_name='presences')
    statut  = models.CharField(max_length=10, choices=STATUT_CHOICES, default='present')
    remarque = models.CharField(max_length=200, blank=True)

    class Meta:
        unique_together = ['seance', 'eleve']
        verbose_name = 'Présence'

    def __str__(self):
        return f'{self.eleve} — {self.seance.date} — {self.get_statut_display()}'