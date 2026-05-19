from django.db import models
from eleves.models import Eleve, AnneeScolaire

class TypeFrais(models.Model):
    nom         = models.CharField(max_length=100)
    montant     = models.DecimalField(max_digits=10, decimal_places=2)
    description = models.TextField(blank=True)

    class Meta:
        verbose_name = 'Type de frais'
        verbose_name_plural = 'Types de frais'

    def __str__(self):
        return f'{self.nom} — {self.montant} FCFA'

class Paiement(models.Model):
    STATUT_CHOICES = [
        ('en_attente', 'En attente'),
        ('paye',       'Payé'),
        ('partiel',    'Partiel'),
        ('annule',     'Annulé'),
    ]
    eleve          = models.ForeignKey(Eleve, on_delete=models.CASCADE, related_name='paiements')
    type_frais     = models.ForeignKey(TypeFrais, on_delete=models.CASCADE, related_name='paiements')
    annee_scolaire = models.ForeignKey(AnneeScolaire, on_delete=models.CASCADE)
    montant_du     = models.DecimalField(max_digits=10, decimal_places=2)
    montant_paye   = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    statut         = models.CharField(max_length=20, choices=STATUT_CHOICES, default='en_attente')
    date_paiement  = models.DateTimeField(null=True, blank=True)
    numero_recu    = models.CharField(max_length=50, unique=True, blank=True)
    notes          = models.TextField(blank=True)
    cree_le        = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Paiement'

    def save(self, *args, **kwargs):
        if self.montant_paye >= self.montant_du:
            self.statut = 'paye'
        elif self.montant_paye > 0:
            self.statut = 'partiel'
        super().save(*args, **kwargs)
        if not self.numero_recu:
            self.numero_recu = f'REC-{self.pk:06d}'
            Paiement.objects.filter(pk=self.pk).update(numero_recu=self.numero_recu)

    def __str__(self):
        return f'{self.eleve} — {self.type_frais} — {self.get_statut_display()}'