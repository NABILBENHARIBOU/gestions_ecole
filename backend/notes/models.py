from django.db import models
from eleves.models import Eleve, AnneeScolaire, Classe
from enseignants.models import Matiere, Enseignant

class Evaluation(models.Model):
    TYPE_CHOICES = [
        ('devoir',      'Devoir'),
        ('composition', 'Composition'),
        ('examen',      'Examen final'),
        ('tp',          'TP / Pratique'),
    ]
    nom           = models.CharField(max_length=100)
    type_eval     = models.CharField(max_length=20, choices=TYPE_CHOICES)
    matiere       = models.ForeignKey(Matiere, on_delete=models.CASCADE, related_name='evaluations')
    classe        = models.ForeignKey(Classe, on_delete=models.CASCADE, related_name='evaluations')
    annee_scolaire = models.ForeignKey(AnneeScolaire, on_delete=models.CASCADE)
    date          = models.DateField()
    note_max      = models.DecimalField(max_digits=5, decimal_places=2, default=20)
    coefficient   = models.PositiveIntegerField(default=1)
    cree_par      = models.ForeignKey(Enseignant, on_delete=models.SET_NULL, null=True)

    class Meta:
        verbose_name = 'Évaluation'

    def __str__(self):
        return f'{self.nom} — {self.matiere} — {self.classe}'

class Note(models.Model):
    eleve       = models.ForeignKey(Eleve, on_delete=models.CASCADE, related_name='notes')
    evaluation  = models.ForeignKey(Evaluation, on_delete=models.CASCADE, related_name='notes')
    valeur      = models.DecimalField(max_digits=5, decimal_places=2)
    commentaire = models.TextField(blank=True)
    note_le     = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['eleve', 'evaluation']
        verbose_name = 'Note'

    def __str__(self):
        return f'{self.eleve} — {self.evaluation} — {self.valeur}'