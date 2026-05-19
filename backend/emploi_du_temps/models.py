from django.db import models
from eleves.models import Classe, AnneeScolaire
from enseignants.models import Enseignant, Matiere

class Creneau(models.Model):
    JOURS = [
        (0, 'Lundi'), (1, 'Mardi'), (2, 'Mercredi'),
        (3, 'Jeudi'), (4, 'Vendredi'), (5, 'Samedi'),
    ]
    classe        = models.ForeignKey(Classe, on_delete=models.CASCADE, related_name='creneaux')
    enseignant    = models.ForeignKey(Enseignant, on_delete=models.CASCADE, related_name='creneaux')
    matiere       = models.ForeignKey(Matiere, on_delete=models.CASCADE, related_name='creneaux')
    annee_scolaire = models.ForeignKey(AnneeScolaire, on_delete=models.CASCADE)
    jour          = models.IntegerField(choices=JOURS)
    heure_debut   = models.TimeField()
    heure_fin     = models.TimeField()
    salle         = models.CharField(max_length=50, blank=True)

    class Meta:
        verbose_name = 'Créneau'
        ordering = ['jour', 'heure_debut']

    def __str__(self):
        return f'{self.get_jour_display()} {self.heure_debut}–{self.heure_fin} | {self.matiere} | {self.classe}'